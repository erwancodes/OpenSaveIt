"use client"

import { BookmarkCard } from "@/components/bookmark-card"
import { AddBookmarkCard } from "@/components/add-bookmark-card"
import { Skeleton } from "@/components/ui/skeleton"
import { Bookmark } from "lucide-react"
import type { OSItem } from "@/lib/schema"

interface BookmarkGridProps {
  items: OSItem[]
  loading?: boolean
  onPin: (id: string) => void
  onArchive: (id: string) => void
  onToggleReadLater: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<OSItem>) => void
  onAddBookmark: (url: string) => Promise<void>
}

export function BookmarkGrid({
  items,
  loading,
  onPin,
  onArchive,
  onToggleReadLater,
  onDelete,
  onUpdate,
  onAddBookmark,
}: BookmarkGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-[280px] rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {/* Add Bookmark Card - Always first */}
      <AddBookmarkCard onAdd={onAddBookmark} />

      {/* Bookmark Cards */}
      {items.map((item) => (
        <BookmarkCard
          key={item.id}
          item={item}
          onPin={onPin}
          onArchive={onArchive}
          onToggleReadLater={onToggleReadLater}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}

      {items.length === 0 && (
        <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
          <Bookmark className="mb-4 h-12 w-12 text-muted-foreground" />
          <h3 className="text-lg font-medium text-foreground">No bookmarks yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first bookmark using the card on the left
          </p>
        </div>
      )}
    </div>
  )
}
