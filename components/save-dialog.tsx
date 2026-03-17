"use client"

import { useState } from "react"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Link, X, Plus, Loader2 } from "lucide-react"
import { isValidUrl, getHostname, getTagColor } from "@/lib/utils"
import type { OGMetadata } from "@/lib/schema"

interface SaveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (url: string, meta?: OGMetadata) => Promise<void>
}

export function SaveDialog({ open, onOpenChange, onSave }: SaveDialogProps) {
  const [url, setUrl] = useState("")
  const [meta, setMeta] = useState<OGMetadata | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [fetchError, setFetchError] = useState(false)

  const handleFetchMeta = async () => {
    if (!isValidUrl(url)) return
    setLoading(true)
    setFetchError(false)
    try {
      const res = await fetch(
        `/api/fetch-meta?url=${encodeURIComponent(url)}`
      )
      const data = (await res.json()) as OGMetadata
      setMeta(data)
    } catch {
      setFetchError(true)
      setMeta({
        title: getHostname(url),
        description: "",
        favicon: "",
        ogImage: null,
        url,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUrlKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleFetchMeta()
    }
  }

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag])
    }
    setTagInput("")
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const finalMeta = meta
        ? { ...meta, url: meta.url || url }
        : undefined
      await onSave(url, finalMeta)
      // Reset
      setUrl("")
      setMeta(null)
      setTags([])
      setTagInput("")
      onOpenChange(false)
    } finally {
      setSaving(false)
    }
  }

  const handleOpenChange = (val: boolean) => {
    if (!val) {
      setUrl("")
      setMeta(null)
      setTags([])
      setTagInput("")
      setFetchError(false)
    }
    onOpenChange(val)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-4 w-4" />
            Add a link
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* URL Input */}
          <div className="flex gap-2">
            <Input
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={handleUrlKeyDown}
              autoFocus
            />
            <Button
              variant="secondary"
              onClick={handleFetchMeta}
              disabled={!isValidUrl(url) || loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Fetch"
              )}
            </Button>
          </div>

          {/* Preview */}
          {loading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-[90px] w-full rounded-md" />
              <Skeleton className="h-3 w-full" />
            </div>
          )}

          {meta && !loading && (
            <div className="space-y-2 rounded-lg border p-3">
              <div className="flex items-start gap-2">
                {meta.favicon && (
                  <Image
                    src={meta.favicon}
                    alt=""
                    width={16}
                    height={16}
                    className="mt-0.5 rounded-sm"
                    unoptimized
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium">{meta.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {getHostname(meta.url || url)}
                  </p>
                </div>
              </div>

              {meta.ogImage && (
                <Image
                  src={meta.ogImage}
                  alt=""
                  width={400}
                  height={90}
                  className="h-[90px] w-full rounded-md object-cover"
                  unoptimized
                />
              )}

              {meta.description && (
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {meta.description}
                </p>
              )}

              {fetchError && (
                <p className="text-xs text-amber-600">
                  Could not fetch metadata. Basic info will be used.
                </p>
              )}
            </div>
          )}

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tags</label>
            <div className="flex gap-2">
              <Input
                placeholder="Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
              />
              <Button
                variant="secondary"
                size="icon"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className={getTagColor(tag)}
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Save Button */}
          <Button
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSave}
            disabled={!isValidUrl(url) || saving}
          >
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save Bookmark
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
