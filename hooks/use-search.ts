"use client"

import { useMemo, useCallback, useRef } from "react"
import { useStore } from "@/lib/store"
import { createSearchIndex, searchBookmarks } from "@/lib/search"
import { useShallow } from "zustand/shallow"
import type { OSItem } from "@/lib/schema"

export function useSearch() {
  const { items, searchQuery, setSearchQuery } = useStore(
    useShallow((s) => ({
      items: s.items,
      searchQuery: s.searchQuery,
      setSearchQuery: s.setSearchQuery,
    }))
  )

  const fuse = useMemo(() => createSearchIndex(items), [items])

  const results: OSItem[] = useMemo(() => {
    if (!searchQuery.trim()) return []
    return searchBookmarks(fuse, searchQuery)
  }, [fuse, searchQuery])

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const debouncedSetSearch = useCallback(
    (q: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        setSearchQuery(q)
      }, 200)
    },
    [setSearchQuery]
  )

  return {
    searchQuery,
    setSearchQuery: debouncedSetSearch,
    setSearchQueryImmediate: setSearchQuery,
    results,
    hasResults: results.length > 0,
  }
}
