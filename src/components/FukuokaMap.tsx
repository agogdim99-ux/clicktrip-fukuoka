"use client";

import { useEffect, useRef, useState } from "react";
import {
  Map as MapLibreMap,
  Marker,
  Popup,
  LngLatBounds,
  setWorkerUrl,
  type GeoJSONSource,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getPinDataUri } from "@/data/mapPinSvg";

// Turbopack 번들 워커 대신 public에 복사해둔 워커를 쓴다
setWorkerUrl("/maplibre-gl-worker.mjs");

export type Pin = {
  name: string;
  lat: number;
  lng: number;
  emoji: string;
  kind: string;
  order?: number;
  category?: string;
  photo?: string;
};

type Props = {
  pins?: Pin[];
  day?: number;
  /** backdrop: 배경용 (낮은 줌, 조작 불가) */
  variant?: "full" | "backdrop";
};

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const FUKUOKA: [number, number] = [130.4017, 33.5902]; // lng, lat

const LANDMARKS: { name: string; emoji: string; lat: number; lng: number }[] = [
  { name: "후쿠오카 공항", emoji: "✈️", lat: 33.5859, lng: 130.4505 },
  { name: "하카타역", emoji: "🚉", lat: 33.5904, lng: 130.4207 },
  { name: "텐진역", emoji: "🚉", lat: 33.5916, lng: 130.3986 },
  { name: "나카스 카와바타", emoji: "🚇", lat: 33.5946, lng: 130.4065 },
  { name: "하카타 포트", emoji: "⛴️", lat: 33.6065, lng: 130.4025 },
  { name: "캐널시티", emoji: "🛍️", lat: 33.5897, lng: 130.4118 },
];

// 무료 벡터타일(OpenFreeMap)의 라벨을 한국어로 바꾼 스타일을 캐시
let styleCache: unknown = null;
async function koreanStyle() {
  if (styleCache) return styleCache as StyleSpecification;
  const res = await fetch(STYLE_URL);
  const style = await res.json();
  for (const layer of style.layers ?? []) {
    const src = layer["source-layer"] ?? "";

    // 건물 라벨·아이콘 숨기기 (깔끔한 배경)
    if (layer.type === "symbol" && (src === "poi" || src === "housenumber")) {
      layer.layout = { ...(layer.layout ?? {}), visibility: "none" };
      continue;
    }
    // 도로명 숨기기
    if (layer.type === "symbol" && src === "transportation_name") {
      layer.layout = { ...(layer.layout ?? {}), visibility: "none" };
      continue;
    }
    // 지명: 한글 → 영문. 일본어(name)로는 절대 떨어지지 않는다
    if (layer.type === "symbol") {
      layer.layout = {
        ...(layer.layout ?? {}),
        "text-field": ["coalesce", ["get", "name:ko"], ["get", "name_en"]],
      };
      continue;
    }
    // 바다·강 → 연한 하늘색
    if (src === "water" && layer.type === "fill") {
      layer.paint = { ...(layer.paint ?? {}), "fill-color": "#D4EEFF" };
      continue;
    }
    // 육지 배경 → 흰색
    if ((src === "landcover" || src === "landuse") && layer.type === "fill") {
      const id = layer.id ?? "";
      if (id.includes("wood") || id.includes("grass") || id.includes("park")) {
        layer.paint = { ...(layer.paint ?? {}), "fill-color": "#E8F5E9", "fill-opacity": 0.4 };
      } else {
        layer.paint = { ...(layer.paint ?? {}), "fill-color": "#FAFAFA", "fill-opacity": 0.3 };
      }
      continue;
    }
    // 도로 → 옅은 회색
    if (src === "transportation" && layer.type === "line") {
      layer.paint = { ...(layer.paint ?? {}), "line-color": "#E0E0E0", "line-opacity": 0.7 };
      continue;
    }
    // 건물 → 아주 옅게
    if (src === "building" && layer.type === "fill") {
      layer.paint = { ...(layer.paint ?? {}), "fill-color": "#F0F0F0", "fill-opacity": 0.4 };
      continue;
    }
  }
  // 전체 배경색을 흰색으로
  if (style.layers?.[0]?.type === "background") {
    style.layers[0].paint = { "background-color": "#FFFFFF" };
  }
  styleCache = style;
  return style as StyleSpecification;
}

export function FukuokaMap({ pins = [], day = 1, variant = "full" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const labelsRef = useRef<Marker[]>([]);
  const [ready, setReady] = useState(false);
  const backdrop = variant === "backdrop";

  useEffect(() => {
    let cancelled = false;
    if (!containerRef.current || mapRef.current) return;

    (async () => {
      const style = await koreanStyle();
      if (cancelled || !containerRef.current) return;

      const map = new MapLibreMap({
        container: containerRef.current,
        style,
        center: backdrop ? [130.75, 33.45] : FUKUOKA,
        zoom: backdrop ? 7 : 12.6,
        interactive: !backdrop,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
      mapRef.current = map;

      map.on("load", () => {
        map.addSource("route", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: { "line-color": "#243746", "line-width": 2.5, "line-opacity": 0.5, "line-dasharray": [3, 4] },
        });
        setReady(true);
      });
    })();

    return () => {
      cancelled = true;
      markersRef.current = [];
      labelsRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [backdrop]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const clear = () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
    };
    const draw = () => {
      clear();

      // 공항·역 같은 기준점은 일정과 무관하게 항상 표시
      labelsRef.current.forEach((m) => m.remove());
      labelsRef.current = [];
      if (!backdrop) {
        LANDMARKS.forEach(({ name, emoji, lat, lng }) => {
          const el = document.createElement("div");
          el.className = "ct-place";
          el.innerHTML = `<span class="ct-place-emoji">${emoji}</span><span>${name}</span>`;
          labelsRef.current.push(
            new Marker({ element: el, anchor: "left" }).setLngLat([lng, lat]).addTo(map)
          );
        });
      }

      if (pins.length === 0) return;

      pins.forEach((pin, i) => {
        const el = document.createElement("div");
        el.className = "ct-pin";
        el.style.cursor = "pointer";
        const num = pin.order ?? i + 1;
        if (pin.category) {
          const pinUri = getPinDataUri(pin.category);
          el.innerHTML = `<img src="${pinUri}" alt="${pin.emoji}" style="width:48px;height:62px;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.12));transition:transform 0.15s"/>` +
            `<span style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#243746;color:white;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.2)">${num}</span>`;
        } else {
          el.innerHTML = `<span class="ct-pin-emoji">${pin.emoji}</span>` +
            `<span style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#243746;color:white;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid white">${num}</span>`;
        }
        el.style.position = "relative";

        // 선택 강조
        el.addEventListener("mouseenter", () => {
          const img = el.querySelector("img");
          if (img) img.style.transform = "scale(1.15)";
          el.style.zIndex = "10";
        });
        el.addEventListener("mouseleave", () => {
          const img = el.querySelector("img");
          if (img) img.style.transform = "scale(1)";
          el.style.zIndex = "";
        });

        const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pin.name)}&center=${pin.lat},${pin.lng}`;
        const photoHtml = pin.photo
          ? `<img src="${pin.photo}" alt="${pin.name}" style="width:100%;height:80px;object-fit:cover;border-radius:6px;margin-bottom:6px"/>`
          : `<div style="width:100%;height:40px;background:#F5F5F5;border-radius:6px;margin-bottom:6px;display:flex;align-items:center;justify-content:center;color:#BDBDBD;font-size:11px">사진 없음</div>`;
        const popup = new Popup({ offset: 30, closeButton: true, closeOnClick: true, maxWidth: "200px" }).setHTML(
          `<div style="font-family:'Pretendard Variable',system-ui,sans-serif;padding:2px">
             ${photoHtml}
             <strong style="font-size:13px;color:#243746">${pin.name}</strong>
             <br/><span style="color:#838280;font-size:11px">${pin.kind}</span>
             <br/><a href="${gmapsUrl}" target="_blank" rel="noopener" style="color:#1A73E8;font-size:11px;font-weight:600;text-decoration:none">📍 구글 지도에서 보기</a>
           </div>`
        );

        const marker = new Marker({ element: el, anchor: "bottom" })
          .setLngLat([pin.lng, pin.lat])
          .setPopup(popup)
          .addTo(map);
        markersRef.current.push(marker);
      });

      const coords = pins.map((p) => [p.lng, p.lat]);
      const src = map.getSource("route") as GeoJSONSource | undefined;
      if (src) {
        src.setData({
          type: "FeatureCollection",
          features:
            coords.length >= 2
              ? [{ type: "Feature", geometry: { type: "LineString", coordinates: coords }, properties: {} }]
              : [],
        });
      }

      const bounds = coords.reduce(
        (b, c) => b.extend(c as [number, number]),
        new LngLatBounds(
          [LANDMARKS[0].lng, LANDMARKS[0].lat],
          [LANDMARKS[0].lng, LANDMARKS[0].lat]
        )
      );
      bounds.extend([LANDMARKS[1].lng, LANDMARKS[1].lat]);
      map.fitBounds(bounds, { padding: 90, maxZoom: 14, duration: 800 });
    };

    draw();
  }, [pins, day, backdrop, ready]);

  return (
    <div
      ref={containerRef}
      className={backdrop ? "ct-map h-full w-full" : "ct-map h-full w-full rounded-[20px]"}
      style={{ background: "#FFFFFF" }}
    />
  );
}
