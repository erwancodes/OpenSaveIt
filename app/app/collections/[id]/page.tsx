"use client"

import { FolderOpen } from "lucide-react"

export default function CollectionPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FolderOpen className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h1 className="text-xl font-semibold">Collections</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Collections are coming in v2. Stay tuned!
        </p>
      </div>
    </div>
  )
}
