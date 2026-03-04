import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const { user_skills, top_n = 8 } = body;

  const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

  const r = await fetch(`${ML_URL}/readiness/all`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_skills, top_n }),
  });

  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: "ML service error", details: text }, { status: 500 });
  }

  const data = await r.json();
  return NextResponse.json(data);
}

// check api health
// export async function GET(req: Request) {
//   const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
//   const r = await fetch(`${ML_URL}/health`);
//   const data = await r.json();
//   return NextResponse.json(data);
// }