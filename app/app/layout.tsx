"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bookmark, Settings, Sparkles } from "lucide-react"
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
  const { searchQuery, setSearchQuery } = useSearch()

  const handleSave = async (url: string, meta?: OGMetadata) => {
    await addItem(url, meta)
    toast.success("Bookmark saved!", { duration: 3000 })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Nav */}
      <header className="sticky top-0 z-20 border-b border-border bg-card/80 backdrop-blur">
        <div className="flex items-center gap-4 px-6 py-3">
          {/* Logo */}
          <Link
            href="/app"
            className="flex shrink-0 items-center gap-2 font-semibold text-foreground"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <Bookmark className="h-4 w-4 text-white" />
            </div>
            <span>OpenSaveIt</span>
          </Link>

          {/* Center Search + IA + Theme */}
          <div className="flex flex-1 items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="w-full max-w-2xl">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setApiKeyOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSaveDialogOpen(true)}
            >
              <Bookmark className="mr-2 h-4 w-4" />
              Advanced add
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/app/settings")}
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 bg-background">{children}</main>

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
      <Toaster richColors theme="dark" />
    </div>
  )
}
