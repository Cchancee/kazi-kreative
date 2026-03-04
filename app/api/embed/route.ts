import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    console.log("Embedding API called")

    const { text } = await req.json()

    if (!text) {
      return Response.json(
        { error: "No text provided" },
        { status: 400 }
      )
    }

    const response = await fetch(
      "https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: text })
      }
    )

    const data = await response.json()

    console.log("Embedding response:", data)

    return Response.json(data)

  } catch (error) {
    console.error("Embed API Error:", error)

    return Response.json(
      { error: "Embedding failed" },
      { status: 500 }
    )
  }
}