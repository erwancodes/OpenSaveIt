"use client"

import { useMemo } from "react"
import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"

export function useBookmarks() {
  const {
    items,
    searchQuery,
    activeCollection,
    activeTags,
    addItem,
    addItemDirect,
    updateItem,
    deleteItem,
    pinItem,
    archiveItem,
    toggleReadLater,
  } = useStore(
    useShallow((s) => ({
      items: s.items,
      searchQuery: s.searchQuery,
      activeCollection: s.activeCollection,
      activeTags: s.activeTags,
      addItem: s.addItem,
      addItemDirect: s.addItemDirect,
      updateItem: s.updateItem,
      deleteItem: s.deleteItem,
      pinItem: s.pinItem,
      archiveItem: s.archiveItem,
      toggleReadLater: s.toggleReadLater,
    }))
  )

  const filteredItems = useMemo(() => {
    let filtered = items.filter((i) => !i.archived)

    if (activeCollection) {
      filtered = filtered.filter((i) =>
        i.collections.includes(activeCollection)
      )
    }

    if (activeTags.length > 0) {
      filtered = filtered.filter((i) =>
        activeTags.every((t) => i.tags.includes(t))
      )
    }

    // Pinned first
    return filtered.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      return (
        new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
      )
    })
  }, [items, activeCollection, activeTags])

  const pinnedItems = useMemo(
    () => items.filter((i) => i.pinned && !i.archived),
    [items]
  )

  const readLaterItems = useMemo(
    () => items.filter((i) => i.readLater && !i.archived),
    [items]
  )

  const archivedItems = useMemo(
    () => items.filter((i) => i.archived),
    [items]
  )

  return {
    items: filteredItems,
    allItems: items,
    pinnedItems,
    readLaterItems,
    archivedItems,
    searchQuery,
    addItem,
    addItemDirect,
    updateItem,
    deleteItem,
    pinItem,
    archiveItem,
    toggleReadLater,
  }
}
