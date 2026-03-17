"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onCommandK?: () => void
}

export function SearchBar({ value, onChange, onCommandK }: SearchBarProps) {
  return (
    <div className="relative max-w-md flex-1">
      <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search bookmarks..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9 pr-16"
      />
      <button
        onClick={onCommandK}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
      >
        Ctrl+K
      </button>
    </div>
  )
}
