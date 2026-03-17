import type { OSItem } from "@/lib/schema"
import { DEFAULT_AI_MODEL } from "@/lib/schema"

const KEY_STORAGE = "opensaveit-openrouter-key"
const MODEL_STORAGE = "opensaveit-ai-model"

const isBrowser = typeof window !== "undefined"

export const getKey = () =>
  isBrowser ? localStorage.getItem(KEY_STORAGE) : null
export const setKey = (k: string) => {
  if (isBrowser) localStorage.setItem(KEY_STORAGE, k)
}
export const removeKey = () => {
  if (isBrowser) localStorage.removeItem(KEY_STORAGE)
}
export const hasKey = () => !!getKey()

export const getModel = () =>
  isBrowser
    ? localStorage.getItem(MODEL_STORAGE) ?? DEFAULT_AI_MODEL
    : DEFAULT_AI_MODEL
export const setModel = (m: string) => {
  if (isBrowser) localStorage.setItem(MODEL_STORAGE, m)
}

export function buildSystemPrompt(items: OSItem[]): string {
  const context = items.slice(0, 200).map((i) => ({
    title: i.title,
    url: i.url,
    description: i.description,
    tags: i.tags,
    note: i.note || undefined,
  }))

  return `Tu es un assistant personnel qui aide l'utilisateur a retrouver et exploiter ses bookmarks.
Voici ses bookmarks (JSON) :
${JSON.stringify(context)}

Regles :
- Reponds en francais sauf si l'utilisateur ecrit en anglais
- Si tu cites un bookmark, mets son titre en gras et inclus l'URL en markdown
- Sois concis, pas de blabla
- Si aucun bookmark ne correspond, dis-le clairement`
}
