"use client"

import { useState } from "react"
import Image from "next/image"
import {
  Pin,
  Archive,
  BookmarkPlus,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

interface BookmarkCardProps {
  item: OSItem
  onPin: (id: string) => void
  onArchive: (id: string) => void
  onToggleReadLater: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, patch: Partial<OSItem>) => void
}

export function BookmarkCard({
  item,
  onPin,
  onArchive,
  onToggleReadLater,
  onDelete,
  onUpdate,
}: BookmarkCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [imgError, setImgError] = useState(false)

  return (
    <>
      <Card
        className={cn(
          "group relative flex flex-col overflow-hidden transition-all hover:shadow-md",
          item.pinned && "border-indigo-300 dark:border-indigo-700"
        )}
      >
        {/* Header: Favicon + Title + URL + Actions */}
        <div className="flex items-start gap-2 p-3 pb-0">
          <Image
            src={item.favicon || "/placeholder.svg"}
            alt=""
            width={20}
            height={20}
            className="mt-0.5 shrink-0 rounded-sm"
            unoptimized
          />
          <div className="min-w-0 flex-1">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="line-clamp-1 text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              {item.title}
            </a>
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {getHostname(item.url)}
            </p>
          </div>

          {/* Action buttons - visible on hover */}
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
                      item.pinned && "fill-indigo-500 text-indigo-500"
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
                  onClick={() => setEditOpen(true)}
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

        {/* OG Image */}
        {item.ogImage && !imgError ? (
          <div className="mx-3 mt-2 overflow-hidden rounded-md bg-muted">
            <Image
              src={item.ogImage}
              alt=""
              width={400}
              height={90}
              className="h-[90px] w-full object-cover"
              unoptimized
              onError={() => setImgError(true)}
            />
          </div>
        ) : (
          <div className="mx-3 mt-2 h-[90px] rounded-md bg-muted/50" />
        )}

        {/* Description */}
        {item.description && (
          <p className="line-clamp-2 px-3 pt-2 text-xs text-muted-foreground">
            {item.description}
          </p>
        )}

        {/* Footer: Tags + Timestamp */}
        <div className="mt-auto flex flex-wrap items-center gap-1 px-3 pb-3 pt-2">
          {item.tags.map((tag) => (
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
          <span className="ml-auto text-[10px] text-muted-foreground">
            {formatRelativeDate(item.savedAt)}
          </span>
        </div>
      </Card>

      <EditDialog
        item={item}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={(patch) => onUpdate(item.id, patch)}
        onDelete={() => onDelete(item.id)}
      />
    </>
  )
}
