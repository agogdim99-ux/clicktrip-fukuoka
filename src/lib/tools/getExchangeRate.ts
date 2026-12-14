// 환율 조회 도구 (무료, 키 불필요)

export type ExchangeRateResult = {
  krwPerJpy: number;
  jpyPerKrw: number;
  updatedAt: string;
};

export async function getExchangeRate(): Promise<ExchangeRateResult> {
  const res = await fetch(
    "https://open.er-api.com/v6/latest/JPY"
  );
  if (!res.ok) throw new Error(`Exchange rate API error: ${res.status}`);

  const data = await res.json();
  const krwPerJpy = data.rates.KRW;

  return {
    krwPerJpy: Math.round(krwPerJpy * 100) / 100,
    jpyPerKrw: Math.round((1 / krwPerJpy) * 100) / 100,
    updatedAt: data.time_last_update_utc,
  };
}

export const getExchangeRateSchema = {
  name: "get_exchange_rate",
  description: "현재 엔화↔원화 환율을 조회합니다. 예산 계산에 사용합니다.",
  parameters: {
    type: "object" as const,
    properties: {},
    required: [],
  },
};
