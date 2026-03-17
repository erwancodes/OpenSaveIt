"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  Bookmark,
  Pin,
  BookmarkPlus,
  Archive,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type FilterView = "all" | "pinned" | "readlater" | "archive"

interface CollectionSidebarProps {
  activeView: FilterView
  onViewChange: (view: FilterView) => void
  counts: {
    all: number
    pinned: number
    readLater: number
    archived: number
  }
}

const NAV_ITEMS: {
  key: FilterView
  label: string
  icon: typeof Bookmark
  countKey: keyof CollectionSidebarProps["counts"]
}[] = [
  { key: "all", label: "All", icon: Bookmark, countKey: "all" },
  { key: "pinned", label: "Pinned", icon: Pin, countKey: "pinned" },
  {
    key: "readlater",
    label: "Read Later",
    icon: BookmarkPlus,
    countKey: "readLater",
  },
  {
    key: "archive",
    label: "Archive",
    icon: Archive,
    countKey: "archived",
  },
]

export function CollectionSidebar({
  activeView,
  onViewChange,
  counts,
}: CollectionSidebarProps) {
  return (
    <nav className="flex items-center gap-1 overflow-x-auto">
      {NAV_ITEMS.map(({ key, label, icon: Icon, countKey }) => (
        <Button
          key={key}
          variant="ghost"
          size="sm"
          className={cn(
            "shrink-0 gap-1.5",
            activeView === key &&
              "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
          )}
          onClick={() => onViewChange(key)}
        >
          <Icon className="h-4 w-4" />
          {label}
          <span className="ml-0.5 text-xs text-muted-foreground">
            ({counts[countKey]})
          </span>
        </Button>
      ))}
    </nav>
  )
}
