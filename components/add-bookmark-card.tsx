"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { isValidUrl } from "@/lib/utils"
import { toast } from "sonner"

interface AddBookmarkCardProps {
  onAdd: (url: string) => Promise<void>
}

export function AddBookmarkCard({ onAdd }: AddBookmarkCardProps) {
  const [url, setUrl] = useState("")
  const [isAdding, setIsAdding] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidUrl(url)) {
      toast.error("Please enter a valid URL")
      return
    }
    setIsAdding(true)
    try {
      await onAdd(url)
      setUrl("")
      toast.success("Bookmark saved!", { duration: 3000 })
    } catch (error) {
      toast.error("Failed to save bookmark")
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Card className="group relative flex flex-col overflow-hidden border-dashed border-2 border-muted-foreground/25 bg-muted/20 hover:border-indigo-500/50 hover:bg-muted/30 transition-all">
      {/* Icon Area */}
      <div className="relative flex aspect-video w-full items-center justify-center bg-muted/50">
        <Plus className="h-12 w-12 text-muted-foreground" />
      </div>

      {/* Card content */}
      <div className="flex flex-1 flex-col p-3">
        <h3 className="mb-2 text-sm font-medium text-foreground">
          Add a bookmark
        </h3>

        <form onSubmit={handleSubmit} className="space-y-2">
          <Input
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-8 text-xs"
            disabled={isAdding}
          />
          <Button
            type="submit"
            size="sm"
            className="w-full bg-indigo-600 text-xs text-white hover:bg-indigo-700"
            disabled={isAdding}
          >
            {isAdding ? "Saving..." : "Save"}
          </Button>
        </form>
      </div>
    </Card>
  )
}
