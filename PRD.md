# PRD — OpenSaveIt

> Alternative open source à SaveIt.now. Stockage local en JSON, sans compte, sans limite, sans cloud.

---

## Contexte

SaveIt.now est un SaaS de bookmarking intelligent mais son modèle freemium bloque les utilisateurs : sauvegardes plafonnées, pas d'export libre, dépendance au cloud propriétaire, compte obligatoire. OpenSaveIt est l'alternative : tout est stocké localement en JSON portable, exportable, importable, sans serveur requis.

---

## Stack technique

| Couche | Technologie | Rôle |
|---|---|---|
| Framework | Next.js 15 (App Router) | Core, Server Components, route API |
| Styles | Tailwind CSS v4 | Utility-first, dark mode natif |
| Composants | shadcn/ui | UI components (Command, Dialog, Card...) |
| Langage | TypeScript | Typage strict, interfaces JSON |
| State | Zustand + persist middleware | Store global sérialisé en JSON |
| Stockage | localForage (IndexedDB) | Persistance côté client |
| Recherche | Fuse.js | Full-text fuzzy search, no server |
| Validation | Zod | Schema validation à l'import |
| Scraping OG | open-graph-scraper | Extraction titre, description, favicon |
| IA | AI SDK (Vercel) + OpenRouter | Streaming LLM, provider-agnostic |
| Package manager | pnpm | Workspaces, rapidité |
| Deploy | Vercel | CI/CD depuis GitHub |

---

## Structure du projet

```
opensaveit/
├── app/
│   ├── api/
│   │   ├── fetch-meta/
│   │   │   └── route.ts              # Proxy serveur pour fetch OG (contourne CORS)
│   │   └── ai/
│   │       └── route.ts              # Streaming AI SDK — reçoit clé OpenRouter du client
│   ├── (app)/
│   │   ├── page.tsx                  # Dashboard principal - grille de bookmarks
│   │   ├── collections/
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Vue d'une collection
│   │   ├── archive/
│   │   │   └── page.tsx              # Bookmarks archivés
│   │   └── settings/
│   │       └── page.tsx              # Préférences + export/import
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                           # shadcn/ui auto-générés (ne pas modifier manuellement)
│   ├── save-dialog.tsx               # Modal "Ajouter un lien"
│   ├── edit-dialog.tsx               # Modal "Modifier un bookmark"
│   ├── bookmark-card.tsx             # Card d'un item (favicon, titre, tags, actions)
│   ├── bookmark-grid.tsx             # Grille responsive de bookmark-card
│   ├── bookmark-list.tsx             # Vue liste alternative
│   ├── search-bar.tsx                # Input de recherche avec Fuse.js
│   ├── tag-filter.tsx                # Filtrage par tags (multi-select)
│   ├── collection-sidebar.tsx        # Sidebar navigation collections
│   ├── export-import.tsx             # Boutons export JSON / import JSON
│   ├── command-palette.tsx           # Palette Cmd+K (shadcn Command)
│   ├── view-toggle.tsx               # Switcher grille / liste (shadcn Toggle Group)
│   ├── ai-chat.tsx                   # Panneau chat IA (Sheet ou Dialog)
│   └── api-key-dialog.tsx            # Modal saisie + sauvegarde clé OpenRouter
├── lib/
│   ├── store.ts                      # Zustand store principal avec persist
│   ├── schema.ts                     # Types TypeScript + schémas Zod
│   ├── storage.ts                    # Helpers localForage (init, read, write)
│   ├── search.ts                     # Configuration et instance Fuse.js
│   ├── import-chrome.ts              # Parser HTML export Chrome/Firefox
│   ├── ai.ts                         # Config AI SDK + helpers OpenRouter
│   └── utils.ts                      # Utilitaires généraux (cn, formatDate...)
├── hooks/
│   ├── use-bookmarks.ts              # Hook CRUD bookmarks depuis le store
│   ├── use-collections.ts            # Hook CRUD collections
│   ├── use-search.ts                 # Hook recherche avec debounce
│   └── use-ai.ts                     # Hook chat IA + gestion clé OpenRouter
├── public/
│   └── manifest.json                 # PWA config
├── extension/                        # Browser extension (v1.1 - hors scope MVP)
│   ├── manifest.json
│   ├── popup.html
│   └── popup.ts
├── components.json                   # Config shadcn/ui
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Schema JSON

Fichier de stockage : `opensaveit.json`

```ts
// lib/schema.ts

export interface OSMeta {
  version: string        // "1.0.0"
  createdAt: string      // ISO 8601
  lastExport: string     // ISO 8601
  totalItems: number
}

export interface OSCollection {
  id: string             // "col_<nanoid>"
  name: string
  color: string          // hex "#1a6cff"
  icon: string           // nom lucide-react icon ex: "code"
  createdAt: string
}

export interface OSItem {
  id: string             // "item_<nanoid>"
  url: string
  title: string
  description: string    // OG description auto-extraite
  favicon: string        // URL favicon
  ogImage: string | null // OG image URL
  tags: string[]
  collections: string[]  // array de OSCollection.id
  note: string           // Markdown libre
  savedAt: string        // ISO 8601
  pinned: boolean
  archived: boolean
  readLater: boolean
}

export interface OSData {
  version: string
  meta: OSMeta
  collections: OSCollection[]
  items: OSItem[]
}
```

---

## Route API

### `GET /api/fetch-meta?url=<url>`

Proxy serveur-side pour contourner les CORS. Retourne les métadonnées OG d'une URL.

**Réponse :**
```json
{
  "title": "Titre de la page",
  "description": "Description OG",
  "favicon": "https://example.com/favicon.ico",
  "ogImage": "https://example.com/og.jpg",
  "url": "https://example.com/article"
}
```

**Implémentation :** utiliser `open-graph-scraper` côté serveur. Gérer les timeouts (5s max) et les erreurs (retourner le titre de l'URL en fallback).

---

## Fonctionnalité IA

### Principe

L'IA est opt-in. L'utilisateur fournit sa propre clé API OpenRouter, stockée dans `localStorage` (clé : `"opensaveit-openrouter-key"`). Aucune clé n'est stockée côté serveur. Si aucune clé n'est configurée, les features IA sont désactivées avec un CTA vers la page Settings.

### Stack IA

- **AI SDK** (`ai` + `@ai-sdk/openai`) : streaming côté client, provider-agnostic
- **OpenRouter** : agrégateur de modèles (accès à GPT-4o, Claude, Gemini, Mistral... via une seule clé)
- La clé OpenRouter est envoyée dans le header `Authorization` de chaque requête vers `/api/ai`
- Le modèle par défaut : `openai/gpt-4o-mini` (rapide, pas cher). L'utilisateur peut changer le modèle dans Settings.

### Route API

#### `POST /api/ai`

Reçoit la clé OpenRouter depuis le header client, forward vers OpenRouter via AI SDK avec streaming.

```ts
// app/api/ai/route.ts
import { createOpenAI } from "@ai-sdk/openai"
import { streamText } from "ai"

export async function POST(req: Request) {
  const apiKey = req.headers.get("x-openrouter-key")
  if (!apiKey) return new Response("Missing API key", { status: 401 })

  const { messages, model = "openai/gpt-4o-mini" } = await req.json()

  const openrouter = createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
  })

  const result = await streamText({
    model: openrouter(model),
    messages,
  })

  return result.toDataStreamResponse()
}
```

### Hook client

```ts
// hooks/use-ai.ts

// Récupère la clé depuis localStorage
// Envoie les messages avec header x-openrouter-key
// Retourne { messages, input, handleInputChange, handleSubmit, isLoading, error }
// Utilise useChat() de AI SDK
```

### Features IA (v1.0)

#### Chat avec ses bookmarks — "Ask your bookmarks"

Panneau chat latéral (shadcn `Sheet`). Le contexte envoyé au LLM contient les titres, URLs, descriptions et tags des bookmarks visibles (filtrés selon la vue active). L'utilisateur peut poser des questions en langage naturel.

Exemples de prompts utilisateur :
- "Trouve-moi tout ce que j'ai sauvegardé sur React Server Components"
- "Résume les articles sur l'IA que j'ai mis de côté"
- "Quels liens parlent de performance web ?"

Le prompt système injecte le contexte des bookmarks en JSON compact :

```ts
const systemPrompt = `
Tu es un assistant personnel qui aide l'utilisateur à retrouver et exploiter ses bookmarks.
Voici ses bookmarks actuels (JSON) :
${JSON.stringify(contextItems.map(i => ({
  title: i.title,
  url: i.url,
  description: i.description,
  tags: i.tags,
  note: i.note,
})))}

Réponds de manière concise. Si tu cites un bookmark, mets son titre en gras et inclus l'URL.
`
```

#### Auto-tagging IA

Lors de l'ajout d'un bookmark, un bouton "Suggérer des tags avec l'IA" appelle le LLM avec le titre + description et retourne 3 à 5 tags suggérés. L'utilisateur accepte ou ignore.

#### Résumé IA d'un bookmark

Dans la card ou le panneau détail, bouton "Résumer" : envoie titre + description + note au LLM, retourne un résumé en 2-3 phrases. Affiché inline, non sauvegardé automatiquement.

### Gestion de la clé OpenRouter

```ts
// lib/ai.ts

const STORAGE_KEY = "opensaveit-openrouter-key"

export const getOpenRouterKey = (): string | null =>
  localStorage.getItem(STORAGE_KEY)

export const setOpenRouterKey = (key: string): void =>
  localStorage.setItem(STORAGE_KEY, key)

export const removeOpenRouterKey = (): void =>
  localStorage.removeItem(STORAGE_KEY)

export const hasOpenRouterKey = (): boolean =>
  !!getOpenRouterKey()
```

Le composant `ApiKeyDialog` s'affiche automatiquement au premier clic sur une feature IA si aucune clé n'est configurée. Il explique comment obtenir une clé sur openrouter.ai (gratuit pour commencer) et propose un champ de saisie avec un lien direct.

### Modèles disponibles dans Settings

L'utilisateur peut sélectionner le modèle OpenRouter à utiliser. Proposer une liste courte par défaut :

| Modèle | ID OpenRouter | Description |
|---|---|---|
| GPT-4o Mini (défaut) | `openai/gpt-4o-mini` | Rapide, économique |
| GPT-4o | `openai/gpt-4o` | Plus puissant |
| Claude 3.5 Haiku | `anthropic/claude-3-5-haiku` | Rapide et précis |
| Gemini Flash 2.0 | `google/gemini-flash-2.0` | Très rapide |
| Mistral Small | `mistralai/mistral-small` | Open source |

Le modèle choisi est sauvegardé dans localStorage (clé : `"opensaveit-ai-model"`).

---

## Zustand Store

```ts
// lib/store.ts — structure attendue

interface OSStore {
  // State
  items: OSItem[]
  collections: OSCollection[]
  tags: string[]             // liste unique de tous les tags utilisés
  searchQuery: string
  activeCollection: string | null
  activeTags: string[]
  viewMode: "grid" | "list"

  // Actions items
  addItem: (url: string) => Promise<void>     // fetch meta + save
  updateItem: (id: string, patch: Partial<OSItem>) => void
  deleteItem: (id: string) => void
  pinItem: (id: string) => void
  archiveItem: (id: string) => void
  toggleReadLater: (id: string) => void

  // Actions collections
  addCollection: (data: Omit<OSCollection, "id" | "createdAt">) => void
  updateCollection: (id: string, patch: Partial<OSCollection>) => void
  deleteCollection: (id: string) => void

  // Actions UI
  setSearchQuery: (q: string) => void
  setActiveCollection: (id: string | null) => void
  setActiveTags: (tags: string[]) => void
  setViewMode: (mode: "grid" | "list") => void

  // Import / Export
  exportToJSON: () => void               // télécharge opensaveit.json
  importFromJSON: (file: File) => Promise<void>  // valide avec Zod puis merge
  importFromChrome: (file: File) => Promise<void>  // parse HTML bookmarks

  // IA
  aiModel: string                        // modèle OpenRouter sélectionné
  setAiModel: (model: string) => void
}
```

Le middleware `persist` de Zustand sérialise le store dans IndexedDB via localForage. Clé de stockage : `"opensaveit-store"`.

---

## Composants shadcn/ui utilisés

| Composant | Usage |
|---|---|
| `Command` | Palette Cmd+K : recherche rapide + actions globales |
| `Dialog` | Modals : ajouter, modifier, confirmer suppression |
| `Card` | Carte de chaque bookmark |
| `Badge` | Tags sur les bookmark cards |
| `Input` | Champs URL, recherche, tags |
| `Textarea` | Zone de note Markdown par lien |
| `Sonner` (Toast) | Confirmations : sauvegarde, export, suppression |
| `Sidebar` | Navigation collections + filtres tags |
| `DropdownMenu` | Actions sur chaque bookmark (edit, pin, archive, delete) |
| `Sheet` | Panneau détail d'un bookmark sur mobile |
| `ToggleGroup` | Switcher vue grille / vue liste |
| `Skeleton` | Loading state pendant fetch des métadonnées |
| `ScrollArea` | Sidebar et grille avec overflow contrôlé |
| `Sheet` | Panneau chat IA latéral sur desktop |
| `Textarea` (AI) | Input de chat multi-lignes avec Shift+Enter |

---

## Features par version

### v1.0 — MVP (priorité maximale)

- [ ] Setup Next.js 15 + Tailwind v4 + shadcn/ui + Zustand + localForage
- [ ] Route API `/api/fetch-meta` avec open-graph-scraper
- [ ] `addItem` : coller une URL → fetch meta → sauvegarde locale instantanée
- [ ] Dashboard : grille de bookmark cards avec favicon, titre, description, tags
- [ ] Recherche full-text avec Fuse.js (titre, URL, description, tags, note)
- [ ] Système de tags libres avec autocomplétion
- [ ] Export JSON (`opensaveit.json`)
- [ ] Import JSON avec validation Zod
- [ ] Dark mode natif Tailwind
- [ ] Palette de commandes Cmd+K (shadcn Command)
- [ ] Deploy sur Vercel
- [ ] Fonctionnalité IA : chat avec ses bookmarks (AI SDK + OpenRouter)
- [ ] Fonctionnalité IA : auto-tagging suggéré à l'ajout d'un bookmark
- [ ] Fonctionnalité IA : résumé d'un bookmark
- [ ] Modal saisie clé OpenRouter + stockage localStorage
- [ ] Sélection du modèle dans Settings

### v1.1 — Extension browser

- [ ] Extension Chrome Manifest V3
- [ ] Bouton 1-click pour sauvegarder la page active
- [ ] Communication avec l'app via `postMessage` ou API locale
- [ ] Support Firefox (WebExtensions)

### v2.0 — Collections + Notes + Import navigateur

- [ ] Collections nommées avec couleur et icône
- [ ] Sidebar navigation par collection
- [ ] Notes Markdown par lien (rendu MDX basique)
- [ ] Import HTML export natif Chrome / Firefox
- [ ] Vue "Read Later" dédiée
- [ ] Pin et archive

### v3.0 — Recherche sémantique locale + CLI

- [ ] Embedding avec `@xenova/transformers` (MiniLM, 100% client-side, no API)
- [ ] CLI Node.js via pnpm workspace : `opensaveit add <url>`, `opensaveit search <query>`, `opensaveit export`
- [ ] Sync optionnelle via partage du fichier JSON (Dropbox, Nextcloud)

---

## Règles de développement

### Conventions de code

- Composants : PascalCase, fichiers en kebab-case
- Hooks custom préfixés `use-`
- Toutes les interfaces dans `lib/schema.ts`
- Pas de `any` TypeScript — utiliser `unknown` si nécessaire
- IDs générés avec `nanoid` : format `"item_<id>"` et `"col_<id>"`

### Performance

- Le store Zustand ne doit jamais dépasser 10 000 items en mémoire sans pagination virtuelle
- La recherche Fuse.js doit être debounced à 200ms
- Les favicons sont chargées depuis leur URL distante, pas stockées en base64 (sauf extension)
- L'appel à `/api/fetch-meta` doit avoir un timeout de 5 secondes

### Sécurité

- Sanitiser toutes les URLs avant fetch (valider avec `new URL()`)
- Ne jamais exécuter le contenu des notes comme du code
- L'import JSON doit passer par Zod avant toute écriture en store
- La clé OpenRouter ne transite jamais en clair dans les logs serveur — utiliser uniquement le header `x-openrouter-key`, pas le body
- Ne jamais logger les headers de la route `/api/ai` en production

### UX

- Le raccourci `Cmd+K` (ou `Ctrl+K`) ouvre toujours la palette de commandes
- Toute action destructive (suppression, import qui écrase) demande confirmation via Dialog
- Les toasts de succès disparaissent après 3s, les erreurs restent jusqu'à dismiss

---

## Commandes de démarrage

```bash
# Installation
pnpm install

# Dev
pnpm dev

# Build
pnpm build

# Ajouter un composant shadcn
pnpm dlx shadcn@latest add <component>

# Lint
pnpm lint

# Packages IA à installer
pnpm add ai @ai-sdk/openai
```

---

## Variables d'environnement

```env
# .env.local

# Optionnel : timeout fetch meta en ms (défaut 5000)
FETCH_META_TIMEOUT=5000

# Aucune clé OpenRouter côté serveur — elle est fournie par le client dans x-openrouter-key
# Ne jamais ajouter OPENROUTER_API_KEY ici
```

> La clé OpenRouter est stockée uniquement dans le localStorage du navigateur de l'utilisateur
> sous la clé "opensaveit-openrouter-key". Elle transite dans le header HTTP `x-openrouter-key`
> vers la route `/api/ai` qui la forward directement à OpenRouter. Zéro persistence serveur.

---

## Hors scope (v1)

- Backend propre / base de données serveur
- Authentification et comptes utilisateurs
- Fonctionnalités collaboratives temps réel
- Screenshots automatiques (v2+)
- Application mobile native
- Fine-tuning ou modèle IA custom

---

## Métriques de succès

| Métrique | Cible |
|---|---|
| Stars GitHub | 100 dans les 3 premiers mois |
| Utilisateurs actifs hebdomadaires | 50 (analytics opt-in anonymes) |
| PR externes | 5+ dans les 6 premiers mois |
| Installs extension Chrome | 500 à 3 mois post-lancement |

---

## Références

- SaveIt.now : https://saveit.now (produit inspirateur)
- shadcn/ui : https://ui.shadcn.com
- Fuse.js : https://fusejs.io
- open-graph-scraper : https://github.com/jshemas/openGraphScraper
- Zustand persist : https://docs.pmnd.rs/zustand/integrations/persisting-store-data
- AI SDK : https://sdk.vercel.ai/docs
- OpenRouter : https://openrouter.ai/docs
- AI SDK + OpenRouter : https://sdk.vercel.ai/providers/ai-sdk-providers/openrouter
