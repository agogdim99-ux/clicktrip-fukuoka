// Open-Meteo로 날씨를 가져오는 도구 (완전 무료, 키 불필요)

export type WeatherDay = {
  date: string;
  tempMax: number;
  tempMin: number;
  rain: number;
  weatherCode: number;
  description: string;
};

type GetWeatherInput = {
  startDate: string; // YYYY-MM-DD
  days: number;
};

const WEATHER_CODES: Record<number, string> = {
  0: "맑음", 1: "대체로 맑음", 2: "약간 흐림", 3: "흐림",
  45: "안개", 48: "짙은 안개",
  51: "가벼운 이슬비", 53: "이슬비", 55: "짙은 이슬비",
  61: "약한 비", 63: "비", 65: "강한 비",
  71: "약한 눈", 73: "눈", 75: "강한 눈",
  80: "소나기", 81: "소나기", 82: "강한 소나기",
  95: "뇌우", 96: "우박 뇌우", 99: "강한 우박 뇌우",
};

// 후쿠오카 좌표
const FUKUOKA = { lat: 33.5902, lng: 130.4017 };

export async function getWeather(input: GetWeatherInput): Promise<WeatherDay[]> {
  const start = new Date(input.startDate);
  const now = new Date();
  const daysUntilTrip = Math.floor((start.getTime() - now.getTime()) / 86400000);

  // Open-Meteo forecast는 16일까지만 가능. 그 이상이면 과거 같은 기간 평균으로 대체
  if (daysUntilTrip > 14) {
    // 작년 같은 기간의 기록 데이터 사용
    const lastYear = new Date(start);
    lastYear.setFullYear(lastYear.getFullYear() - 1);
    const lastYearEnd = new Date(lastYear);
    lastYearEnd.setDate(lastYearEnd.getDate() + input.days - 1);

    const startStr = lastYear.toISOString().split("T")[0];
    const endStr = lastYearEnd.toISOString().split("T")[0];

    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${FUKUOKA.lat}&longitude=${FUKUOKA.lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&start_date=${startStr}&end_date=${endStr}&timezone=Asia/Tokyo`;

    const res = await fetch(url);
    if (!res.ok) {
      return Array.from({ length: input.days }, (_, i) => {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        return {
          date: d.toISOString().split("T")[0],
          tempMax: 15, tempMin: 7, rain: 0,
          weatherCode: 2,
          description: "예보 불가 (과거 평균: 7~15°C, 3월 후쿠오카)",
        };
      });
    }

    const data = await res.json();
    const daily = data.daily;
    return (daily.time as string[]).map((date: string, i: number) => {
      const actualDate = new Date(start);
      actualDate.setDate(actualDate.getDate() + i);
      return {
        date: actualDate.toISOString().split("T")[0],
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        rain: daily.precipitation_sum[i] ?? 0,
        weatherCode: daily.weather_code[i] ?? 2,
        description: (WEATHER_CODES[daily.weather_code[i]] || "알 수 없음") + " (작년 기록)",
      };
    });
  }

  const endDate = new Date(start);
  endDate.setDate(endDate.getDate() + input.days - 1);
  const end = endDate.toISOString().split("T")[0];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${FUKUOKA.lat}&longitude=${FUKUOKA.lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&start_date=${input.startDate}&end_date=${end}&timezone=Asia/Tokyo`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);

  const data = await res.json();
  const daily = data.daily;

  return (daily.time as string[]).map((date: string, i: number) => ({
    date,
    tempMax: daily.temperature_2m_max[i],
    tempMin: daily.temperature_2m_min[i],
    rain: daily.precipitation_sum[i],
    weatherCode: daily.weather_code[i],
    description: WEATHER_CODES[daily.weather_code[i]] || "알 수 없음",
  }));
}

export const getWeatherSchema = {
  name: "get_weather",
  description: "후쿠오카의 날씨 예보를 가져옵니다. 비가 오는 날에는 실내 일정(쇼핑몰, 전시, 지하상가)을 추천하는 데 사용합니다.",
  parameters: {
    type: "object" as const,
    properties: {
      startDate: { type: "string", description: "시작 날짜 (YYYY-MM-DD)" },
      days: { type: "number", description: "날씨를 볼 일수" },
    },
    required: ["startDate", "days"],
  },
};
