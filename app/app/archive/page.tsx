"use client"

import { useBookmarks } from "@/hooks/use-bookmarks"
import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"
import { BookmarkGrid } from "@/components/bookmark-grid"
import { BookmarkList } from "@/components/bookmark-list"
import { Archive } from "lucide-react"

export default function ArchivePage() {
  const { archivedItems, pinItem, archiveItem, toggleReadLater, deleteItem, updateItem } =
    useBookmarks()
  const { viewMode, hydrated } = useStore(useShallow((s) => ({
    viewMode: s.viewMode,
    hydrated: s.hydrated,
  })))

  const ViewComponent = viewMode === "grid" ? BookmarkGrid : BookmarkList

  const handleAddBookmark = async (url: string) => {
    const addItem = useStore.getState().addItem
    await addItem(url)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex items-center gap-2">
        <Archive className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Archive</h1>
        <span className="text-sm text-muted-foreground">
          ({archivedItems.length})
        </span>
      </div>

      <ViewComponent
        items={archivedItems}
        loading={!hydrated}
        onPin={pinItem}
        onArchive={archiveItem}
        onToggleReadLater={toggleReadLater}
        onDelete={deleteItem}
        onUpdate={updateItem}
        onAddBookmark={handleAddBookmark}
      />
    </div>
  )
}
