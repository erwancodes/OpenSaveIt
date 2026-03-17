import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type { OSItem, OSCollection, OSData } from "@/lib/schema"
import { CURRENT_VERSION, OSDataSchema } from "@/lib/schema"
import { localForageStorage } from "@/lib/storage"
import {
  generateItemId,
  generateCollectionId,
  getFaviconUrl,
} from "@/lib/utils"
import type { OGMetadata } from "@/lib/schema"

interface OSStore {
  items: OSItem[]
  collections: OSCollection[]
  tags: string[]
  searchQuery: string
  activeCollection: string | null
  activeTags: string[]
  viewMode: "grid" | "list"
  aiModel: string
  hydrated: boolean

  // CRUD items
  addItem: (url: string, meta?: OGMetadata) => Promise<void>
  addItemDirect: (item: OSItem) => void
  updateItem: (id: string, patch: Partial<OSItem>) => void
  deleteItem: (id: string) => void
  pinItem: (id: string) => void
  archiveItem: (id: string) => void
  toggleReadLater: (id: string) => void

  // CRUD collections
  addCollection: (
    data: Omit<OSCollection, "id" | "createdAt">
  ) => void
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

function computeTags(items: OSItem[]): string[] {
  const set = new Set<string>()
  items.forEach((item) => item.tags.forEach((t) => set.add(t)))
  return Array.from(set).sort()
}

export const useStore = create<OSStore>()(
  persist(
    (set, get) => ({
      items: [],
      collections: [],
      tags: [],
      searchQuery: "",
      activeCollection: null,
      activeTags: [],
      viewMode: "grid",
      aiModel: "openai/gpt-4o-mini",
      hydrated: false,

      addItem: async (url: string, meta?: OGMetadata) => {
        let metadata = meta
        if (!metadata) {
          try {
            const res = await fetch(
              `/api/fetch-meta?url=${encodeURIComponent(url)}`
            )
            metadata = (await res.json()) as OGMetadata
          } catch {
            metadata = {
              title: new URL(url).hostname,
              description: "",
              favicon: getFaviconUrl(url),
              ogImage: null,
              url,
            }
          }
        }

        const item: OSItem = {
          id: generateItemId(),
          url: metadata.url || url,
          title: metadata.title || new URL(url).hostname,
          description: metadata.description || "",
          favicon: metadata.favicon || getFaviconUrl(url),
          ogImage: metadata.ogImage || null,
          tags: [],
          collections: [],
          note: "",
          savedAt: new Date().toISOString(),
          pinned: false,
          archived: false,
          readLater: false,
        }

        set((state) => {
          const items = [item, ...state.items]
          return { items, tags: computeTags(items) }
        })
      },

      addItemDirect: (item: OSItem) => {
        set((state) => {
          const items = [item, ...state.items]
          return { items, tags: computeTags(items) }
        })
      },

      updateItem: (id, patch) => {
        set((state) => {
          const items = state.items.map((i) =>
            i.id === id ? { ...i, ...patch } : i
          )
          return { items, tags: computeTags(items) }
        })
      },

      deleteItem: (id) => {
        set((state) => {
          const items = state.items.filter((i) => i.id !== id)
          return { items, tags: computeTags(items) }
        })
      },

      pinItem: (id) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, pinned: !i.pinned } : i
          ),
        }))
      },

      archiveItem: (id) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, archived: !i.archived } : i
          ),
        }))
      },

      toggleReadLater: (id) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, readLater: !i.readLater } : i
          ),
        }))
      },

      addCollection: (data) => {
        const collection: OSCollection = {
          ...data,
          id: generateCollectionId(),
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          collections: [...state.collections, collection],
        }))
      },

      updateCollection: (id, patch) => {
        set((state) => ({
          collections: state.collections.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        }))
      },

      deleteCollection: (id) => {
        set((state) => ({
          collections: state.collections.filter((c) => c.id !== id),
          items: state.items.map((i) => ({
            ...i,
            collections: i.collections.filter((c) => c !== id),
          })),
        }))
      },

      setSearchQuery: (q) => set({ searchQuery: q }),
      setActiveCollection: (id) => set({ activeCollection: id }),
      setActiveTags: (tags) => set({ activeTags: tags }),
      setViewMode: (mode) => set({ viewMode: mode }),
      setAiModel: (model) => set({ aiModel: model }),

      exportToJSON: () => {
        const state = get()
        const data: OSData = {
          version: CURRENT_VERSION,
          meta: {
            createdAt: new Date().toISOString(),
            lastExport: new Date().toISOString(),
            totalItems: state.items.length,
          },
          collections: state.collections,
          items: state.items,
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `opensaveit-export-${new Date().toISOString().slice(0, 10)}.json`
        a.click()
        URL.revokeObjectURL(url)
      },

      importFromJSON: async (file: File) => {
        const text = await file.text()
        const json = JSON.parse(text)
        const parsed = OSDataSchema.parse(json)

        set((state) => {
          const existingUrls = new Set(state.items.map((i) => i.url))
          const newItems = parsed.items.filter(
            (i) => !existingUrls.has(i.url)
          )
          const items = [...state.items, ...newItems]

          const existingColIds = new Set(
            state.collections.map((c) => c.id)
          )
          const newCols = parsed.collections.filter(
            (c) => !existingColIds.has(c.id)
          )

          return {
            items,
            collections: [...state.collections, ...newCols],
            tags: computeTags(items),
          }
        })
      },

      importFromChrome: async (file: File) => {
        const { parseChromeBookmarks } = await import(
          "@/lib/import-chrome"
        )
        const html = await file.text()
        const newItems = parseChromeBookmarks(html)

        set((state) => {
          const existingUrls = new Set(state.items.map((i) => i.url))
          const filtered = newItems.filter(
            (i) => !existingUrls.has(i.url)
          )
          const items = [...state.items, ...filtered]
          return { items, tags: computeTags(items) }
        })
      },
    }),
    {
      name: "opensaveit-store",
      storage: createJSONStorage(() => localForageStorage),
      partialize: (state) => ({
        items: state.items,
        collections: state.collections,
        viewMode: state.viewMode,
        aiModel: state.aiModel,
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            state.hydrated = true
            state.tags = computeTags(state.items)
          }
        }
      },
    }
  )
)
