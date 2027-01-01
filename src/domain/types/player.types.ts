import type { z } from "zod"
import type {
  decryptorSourcesResponseSchema,
  streamSourceSchema,
  streamSubtitleSchema,
} from "@/domain/schemas/decryptor.schema"

export type StreamSource = z.infer<typeof streamSourceSchema>
export type StreamSubtitle = z.infer<typeof streamSubtitleSchema>
export type DecryptorSourcesResponse = z.infer<
  typeof decryptorSourcesResponseSchema
>

export interface ParsedCue {
  start: number
  end: number
  text: string
  align?: number
}

export interface AudioTrackItem {
  id: number
  name: string
  lang?: string
  default?: boolean
}

export type EngineStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "buffering"
  | "recovering"
  | "error"

export interface PlayerError {
  type: "network" | "media" | "unknown"
  message: string
  details?: string
}

export interface WatchProgressRecord {
  mediaId: string
  mediaType: "movie" | "tv"
  title: string
  posterPath: string | null
  backdropPath: string | null
  season?: number
  episode?: number
  currentTime: number
  duration: number
  updatedAt: number
}
