"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  Bookmark,
  Settings,
  Archive,
  Download,
  Upload,
  Plus,
  Search,
  Sparkles,
} from "lucide-react"
import { useStore } from "@/lib/store"
import { getHostname } from "@/lib/utils"

interface CommandPaletteProps {
  onAddLink?: () => void
  onOpenAI?: () => void
}

export function CommandPalette({ onAddLink, onOpenAI }: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const items = useStore((s) => s.items)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const runAction = useCallback(
    (action: () => void) => {
      setOpen(false)
      action()
    },
    []
  )

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search bookmarks or type a command..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() => runAction(() => onAddLink?.())}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add a link
          </CommandItem>
          <CommandItem
            onSelect={() => runAction(() => onOpenAI?.())}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Ask AI
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runAction(() => router.push("/app/settings"))
            }
          >
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runAction(() => router.push("/app/archive"))
            }
          >
            <Archive className="mr-2 h-4 w-4" />
            Archive
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Recent Bookmarks">
          {items.slice(0, 10).map((item) => (
            <CommandItem
              key={item.id}
              value={`${item.title} ${item.url} ${item.tags.join(" ")}`}
              onSelect={() =>
                runAction(() => window.open(item.url, "_blank"))
              }
            >
              <Bookmark className="mr-2 h-4 w-4" />
              <span className="flex-1 truncate">{item.title}</span>
              <span className="ml-2 text-xs text-muted-foreground">
                {getHostname(item.url)}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
