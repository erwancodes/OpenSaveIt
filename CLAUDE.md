# CLAUDE.md — OpenSaveIt

> Ce fichier est lu automatiquement par Claude Code à chaque session.
> Il contient tout ce que tu dois savoir pour travailler sur ce projet sans poser de questions inutiles.

---

## C'est quoi ce projet

OpenSaveIt est une **web app de bookmarking open source**, alternative à SaveIt.now.
Tout est stocké **localement en JSON** dans le navigateur de l'utilisateur. Zéro backend, zéro compte, zéro limite.
L'IA est opt-in via une clé OpenRouter que l'utilisateur fournit lui-même.

---

## Stack — ne jamais substituer

| Couche | Outil | Version |
|---|---|---|
| Framework | Next.js App Router | 15 |
| Styles | Tailwind CSS | v4 |
| Composants | shadcn/ui | latest |
| Langage | TypeScript | strict |
| State | Zustand + persist | latest |
| Stockage client | localForage (IndexedDB) | latest |
| Recherche | Fuse.js | latest |
| Validation | Zod | latest |
| Scraping OG | open-graph-scraper | latest |
| IA | AI SDK (Vercel) + `@ai-sdk/openai` | latest |
| IDs | nanoid | latest |
| Package manager | **pnpm** — jamais npm ni yarn | latest |
| Deploy | Vercel | — |

**Ne jamais remplacer Zustand par Redux/Context, localForage par localStorage direct, ou Fuse.js par une lib externe payante.**

---

## Structure des fichiers — respecter exactement

```
opensaveit/
├── app/
│   ├── api/
│   │   ├── fetch-meta/route.ts       # Proxy OG — GET ?url=<url>
│   │   └── ai/route.ts               # Streaming LLM — POST, reçoit x-openrouter-key
│   ├── (app)/
│   │   ├── page.tsx                  # Dashboard principal
│   │   ├── collections/[id]/page.tsx
│   │   ├── archive/page.tsx
│   │   └── settings/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                           # shadcn — NE PAS MODIFIER MANUELLEMENT
│   ├── save-dialog.tsx
│   ├── edit-dialog.tsx
│   ├── bookmark-card.tsx
│   ├── bookmark-grid.tsx
│   ├── bookmark-list.tsx
│   ├── search-bar.tsx
│   ├── tag-filter.tsx
│   ├── collection-sidebar.tsx
│   ├── export-import.tsx
│   ├── command-palette.tsx
│   ├── view-toggle.tsx
│   ├── ai-chat.tsx
│   └── api-key-dialog.tsx
├── lib/
│   ├── store.ts                      # Zustand store
│   ├── schema.ts                     # Types + Zod schemas
│   ├── storage.ts                    # localForage helpers
│   ├── search.ts                     # Fuse.js instance
│   ├── import-chrome.ts              # Parser bookmarks HTML Chrome/Firefox
│   ├── ai.ts                         # OpenRouter key helpers
│   └── utils.ts                      # cn(), formatDate(), etc.
├── hooks/
│   ├── use-bookmarks.ts
│   ├── use-collections.ts
│   ├── use-search.ts
│   └── use-ai.ts
└── public/
    └── manifest.json                 # PWA
```

---

## Design system — UI à respecter

Le design suit le vibe **colorful + moderne** (Vercel / shadcn), layout **top nav + grille pleine largeur**.

### Couleur accent

```css
/* Couleur principale partout : indigo Tailwind */
--accent: #6366f1;
--accent-hover: #4f46e5;
--accent-light: #eef2ff; /* fond badges, tags actifs */
--accent-text: #4338ca;  /* texte sur fond accent-light */
```

### Layout global

```
┌─────────────────────────────────────────────┐
│  TOP NAV : logo | search | [Add link] [Ask AI] ⌘K  │
├─────────────────────────────────────────────┤
│  SUB NAV : All(142) | Pinned(8) | Read later | Archive │ ··· Filtres | Vue grille/liste │
├─────────────────────────────────────────────┤
│  TAG ROW : Tags › react · nextjs · ai · design ···     │
├─────────────────────────────────────────────┤
│                                             │
│   GRILLE 3 colonnes de bookmark cards       │
│                                             │
├─────────────────────────────────────────────┤
│  AI BAR : [icone IA] [input "Ask your bookmarks..."] [GPT-4o mini] [Ask] │
└─────────────────────────────────────────────┘
```

### Bookmark card

Chaque card contient dans l'ordre :
1. Favicon (20px) + titre + URL + boutons d'action (visibles au hover)
2. Image OG (height: 90px, background secondaire si absente)
3. Description (2 lignes max, clamp)
4. Footer : tags colorés + timestamp relatif

Card épinglée : `border-color: #a5b4fc` pour la distinguer visuellement.

### Tags colorés

Utiliser ces classes Tailwind selon le tag, pas de couleur random :

```ts
const TAG_COLORS: Record<string, string> = {
  react:      "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  nextjs:     "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  ai:         "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  design:     "bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  typescript: "bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  css:        "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  tools:      "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  default:    "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
}
```

### AI bar

Toujours visible en bas de l'app. Composée de :
- Icône IA (indigo)
- Input placeholder : `Ask your bookmarks — "Find everything about React hooks"`
- Badge modèle actuel (ex: `GPT-4o mini`)
- Bouton `Ask` indigo

---

## Types TypeScript — source de vérité

Toutes les interfaces sont dans `lib/schema.ts`. Ne jamais les redéfinir ailleurs.

```ts
export interface OSItem {
  id: string             // "item_<nanoid>"
  url: string
  title: string
  description: string
  favicon: string
  ogImage: string | null
  tags: string[]
  collections: string[]  // OSCollection.id[]
  note: string           // Markdown
  savedAt: string        // ISO 8601
  pinned: boolean
  archived: boolean
  readLater: boolean
}

export interface OSCollection {
  id: string             // "col_<nanoid>"
  name: string
  color: string          // "#6366f1"
  icon: string           // lucide-react icon name
  createdAt: string
}

export interface OSData {
  version: string        // "1.0.0"
  meta: { createdAt: string; lastExport: string; totalItems: number }
  collections: OSCollection[]
  items: OSItem[]
}
```

---

## Zustand store — structure attendue

```ts
// lib/store.ts
interface OSStore {
  items: OSItem[]
  collections: OSCollection[]
  tags: string[]              // union de tous les tags utilisés, auto-calculé
  searchQuery: string
  activeCollection: string | null
  activeTags: string[]
  viewMode: "grid" | "list"
  aiModel: string             // défaut: "openai/gpt-4o-mini"

  // CRUD items
  addItem: (url: string) => Promise<void>
  updateItem: (id: string, patch: Partial<OSItem>) => void
  deleteItem: (id: string) => void
  pinItem: (id: string) => void
  archiveItem: (id: string) => void
  toggleReadLater: (id: string) => void

  // CRUD collections
  addCollection: (data: Omit<OSCollection, "id" | "createdAt">) => void
  updateCollection: (id: string, patch: Partial<OSCollection>) => void
  deleteCollection: (id: string) => void

  // UI
  setSearchQuery: (q: string) => void
  setActiveCollection: (id: string | null) => void
  setActiveTags: (tags: string[]) => void
  setViewMode: (mode: "grid" | "list") => void
  setAiModel: (model: string) => void

  // I/O
  exportToJSON: () => void
  importFromJSON: (file: File) => Promise<void>
  importFromChrome: (file: File) => Promise<void>
}
```

Persist middleware config :
```ts
persist(store, {
  name: "opensaveit-store",
  storage: createJSONStorage(() => localforage),
})
```

---

## Routes API

### GET `/api/fetch-meta?url=<url>`

```ts
// Utilise open-graph-scraper
// Timeout : 5000ms
// Fallback si erreur : { title: hostname, description: "", favicon: "", ogImage: null, url }
// Réponse : { title, description, favicon, ogImage, url }
```

### POST `/api/ai`

```ts
// Header requis : x-openrouter-key
// Body : { messages: Message[], model?: string }
// Utilise createOpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey })
// Retourne : result.toDataStreamResponse()
// Si pas de clé : 401 "Missing API key"
// NE JAMAIS logger les headers en production
```

---

## Gestion de la clé OpenRouter

```ts
// lib/ai.ts
const KEY_STORAGE  = "opensaveit-openrouter-key"
const MODEL_STORAGE = "opensaveit-ai-model"
const DEFAULT_MODEL = "openai/gpt-4o-mini"

export const getKey   = () => localStorage.getItem(KEY_STORAGE)
export const setKey   = (k: string) => localStorage.setItem(KEY_STORAGE, k)
export const removeKey = () => localStorage.removeItem(KEY_STORAGE)
export const hasKey   = () => !!getKey()

export const getModel   = () => localStorage.getItem(MODEL_STORAGE) ?? DEFAULT_MODEL
export const setModel   = (m: string) => localStorage.setItem(MODEL_STORAGE, m)
```

Si `hasKey()` est `false` et que l'utilisateur clique sur une feature IA, ouvrir `ApiKeyDialog` avant toute requête.

### Modèles disponibles dans Settings

```ts
export const AI_MODELS = [
  { id: "openai/gpt-4o-mini",              label: "GPT-4o Mini",       note: "Rapide, économique" },
  { id: "openai/gpt-4o",                   label: "GPT-4o",            note: "Plus puissant" },
  { id: "anthropic/claude-3-5-haiku",      label: "Claude 3.5 Haiku",  note: "Rapide et précis" },
  { id: "google/gemini-flash-2.0",         label: "Gemini Flash 2.0",  note: "Très rapide" },
  { id: "mistralai/mistral-small",         label: "Mistral Small",     note: "Open source" },
]
```

---

## Hook `use-ai.ts`

```ts
import { useChat } from "ai/react"
import { getKey, getModel } from "@/lib/ai"

export function useAI() {
  const key = getKey()
  const model = getModel()

  return useChat({
    api: "/api/ai",
    headers: { "x-openrouter-key": key ?? "" },
    body: { model },
  })
}
```

---

## Prompt système IA

```ts
// À injecter comme premier message system dans useChat
export function buildSystemPrompt(items: OSItem[]): string {
  const context = items.slice(0, 200).map(i => ({
    title: i.title,
    url: i.url,
    description: i.description,
    tags: i.tags,
    note: i.note || undefined,
  }))

  return `Tu es un assistant personnel qui aide l'utilisateur à retrouver et exploiter ses bookmarks.
Voici ses bookmarks (JSON) :
${JSON.stringify(context)}

Règles :
- Réponds en français sauf si l'utilisateur écrit en anglais
- Si tu cites un bookmark, mets son titre en gras et inclus l'URL en markdown
- Sois concis, pas de blabla
- Si aucun bookmark ne correspond, dis-le clairement`
}
```

---

## Conventions de code — à respecter toujours

```
Composants      → PascalCase
Fichiers        → kebab-case
Hooks           → use-*.ts (préfixe use-)
Types/Interfaces → lib/schema.ts uniquement
IDs             → nanoid(), format "item_<id>" ou "col_<id>"
any TypeScript  → INTERDIT, utiliser unknown
```

### Imports — ordre imposé par ESLint

```ts
// 1. React
import { useState } from "react"
// 2. Next.js
import { useRouter } from "next/navigation"
// 3. Libs externes
import { useStore } from "@/lib/store"
// 4. Composants internes
import { BookmarkCard } from "@/components/bookmark-card"
// 5. Types
import type { OSItem } from "@/lib/schema"
```

### Nommage des composants shadcn

Ne jamais modifier `components/ui/*`. Pour étendre un composant shadcn, créer un wrapper dans `components/` :

```ts
// ✅ Correct
// components/bookmark-badge.tsx — wrapper de Badge
import { Badge } from "@/components/ui/badge"

// ❌ Interdit
// modifier components/ui/badge.tsx directement
```

---

## Règles performance

- Fuse.js : debounce 200ms sur `setSearchQuery`
- Store Zustand : si `items.length > 10 000`, activer la pagination virtuelle (react-virtual)
- Favicons : charger depuis l'URL distante, jamais en base64 dans le store
- `/api/fetch-meta` : timeout 5s, ne jamais await sans try/catch
- Images OG : utiliser `next/image` avec `unoptimized` si l'URL est externe

---

## Règles sécurité

- Toujours valider les URLs avec `new URL(url)` avant fetch
- L'import JSON passe obligatoirement par `OSDataSchema.parse()` (Zod) avant écriture en store
- Le header `x-openrouter-key` ne doit jamais apparaître dans les logs Next.js
- Ne jamais `eval()` ni `dangerouslySetInnerHTML` sur du contenu utilisateur
- Les notes Markdown sont rendues avec un parser safe (pas de HTML brut)

---

## Règles UX — non négociables

- `Cmd+K` / `Ctrl+K` → ouvre `CommandPalette` depuis n'importe quelle page
- Toute suppression ou import écrasant → `Dialog` de confirmation obligatoire
- Toast succès → disparaît après 3s (Sonner `duration: 3000`)
- Toast erreur → reste jusqu'au dismiss (Sonner `duration: Infinity`)
- Skeleton → affiché pendant le fetch OG dans `SaveDialog`
- Si clé OpenRouter absente → `ApiKeyDialog` s'ouvre automatiquement, jamais d'erreur silencieuse

---

## Variables d'environnement

```env
# .env.local

# Timeout fetch-meta en ms (défaut 5000)
FETCH_META_TIMEOUT=5000

# ⚠️ NE JAMAIS ajouter OPENROUTER_API_KEY ici
# La clé vient du localStorage de l'utilisateur via x-openrouter-key
```

---

## Commandes utiles

```bash
pnpm dev                          # Dev server
pnpm build                        # Build prod
pnpm lint                         # ESLint
pnpm dlx shadcn@latest add <c>    # Ajouter un composant shadcn
pnpm add ai @ai-sdk/openai        # Packages IA
```

---

## Ce qui est hors scope pour la v1

Ne pas implémenter, ne pas suggérer :

- Backend / base de données serveur
- Authentification / comptes utilisateurs
- Collaboration temps réel
- Screenshots automatiques
- Application mobile native
- Fine-tuning modèle IA
- Extension browser (v1.1, pas maintenant)

---

## Référence rapide fichiers clés

| Question | Fichier |
|---|---|
| Où sont les types ? | `lib/schema.ts` |
| Où est le state global ? | `lib/store.ts` |
| Comment fetch une URL ? | `app/api/fetch-meta/route.ts` |
| Comment appeler l'IA ? | `app/api/ai/route.ts` + `hooks/use-ai.ts` |
| Comment gérer la clé OpenRouter ? | `lib/ai.ts` |
| Où sont les composants shadcn ? | `components/ui/` (ne pas modifier) |
| Comment valider un import JSON ? | `lib/schema.ts` → `OSDataSchema.parse()` |
