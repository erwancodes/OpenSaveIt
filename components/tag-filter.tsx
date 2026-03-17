"use client"

import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { cn, getTagColor } from "@/lib/utils"

interface TagFilterProps {
  tags: string[]
  activeTags: string[]
  onToggleTag: (tag: string) => void
  onClearAll: () => void
}

export function TagFilter({
  tags,
  activeTags,
  onToggleTag,
  onClearAll,
}: TagFilterProps) {
  if (tags.length === 0) return null

  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-xs font-medium text-muted-foreground">
        Tags
      </span>
      <ScrollArea className="max-w-full">
        <div className="flex items-center gap-1.5 pb-1">
          {tags.map((tag) => {
            const isActive = activeTags.includes(tag)
            return (
              <Badge
                key={tag}
                variant="secondary"
                className={cn(
                  "cursor-pointer whitespace-nowrap text-xs transition-all",
                  isActive
                    ? "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300 dark:bg-indigo-950 dark:text-indigo-300 dark:ring-indigo-700"
                    : getTagColor(tag)
                )}
                onClick={() => onToggleTag(tag)}
              >
                {tag}
              </Badge>
            )
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {activeTags.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 shrink-0 px-2 text-xs"
          onClick={onClearAll}
        >
          <X className="mr-1 h-3 w-3" />
          Clear
        </Button>
      )}
    </div>
  )
}
