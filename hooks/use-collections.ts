"use client"

import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"

export function useCollections() {
  return useStore(
    useShallow((s) => ({
      collections: s.collections,
      activeCollection: s.activeCollection,
      addCollection: s.addCollection,
      updateCollection: s.updateCollection,
      deleteCollection: s.deleteCollection,
      setActiveCollection: s.setActiveCollection,
    }))
  )
}
