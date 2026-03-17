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
  MoreVertical,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
          "group relative flex flex-col overflow-hidden transition-all hover:border-primary/50",
          item.pinned && "border-indigo-500/50"
        )}
      >
        {/* OG Image */}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block aspect-video w-full overflow-hidden bg-muted"
        >
          {item.ogImage && !imgError ? (
            <Image
              src={item.ogImage}
              alt={item.title}
              fill
              className="object-cover"
              unoptimized
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <ExternalLink className="h-8 w-8 text-muted-foreground" />
            </div>
          )}

          {/* Actions overlay on hover */}
          <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-card/90 backdrop-blur"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onPin(item.id)}>
                  <Pin className="mr-2 h-4 w-4" />
                  {item.pinned ? "Unpin" : "Pin"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleReadLater(item.id)}>
                  <BookmarkPlus className="mr-2 h-4 w-4" />
                  {item.readLater ? "Remove from Read Later" : "Read Later"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onArchive(item.id)}>
                  <Archive className="mr-2 h-4 w-4" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(item.id)}
                  className="text-red-500 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </a>

        {/* Card content */}
        <div className="flex flex-1 flex-col p-3">
          {/* Favicon + Domain */}
          <div className="mb-1 flex items-center gap-2">
            <Image
              src={item.favicon || "/placeholder.svg"}
              alt=""
              width={16}
              height={16}
              className="shrink-0 rounded-sm"
              unoptimized
            />
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {getHostname(item.url)}
            </p>
          </div>

          {/* Title */}
          <h3 className="mb-2 line-clamp-2 text-sm font-medium text-foreground">
            {item.title}
          </h3>

          {/* Tags */}
          {item.tags.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-1">
              {item.tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0"
                >
                  {tag}
                </Badge>
              ))}
              {item.tags.length > 3 && (
                <Badge
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0"
                >
                  +{item.tags.length - 3}
                </Badge>
              )}
            </div>
          )}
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
