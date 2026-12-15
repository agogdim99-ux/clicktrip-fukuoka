"use client";

import { supabase } from "./supabase";
import { AVATARS } from "@/data/avatars";
import type { AvatarDef } from "@/data/avatars";
import type { AgentResult } from "@/lib/agent";
import type { SurveyData } from "@/components/Survey";

export type Participant = {
  id: string;
  avatar: AvatarDef;
  isMe: boolean;
  status: string;
  lastSeen: number;
};

// 고유 참여자 ID (브라우저별, localStorage)
function getParticipantId(): string {
  if (typeof window === "undefined") return "server";
  let id = localStorage.getItem("ct-participant-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("ct-participant-id", id);
  }
  return id;
}

function getMyAvatar(): AvatarDef {
  if (typeof window === "undefined") return AVATARS[0];
  const saved = localStorage.getItem("ct-avatar-id");
  if (saved) {
    const found = AVATARS.find((a) => a.id === saved);
    if (found) return found;
  }
  const pick = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  localStorage.setItem("ct-avatar-id", pick.id);
  return pick;
}

export function changeMyAvatar(avatarId: string) {
  localStorage.setItem("ct-avatar-id", avatarId);
}

// 여행 생성
export async function createTrip(survey: SurveyData) {
  const { data, error } = await supabase
    .from("trips")
    .insert({ survey })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// 여행 불러오기 (share_token으로)
export async function loadTripByToken(token: string) {
  const { data } = await supabase
    .from("trips")
    .select("*")
    .or(`share_token.eq.${token},view_token.eq.${token}`)
    .single();
  return data;
}

// 여행 불러오기 (id로)
export async function loadTrip(tripId: string) {
  const { data } = await supabase
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();
  return data;
}

// 일정 저장
export async function saveItinerary(tripId: string, itinerary: AgentResult) {
  const pid = getParticipantId();
  const avatar = getMyAvatar();

  const { error } = await supabase
    .from("trips")
    .update({ itinerary })
    .eq("id", tripId);
  if (error) throw error;

  await supabase.from("trip_changes").insert({
    trip_id: tripId,
    participant_id: pid,
    participant_name: avatar.name,
    action: "일정 생성",
    detail: `${(itinerary as unknown as { itinerary?: unknown[] })?.itinerary?.length ?? 0}일 일정`,
  });
}

// 장소 교체 저장
export async function savePlaceSwap(
  tripId: string,
  dayNum: number,
  placeName: string,
  newPlaceName: string,
  updatedItinerary: AgentResult
) {
  const pid = getParticipantId();
  const avatar = getMyAvatar();

  await supabase
    .from("trips")
    .update({ itinerary: updatedItinerary })
    .eq("id", tripId);

  await supabase.from("trip_changes").insert({
    trip_id: tripId,
    participant_id: pid,
    participant_name: avatar.name,
    action: "장소 교체",
    detail: `DAY ${dayNum}: ${placeName} → ${newPlaceName}`,
  });
}

// 변경 기록 가져오기
export async function getChanges(tripId: string, limit = 20) {
  const { data } = await supabase
    .from("trip_changes")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

// 실시간 구독: 일정 변경 감지
export function subscribeToTrip(
  tripId: string,
  onUpdate: (itinerary: AgentResult) => void
) {
  const channel = supabase
    .channel(`trip-${tripId}`)
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "trips", filter: `id=eq.${tripId}` },
      (payload) => {
        if (payload.new?.itinerary) {
          onUpdate(payload.new.itinerary as AgentResult);
        }
      }
    )
    .subscribe();

  return () => { supabase.removeChannel(channel); };
}

// 실시간 접속자 (Presence)
export function subscribePresence(
  tripId: string,
  onSync: (participants: Participant[]) => void
) {
  const pid = getParticipantId();
  const avatar = getMyAvatar();

  const channel = supabase.channel(`presence-${tripId}`, {
    config: { presence: { key: pid } },
  });

  channel
    .on("presence", { event: "sync" }, () => {
      const state = channel.presenceState<{
        participantId: string;
        avatarId: string;
        avatarName: string;
        avatarColor: string;
        status: string;
      }>();

      const participants: Participant[] = [];
      const seen = new Set<string>();

      for (const presences of Object.values(state)) {
        for (const p of presences) {
          if (seen.has(p.participantId)) continue;
          seen.add(p.participantId);
          const av = AVATARS.find((a) => a.id === p.avatarId) ?? AVATARS[0];
          participants.push({
            id: p.participantId,
            avatar: { ...av, name: p.avatarName, color: p.avatarColor },
            isMe: p.participantId === pid,
            status: p.status,
            lastSeen: Date.now(),
          });
        }
      }

      onSync(participants);
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({
          participantId: pid,
          avatarId: avatar.id,
          avatarName: avatar.name,
          avatarColor: avatar.color,
          status: "보는 중",
        });
      }
    });

  // 상태 업데이트 함수
  const updateStatus = async (status: string) => {
    await channel.track({
      participantId: pid,
      avatarId: avatar.id,
      avatarName: avatar.name,
      avatarColor: avatar.color,
      status,
    });
  };

  return {
    unsubscribe: () => { supabase.removeChannel(channel); },
    updateStatus,
  };
}

export { getParticipantId, getMyAvatar };
