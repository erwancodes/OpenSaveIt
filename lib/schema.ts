import { z } from "zod/v4"

// ── Version ────────────────────────────────────────────
export const CURRENT_VERSION = "1.0.0"

// ── Interfaces ─────────────────────────────────────────
export interface OSItem {
  id: string
  url: string
  title: string
  description: string
  favicon: string
  ogImage: string | null
  tags: string[]
  collections: string[]
  note: string
  savedAt: string
  pinned: boolean
  archived: boolean
  readLater: boolean
}

export interface OSCollection {
  id: string
  name: string
  color: string
  icon: string
  createdAt: string
}

export interface OSMeta {
  createdAt: string
  lastExport: string
  totalItems: number
}

export interface OSData {
  version: string
  meta: OSMeta
  collections: OSCollection[]
  items: OSItem[]
}

export interface OGMetadata {
  title: string
  description: string
  favicon: string
  ogImage: string | null
  url: string
}

// ── Zod Schemas ────────────────────────────────────────
export const OSItemSchema = z.object({
  id: z.string(),
  url: z.url(),
  title: z.string(),
  description: z.string(),
  favicon: z.string(),
  ogImage: z.string().nullable(),
  tags: z.array(z.string()),
  collections: z.array(z.string()),
  note: z.string(),
  savedAt: z.string(),
  pinned: z.boolean(),
  archived: z.boolean(),
  readLater: z.boolean(),
})

export const OSCollectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  icon: z.string(),
  createdAt: z.string(),
})

export const OSDataSchema = z.object({
  version: z.string(),
  meta: z.object({
    createdAt: z.string(),
    lastExport: z.string(),
    totalItems: z.number(),
  }),
  collections: z.array(OSCollectionSchema),
  items: z.array(OSItemSchema),
})

// ── Tag Colors ─────────────────────────────────────────
export const TAG_COLORS: Record<string, string> = {
  react: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  nextjs: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  ai: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  design: "bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  typescript:
    "bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  css: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  tools: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  default: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
}

// ── AI Models ──────────────────────────────────────────
export const DEFAULT_AI_MODEL = "openai/gpt-4o-mini"

export const AI_MODELS = [
  {
    id: "openai/gpt-4o-mini",
    label: "GPT-4o Mini",
    note: "Rapide, economique",
  },
  { id: "openai/gpt-4o", label: "GPT-4o", note: "Plus puissant" },
  {
    id: "anthropic/claude-3-5-haiku",
    label: "Claude 3.5 Haiku",
    note: "Rapide et precis",
  },
  {
    id: "google/gemini-flash-2.0",
    label: "Gemini Flash 2.0",
    note: "Tres rapide",
  },
  {
    id: "mistralai/mistral-small",
    label: "Mistral Small",
    note: "Open source",
  },
]
