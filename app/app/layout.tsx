"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bookmark, Plus, Sparkles, Settings } from "lucide-react"
import { Toaster } from "sonner"
import { Button } from "@/components/ui/button"
import { SearchBar } from "@/components/search-bar"
import { ThemeToggle } from "@/components/theme-toggle"
import { CommandPalette } from "@/components/command-palette"
import { SaveDialog } from "@/components/save-dialog"
import { ApiKeyDialog } from "@/components/api-key-dialog"
import { useStore } from "@/lib/store"
import { useSearch } from "@/hooks/use-search"
import { toast } from "sonner"
import type { OGMetadata } from "@/lib/schema"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [apiKeyOpen, setApiKeyOpen] = useState(false)
  const router = useRouter()
  const addItem = useStore((s) => s.addItem)
  const updateItem = useStore((s) => s.updateItem)
  const { searchQuery, setSearchQuery } = useSearch()

  const handleSave = async (url: string, meta?: OGMetadata) => {
    await addItem(url, meta)
    toast.success("Bookmark saved!", { duration: 3000 })
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link
            href="/app"
            className="flex shrink-0 items-center gap-2 font-semibold"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <Bookmark className="h-4 w-4 text-white" />
            </div>
            <span className="hidden sm:inline">OpenSaveIt</span>
          </Link>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
          />

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
              onClick={() => setSaveDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add link</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setApiKeyOpen(true)}
              aria-label="AI Settings"
            >
              <Sparkles className="h-4 w-4" />
            </Button>

            <Link href="/app/settings">
              <Button variant="ghost" size="icon" aria-label="Settings">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Dialogs */}
      <SaveDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        onSave={handleSave}
      />
      <ApiKeyDialog open={apiKeyOpen} onOpenChange={setApiKeyOpen} />
      <CommandPalette
        onAddLink={() => setSaveDialogOpen(true)}
        onOpenAI={() => setApiKeyOpen(true)}
      />
      <Toaster richColors />
    </div>
  )
}
