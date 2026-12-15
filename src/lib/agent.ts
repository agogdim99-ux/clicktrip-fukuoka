// 에이전트 루프: Gemini가 도구를 호출하며 여행 일정을 짜는 핵심 엔진

import { searchPlaces, searchPlacesSchema, type PlaceResult } from "./tools/searchPlaces";
import { getWeather, getWeatherSchema, type WeatherDay } from "./tools/getWeather";
import { getExchangeRate, getExchangeRateSchema } from "./tools/getExchangeRate";

// --- 타입 ---

export type AlternativePlace = {
  name: string;
  lat: number;
  lng: number;
  category: string;
  description: string;
  costJpy?: number;
};

export type ItineraryPlace = {
  name: string;
  lat: number;
  lng: number;
  category: string;
  timeSlot: string;  // "12:00~13:30"
  description: string;
  estimatedCost?: string;
  source: string;
  alternatives?: AlternativePlace[];
};

export type DayPlan = {
  day: number;
  date?: string;
  weather?: WeatherDay;
  places: ItineraryPlace[];
  totalWalkMinutes?: number;
};

export type AgentLog = {
  step: number;
  tool: string;
  input: Record<string, unknown>;
  output: string;
  durationMs: number;
};

export type AgentResult = {
  itinerary: DayPlan[];
  logs: AgentLog[];
  totalDurationMs: number;
  exchangeRate?: { krwPerJpy: number };
};

export type TripPreferences = {
  days: number;
  startDate?: string;
  travelers?: number;
  budget?: string;
  interests: string[];
  foodStyle?: string[];
  onsenIncluded?: boolean;
  customRequest?: string;
  savedPlaces?: Array<{ name: string; lat: number; lng: number; category: string; kind: string }>;
};

// --- Gemini API 호출 ---

const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite-preview"];

const TOOLS_DECLARATION = [
  { name: searchPlacesSchema.name, description: searchPlacesSchema.description, parameters: searchPlacesSchema.parameters },
  { name: getWeatherSchema.name, description: getWeatherSchema.description, parameters: getWeatherSchema.parameters },
  { name: getExchangeRateSchema.name, description: getExchangeRateSchema.description, parameters: getExchangeRateSchema.parameters },
];

const SYSTEM_PROMPT = `당신은 후쿠오카 여행 일정을 짜주는 에이전트입니다.

규칙:
- **하루 최소 8곳, 가능하면 9~10곳** 배치 (맛집 3~4, 관광/쇼핑 3~4, 디저트/카페 2~3)
- 점심 12~15시, 저녁 18~23시 (2차 술집/야타이 포함), 아침은 카페나 시장
- 도보 20~30분 넘으면 대중교통(지하철/버스) 추천, 어떤 노선인지 description에 적기
- 비 오는 날은 실내 (쇼핑몰, 전시, 지하상가, 백화점 디파지카) 위주
- 1일차는 공항 도착 후 점심부터, 마지막 날은 오전만 (공항 이동 고려)
- 하루 동선이 무리 없도록 같은 지역끼리 묶기 (텐진→다이묘→오호리, 하카타역→나카스 등)
- 맛집, 디저트, 쇼핑, 관광명소, 전시, 야경을 균형 있게 매일 배치
- 사용자가 저장한 맛집은 최우선으로 배치
- 모든 장소에 예상 비용(엔화 숫자)을 costJpy로 표시
- 각 장소의 description에 왜 유명한지, 뭐가 맛있는지, 추천 메뉴 등 2~3문장으로 상세히 적기
- 편의점(세븐일레븐, 패밀리마트, 로손) 추천 간식이나 마트 쇼핑 팁도 description에 넣기
- **각 장소마다 근처 대안 3곳을 alternatives 배열에 포함** (같은 카테고리의 인근 장소, 각각 name/lat/lng/category/description(1문장)/costJpy 포함)

도구를 사용해서:
1. 먼저 날씨를 확인하세요
2. 환율을 확인하세요
3. 카테고리별로 장소를 검색하세요
4. 일정을 JSON으로 만들어주세요

최종 응답은 반드시 아래 JSON 형식으로:
{
  "itinerary": [
    {
      "day": 1,
      "places": [
        {
          "name": "장소이름",
          "lat": 33.59,
          "lng": 130.40,
          "category": "food",
          "timeSlot": "12:00~13:30",
          "description": "츠케멘 맛집, 간이 강하고 면발이 쫄깃",
          "estimatedCost": "1,700엔",
          "source": "사용자 저장"
        }
      ]
    }
  ]
}`;

type GeminiMessage = {
  role: "user" | "model";
  parts: Array<
    | { text: string }
    | { functionCall: { name: string; args: Record<string, unknown> } }
    | { functionResponse: { name: string; response: { result: unknown } } }
  >;
};

async function callGemini(
  apiKey: string,
  messages: GeminiMessage[],
): Promise<{ parts: GeminiMessage["parts"]; finishReason: string; model: string }> {
  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: messages,
    generationConfig: { temperature: 0.7, maxOutputTokens: 32768 },
  };

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000);

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.status === 503) {
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
          break; // 503이 2번이면 다음 모델로
        }

        if (res.status === 404) break;

        if (!res.ok) {
          const err = await res.text();
          throw new Error(`Gemini API error ${res.status}: ${err}`);
        }

        const data = await res.json();
        const candidate = data.candidates?.[0];
        return {
          parts: candidate?.content?.parts ?? [],
          finishReason: candidate?.finishReason ?? "UNKNOWN",
          model,
        };
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") {
          if (attempt === 0) continue;
          break;
        }
        throw e;
      }
    }
  }

  throw new Error("모든 Gemini 모델이 응답하지 않습니다. 잠시 후 다시 시도해주세요.");
}

// --- 도구 실행 ---

async function executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  switch (name) {
    case "search_places":
      return await searchPlaces(args as Parameters<typeof searchPlaces>[0]);
    case "get_weather":
      return await getWeather(args as Parameters<typeof getWeather>[0]);
    case "get_exchange_rate":
      return await getExchangeRate();
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// --- 에이전트 루프 ---

const MAX_ITERATIONS = 10;

export async function runAgent(prefs: TripPreferences): Promise<AgentResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY가 설정되지 않았습니다.");

  const startTime = Date.now();
  const logs: AgentLog[] = [];

  const savedInfo = prefs.savedPlaces?.length
    ? `\n사용자가 저장한 맛집:\n${prefs.savedPlaces.map((p) => `- ${p.name} (${p.kind}, ${p.category}): 위도 ${p.lat}, 경도 ${p.lng}`).join("\n")}`
    : "";

  const startDate = prefs.startDate || "2027-03-15";

  // 1단계: 도구를 모두 병렬로 호출 (Gemini 없이 직접)
  const toolCalls = [
    { name: "get_weather", fn: () => getWeather({ startDate, days: prefs.days }) },
    { name: "get_exchange_rate", fn: () => getExchangeRate() },
    { name: "search_places_restaurant", fn: () => searchPlaces({ category: "restaurant", limit: 40 }) },
    { name: "search_places_tourism", fn: () => searchPlaces({ category: "tourism", limit: 25 }) },
    { name: "search_places_shopping", fn: () => searchPlaces({ category: "shopping", limit: 20 }) },
    { name: "search_places_cafe", fn: () => searchPlaces({ category: "cafe", limit: 20 }) },
  ];

  const toolResults = await Promise.allSettled(
    toolCalls.map(async (tc) => {
      const t = Date.now();
      try {
        const result = await tc.fn();
        const ms = Date.now() - t;
        logs.push({ step: 1, tool: tc.name, input: {}, output: JSON.stringify(result).slice(0, 500), durationMs: ms });
        return { name: tc.name, result };
      } catch (err) {
        const ms = Date.now() - t;
        const errMsg = String(err);
        logs.push({ step: 1, tool: tc.name, input: {}, output: errMsg.slice(0, 500), durationMs: ms });
        return { name: tc.name, result: { error: errMsg } };
      }
    })
  );

  const dataByTool: Record<string, unknown> = {};
  for (const r of toolResults) {
    if (r.status === "fulfilled") dataByTool[r.value.name] = r.value.result;
  }

  // 2단계: 모든 데이터를 프롬프트에 넣어 Gemini에게 일정 짜기 요청 (1회 호출)
  const dataPrompt = `아래는 ${prefs.days}일 후쿠오카 여행을 위해 조사한 데이터입니다.

## 날씨
${JSON.stringify(dataByTool["get_weather"], null, 1)}

## 환율
${JSON.stringify(dataByTool["get_exchange_rate"])}

## 맛집 (Overpass 검색)
${JSON.stringify(dataByTool["search_places_restaurant"])}

## 관광지
${JSON.stringify(dataByTool["search_places_tourism"])}

## 쇼핑
${JSON.stringify(dataByTool["search_places_shopping"])}

## 카페/디저트
${JSON.stringify(dataByTool["search_places_cafe"])}

## 사용자 정보
인원: ${prefs.travelers ?? 2}명
예산: 1인 ${prefs.budget ?? "80~120만 원"}
관심사: ${prefs.interests.join(", ")}
선호 음식: ${prefs.foodStyle?.join(", ") || "라멘, 스시, 야키토리"}
온천 포함: ${prefs.onsenIncluded ? "예 (유후인 또는 벳부 1일 코스 포함)" : "아니오"}
${prefs.customRequest ? `추가 요청: ${prefs.customRequest}` : ""}
${savedInfo}

위 데이터를 바탕으로 ${prefs.days}일 여행 일정을 JSON으로 만들어주세요.
반드시 아래 형식의 JSON만 출력하세요 (다른 텍스트 없이):

{"itinerary":[{"day":1,"title":"1일차 제목","places":[{"name":"장소명","lat":33.59,"lng":130.40,"time":"12:00","category":"food","timeSlot":"12:00~13:30","description":"이 가게는 돈코츠 라멘이 유명해요. 차슈가 입에서 녹고 면은 하카타식 가는 면. 카에다마(면 추가) 무료! 지하철 하카타역에서 도보 5분.","costJpy":1000,"alternatives":[{"name":"대안1","lat":33.59,"lng":130.41,"category":"food","description":"비슷한 집","costJpy":900},{"name":"대안2","lat":33.59,"lng":130.40,"category":"food","description":"다른 집","costJpy":800},{"name":"대안3","lat":33.58,"lng":130.40,"category":"food","description":"또 다른 집","costJpy":850}]}]}]}

중요 규칙:
- **하루에 반드시 최소 8곳, 가능하면 9~10곳 배치** (적으면 안 됨! 아침/오전/점심/오후/저녁/야식까지 빈틈없이)
- 점심 12~15시, 저녁 18~23시, 아침/브런치 9~11시
- 1일차는 공항 도착 후 점심부터, 마지막 날은 오전만 (공항 이동)
- 비 오는 날은 실내 위주
- 도보 20분 넘으면 대중교통 추천을 description에 적기
- 사용자가 저장한 맛집은 우선 배치
- category는 반드시 영어로: food, dessert, cafe, izakaya, shopping, tourism, temple, museum, nature, onsen, lodging 중 하나 (한국어 금지)
- description은 반드시 2~3문장으로 상세하게 (추천 메뉴, 왜 유명한지, 교통편)
- timeSlot은 "12:00~13:30" 형식으로 반드시 포함
- costJpy는 반드시 숫자로 (1인 기준 예상 비용)`;

  const messages: GeminiMessage[] = [
    { role: "user", parts: [{ text: dataPrompt }] },
  ];

  const geminiStart = Date.now();
  const response = await callGemini(apiKey, messages);
  const geminiMs = Date.now() - geminiStart;

  // 모든 text 파트를 합치기 (Gemini 3.5는 여러 파트로 나눌 수 있음)
  const allText = response.parts
    .filter((p): p is { text: string } => "text" in p)
    .map((p) => p.text)
    .join("\n");

  logs.push({
    step: 2,
    tool: "gemini_plan",
    input: { model: response.model },
    output: allText ? `응답 길이: ${allText.length}자` : `텍스트 없음, 파트 수: ${response.parts.length}, finishReason: ${response.finishReason}`,
    durationMs: geminiMs,
  });

  if (allText) {
    // JSON 블록 추출 (```json ... ``` 또는 raw JSON)
    const codeBlockMatch = allText.match(/```(?:json)?\s*([\s\S]*?)```/);
    const jsonStr = codeBlockMatch ? codeBlockMatch[1] : allText;

    // itinerary 배열을 포함한 JSON 찾기
    const jsonMatch = jsonStr.match(/\{[\s\S]*"itinerary"[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsed.itinerary) && parsed.itinerary.length > 0) {
          return {
            itinerary: parsed.itinerary,
            logs,
            totalDurationMs: Date.now() - startTime,
            exchangeRate: dataByTool["get_exchange_rate"] as AgentResult["exchangeRate"],
          };
        }
      } catch (e) {
        logs.push({ step: 2, tool: "json_parse", input: {}, output: `파싱 실패: ${String(e).slice(0, 200)}`, durationMs: 0 });
        // 잘린 JSON 복구 시도: 닫히지 않은 괄호를 채워봄
        const truncated = jsonMatch[0];
        const repaired = repairTruncatedJson(truncated);
        if (repaired) {
          try {
            const parsed2 = JSON.parse(repaired);
            if (Array.isArray(parsed2.itinerary) && parsed2.itinerary.length > 0) {
              logs.push({ step: 2, tool: "json_repair", input: {}, output: `복구 성공: ${parsed2.itinerary.length}일`, durationMs: 0 });
              return {
                itinerary: parsed2.itinerary,
                logs,
                totalDurationMs: Date.now() - startTime,
                exchangeRate: dataByTool["get_exchange_rate"] as AgentResult["exchangeRate"],
              };
            }
          } catch { /* 복구도 실패 */ }
        }
      }
    }

    // JSON 매칭 실패 시 직접 배열 파싱 시도
    const arrMatch = allText.match(/\[[\s\S]*\{[\s\S]*"day"[\s\S]*\]/);
    if (arrMatch) {
      try {
        const parsed = JSON.parse(arrMatch[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return {
            itinerary: parsed,
            logs,
            totalDurationMs: Date.now() - startTime,
            exchangeRate: dataByTool["get_exchange_rate"] as AgentResult["exchangeRate"],
          };
        }
      } catch {
        // 배열 파싱도 실패
      }
    }

    logs.push({ step: 2, tool: "parse_fail", input: {}, output: `원본 앞부분: ${allText.slice(0, 300)}`, durationMs: 0 });
  }

  return {
    itinerary: [],
    logs,
    totalDurationMs: Date.now() - startTime,
  };
}

function repairTruncatedJson(json: string): string | null {
  // 마지막으로 완전한 day 객체까지 잘라서 닫아준다
  const dayMatches = [...json.matchAll(/"day"\s*:\s*\d+/g)];
  if (dayMatches.length < 2) return null;

  // 마지막 day 시작 전까지만 사용 (마지막 day가 잘렸을 가능성)
  const lastDayStart = dayMatches[dayMatches.length - 1].index!;
  // 마지막 day 이전의 '}' 찾기
  let cutPoint = json.lastIndexOf("}", lastDayStart);
  if (cutPoint < 0) return null;

  let trimmed = json.slice(0, cutPoint + 1);

  // 열린 괄호 세기
  let braces = 0, brackets = 0;
  for (const ch of trimmed) {
    if (ch === "{") braces++;
    else if (ch === "}") braces--;
    else if (ch === "[") brackets++;
    else if (ch === "]") brackets--;
  }

  // 닫히지 않은 괄호를 채움
  while (brackets > 0) { trimmed += "]"; brackets--; }
  while (braces > 0) { trimmed += "}"; braces--; }

  return trimmed;
}
