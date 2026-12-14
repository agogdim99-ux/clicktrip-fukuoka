import { runAgent, type TripPreferences } from "@/lib/agent";

export async function POST(request: Request) {
  try {
    const prefs: TripPreferences = await request.json();

    if (!prefs.days || prefs.days < 1 || prefs.days > 5) {
      return Response.json({ error: "days는 1~5 사이여야 합니다." }, { status: 400 });
    }

    const result = await runAgent(prefs);
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    return Response.json({ error: message }, { status: 500 });
  }
}
