"use client"

import Image from "next/image"
import {
  Pin,
  Archive,
  BookmarkPlus,
  Pencil,
  ExternalLink,
  Bookmark,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { EditDialog } from "@/components/edit-dialog"
import type { OSItem } from "@/lib/schema"
import {
  cn,
  formatRelativeDate,
  getHostname,
  getTagColor,
} from "@/lib/utils"
import { useState } from "react"

interface BookmarkListProps {
  items: OSItem[]
  loading?: boolean
  onPin: (id: string) => void
  onArchive: (id: string) => void
  onToggleReadLater: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<OSItem>) => void
  onAddBookmark: (url: string) => Promise<void>
}

export function BookmarkList({
  items,
  loading,
  onPin,
  onArchive,
  onToggleReadLater,
  onDelete,
  onUpdate,
  onAddBookmark,
}: BookmarkListProps) {
  const [editItem, setEditItem] = useState<OSItem | null>(null)

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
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
    <>
      <div className="space-y-1">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50",
              item.pinned && "border border-indigo-300 dark:border-indigo-700"
            )}
          >
            <Image
              src={item.favicon || "/placeholder.svg"}
              alt=""
              width={20}
              height={20}
              className="shrink-0 rounded-sm"
              unoptimized
            />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="line-clamp-1 text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  {item.title}
                </a>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {getHostname(item.url)}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                {item.tags.slice(0, 3).map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={cn(
                      "text-[10px] px-1.5 py-0",
                      getTagColor(tag)
                    )}
                  >
                    {tag}
                  </Badge>
                ))}
                {item.tags.length > 3 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{item.tags.length - 3}
                  </span>
                )}
              </div>
            </div>

            <span className="shrink-0 text-xs text-muted-foreground">
              {formatRelativeDate(item.savedAt)}
            </span>

            <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onPin(item.id)}
                  >
                    <Pin
                      className={cn(
                        "h-3.5 w-3.5",
                        item.pinned &&
                          "fill-indigo-500 text-indigo-500"
                      )}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {item.pinned ? "Unpin" : "Pin"}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onToggleReadLater(item.id)}
                  >
                    <BookmarkPlus
                      className={cn(
                        "h-3.5 w-3.5",
                        item.readLater &&
                          "fill-amber-500 text-amber-500"
                      )}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Read Later</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setEditItem(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onArchive(item.id)}
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Archive</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </TooltipTrigger>
                <TooltipContent>Open</TooltipContent>
              </Tooltip>
            </div>
          </div>
        ))}
      </div>

      {editItem && (
        <EditDialog
          item={editItem}
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          onSave={(patch) => {
            onUpdate(editItem.id, patch)
            setEditItem(null)
          }}
          onDelete={() => {
            onDelete(editItem.id)
            setEditItem(null)
          }}
        />
      )}
    </>
  )
}
