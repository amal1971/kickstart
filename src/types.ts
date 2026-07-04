export type KickstartInput = {
  task: string
  blocker: "too_vague" | "too_big" | "low_energy" | "anxious" | "boring" | "unknown_start"
  energy: "low" | "medium" | "high"
  durationMinutes: 5 | 10 | 15
}

export type KickstartPlan = {
  title: string
  firstAction: string
  steps: string[]
  doneForNow: string
  encouragement: string
  isFallback?: boolean
  fallbackReason?: "missing_api_key" | "api_error"
}

export type KickstartSession = {
  id: string
  input: KickstartInput
  plan: KickstartPlan
  startedAt: string // ISO string
  endedAt?: string // ISO string
  outcome?: "started" | "continued" | "stopped"
  regenerateCount: number
  madeSmallerCount: number
}

export type ActiveSessionState = {
  sessionId: string
  startedAt: string // ISO string
  durationMinutes: number
  plan: KickstartPlan
  input: KickstartInput
  regenerateCount: number
  madeSmallerCount: number
}
