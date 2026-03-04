import { getOpenJobs } from "@/lib/jobService"

//
// Profile Text Builder
//
export function buildProfileText(
  skills: string[] = [],
  interests: string[] = [],
  resumeText?: string
): string {

  const skillText = skills.length
    ? `Skills: ${skills.join(", ")}. Skills are very important for matching roles.`
    : ""

  const interestText = interests.length
    ? `Interests: ${interests.join(", ")}.`
    : ""

  const otherText = resumeText ? resumeText : ""

  return `${skillText} ${interestText} ${otherText}`.trim()
}

//
// Cosine Similarity
//
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0

  let dot = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    const x = a[i] || 0
    const y = b[i] || 0

    dot += x * y
    normA += x * x
    normB += y * y
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-8)
}

//
// Embedding Generator (Call External API or Backend Model)
//
async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_ML_SERVICE_URL}/embed`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text })
  })

  if (!response.ok) {
    throw new Error("Embedding generation failed")
  }

  return await response.json()
}

//
// Main Recommendation Function
//
export async function recommendJobs(
  skills: string[],
  interests: string[],
  resumeText?: string,
  topK: number = 5
) {

  try {
    const profileText = buildProfileText(
      skills,
      interests,
      resumeText
    )
    const userEmbedding = await generateEmbedding(profileText)

    const jobs = await getOpenJobs()
    console.log("open Jobs:", jobs)
    const results = jobs
      .map(job => {

        if (!job.embedding) return null

        const similarity = cosineSimilarity(
          userEmbedding,
          job.embedding
        )

        const categoryBoost =
          job.category === "INFORMATION-TECHNOLOGY"
            ? 0.05
            : 0

        return {
          job,
          score: similarity * 0.6 + categoryBoost
        }

      })
      .filter(Boolean) as Array<{ job: any; score: number }>
    
    console.log("results:", results)

    results.sort((a, b) => b.score - a.score)

    return results.slice(0, topK)

  } catch (error) {
    console.error("Recommendation error:", error)
    return []
  }
}