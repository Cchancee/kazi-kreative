import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();

  const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
  const r = await fetch(`${ML_URL}/courses/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!r.ok) {
    const text = await r.text();
    return NextResponse.json({ error: "ML service error", details: text }, { status: 500 });
  }

  const data = await r.json();
  return NextResponse.json(data);
}