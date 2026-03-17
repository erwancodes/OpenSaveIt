"use client"

import { useState, useMemo } from "react"
import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"
import { useBookmarks } from "@/hooks/use-bookmarks"
import { useSearch } from "@/hooks/use-search"
import { BookmarkGrid } from "@/components/bookmark-grid"
import { BookmarkList } from "@/components/bookmark-list"
import { CollectionSidebar } from "@/components/collection-sidebar"
import { TagFilter } from "@/components/tag-filter"
import { ViewToggle } from "@/components/view-toggle"
import { AIChat } from "@/components/ai-chat"
import { ApiKeyDialog } from "@/components/api-key-dialog"

type FilterView = "all" | "pinned" | "readlater" | "archive"

export default function DashboardPage() {
  const [activeView, setActiveView] = useState<FilterView>("all")
  const [apiKeyOpen, setApiKeyOpen] = useState(false)

  const {
    items: filteredItems,
    allItems,
    pinnedItems,
    readLaterItems,
    archivedItems,
    pinItem,
    archiveItem,
    toggleReadLater,
    deleteItem,
    updateItem,
  } = useBookmarks()

  const { searchQuery, results, hasResults } = useSearch()
  const { tags, activeTags, setActiveTags, viewMode, setViewMode, hydrated } =
    useStore(useShallow((s) => ({
      tags: s.tags,
      activeTags: s.activeTags,
      setActiveTags: s.setActiveTags,
      viewMode: s.viewMode,
      setViewMode: s.setViewMode,
      hydrated: s.hydrated,
    })))

  const displayItems = useMemo(() => {
    if (searchQuery && hasResults) return results

    switch (activeView) {
      case "pinned":
        return pinnedItems
      case "readlater":
        return readLaterItems
      case "archive":
        return archivedItems
      default:
        return filteredItems
    }
  }, [
    activeView,
    filteredItems,
    pinnedItems,
    readLaterItems,
    archivedItems,
    searchQuery,
    hasResults,
    results,
  ])

  const handleToggleTag = (tag: string) => {
    if (activeTags.includes(tag)) {
      setActiveTags(activeTags.filter((t) => t !== tag))
    } else {
      setActiveTags([...activeTags, tag])
    }
  }

  const counts = {
    all: allItems.filter((i) => !i.archived).length,
    pinned: pinnedItems.length,
    readLater: readLaterItems.length,
    archived: archivedItems.length,
  }

  const ViewComponent = viewMode === "grid" ? BookmarkGrid : BookmarkList

  const handleAddBookmark = async (url: string) => {
    const addItem = useStore.getState().addItem
    await addItem(url)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="w-full flex-1 px-6 py-4">
        {/* Filters Bar */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <CollectionSidebar
            activeView={activeView}
            onViewChange={setActiveView}
            counts={counts}
          />
          <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
        </div>

        {/* Tag Row */}
        {tags.length > 0 && (
          <div className="mb-4">
            <TagFilter
              tags={tags}
              activeTags={activeTags}
              onToggleTag={handleToggleTag}
              onClearAll={() => setActiveTags([])}
            />
          </div>
        )}

        {/* Bookmark Grid/List */}
        <ViewComponent
          items={displayItems}
          loading={!hydrated}
          onPin={pinItem}
          onArchive={archiveItem}
          onToggleReadLater={toggleReadLater}
          onDelete={deleteItem}
          onUpdate={updateItem}
          onAddBookmark={handleAddBookmark}
        />
      </div>

      {/* AI Bar */}
      <AIChat onOpenApiKeyDialog={() => setApiKeyOpen(true)} />
      <ApiKeyDialog open={apiKeyOpen} onOpenChange={setApiKeyOpen} />
    </div>
  )
}
