function toSkillArray(skills: unknown): string[] {
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
  }

  if (!Array.isArray(skills)) return []
  return skills.filter((value): value is string => typeof value === 'string')
}

export function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function sanitizeSkills(skills: unknown): string[] {
  const input = toSkillArray(skills)
  const seen = new Set<string>()
  const sanitized: string[] = []

  for (const raw of input) {
    const trimmed = raw.trim()
    if (!trimmed) continue

    const key = normalizeSkill(trimmed)
    if (!key || seen.has(key)) continue

    seen.add(key)
    sanitized.push(trimmed)
  }

  return sanitized
}

export function mergeUniqueSkills(existing: unknown, incoming: unknown): string[] {
  const existingSkills = sanitizeSkills(existing)
  const incomingSkills = sanitizeSkills(incoming)

  if (incomingSkills.length === 0) return existingSkills

  const merged = [...existingSkills]
  const seen = new Set(existingSkills.map((skill) => normalizeSkill(skill)))

  for (const skill of incomingSkills) {
    const key = normalizeSkill(skill)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(skill)
  }

  return merged
}
