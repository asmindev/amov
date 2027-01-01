import { z } from "zod"

export const streamSourceSchema = z.object({
  quality: z.string().default("Auto"),
  size: z.string().nullable().optional(),
  url: z.string(),
  type: z.enum(["hls", "mp4", "dash"]).default("hls"),
  headers: z.record(z.string(), z.string()).nullable().optional(),
  source: z.string().optional(),
})

export const streamSubtitleSchema = z.object({
  url: z.string(),
  lang: z.string().default(""),
  language: z.string().default("Unknown"),
  source: z.string().optional(),
  label: z.string().optional(),
})

export const decryptorSourcesResponseSchema = z.object({
  meta: z
    .object({
      title: z.string().optional(),
      provider: z.string().optional(),
      mediaType: z.string().optional(),
      tmdbId: z.string().nullable().optional(),
      imdbId: z.string().nullable().optional(),
      year: z.string().nullable().optional(),
    })
    .optional(),
  sources: z.array(streamSourceSchema).default([]),
  subtitles: z.array(streamSubtitleSchema).default([]),
})

export const decryptorProvidersResponseSchema = z.object({
  providers: z
    .array(
      z.union([
        z.string(),
        z.object({
          name: z.string(),
          endpoint: z.string().optional(),
        }),
      ])
    )
    .default([])
    .transform((items) =>
      items.map((item) => (typeof item === "string" ? item : item.name))
    ),
})
