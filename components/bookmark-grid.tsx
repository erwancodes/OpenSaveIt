"use client"

import { BookmarkCard } from "@/components/bookmark-card"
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
}

export function BookmarkGrid({
  items,
  loading,
  onPin,
  onArchive,
  onToggleReadLater,
  onDelete,
  onUpdate,
}: BookmarkGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[240px] rounded-lg" />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Bookmark className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h3 className="text-lg font-medium">No bookmarks yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Click &quot;Add link&quot; to save your first bookmark
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    </div>
  )
}
