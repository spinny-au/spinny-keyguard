export type KeyGuardMode = 'standalone' | 'host' | 'client'
export type SecretType = 'API_KEY' | 'TOKEN' | 'PASSWORD' | 'CERTIFICATE' | 'WEBHOOK' | 'CUSTOM'
export type RateLimitType = 'PER_MINUTE' | 'PER_HOUR' | 'PER_DAY' | 'PER_MONTH'
export type BrainTier = 'CORE' | 'GURU' | 'FENRIR'

export interface LlmMetadata {
  limitType?: RateLimitType
  tokenLimit?: number | null
  requestLimit?: number | null
  costPerMillionInput?: number
  costPerMillionOutput?: number
  dailyCapUsd?: number | null
  resetSchedule?: string | null
  models?: string[]
  endpointUrl?: string
  openAICompatible?: boolean
  brainTiers?: BrainTier[]
  priority?: Partial<Record<BrainTier, number>>
}

export interface SecretMetadata {
  id: string
  name: string
  provider: string
  project: string
  type: SecretType
  keyPreview: string
  active: boolean
  tags: string[]
  createdAt: string
  updatedAt: string
  lastAccessedAt?: string | null
  llm?: LlmMetadata
}

export interface ClientRegistration {
  clientId: string
  clientName: string
  publicKey: string
}

export interface KeyGuardHealth {
  ok: boolean
  locked: boolean
  mode: KeyGuardMode
  version: string
}
