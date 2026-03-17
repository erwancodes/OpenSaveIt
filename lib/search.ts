import Fuse, { type IFuseOptions } from "fuse.js"
import type { OSItem } from "@/lib/schema"

const fuseOptions: IFuseOptions<OSItem> = {
  keys: [
    { name: "title", weight: 0.4 },
    { name: "description", weight: 0.2 },
    { name: "url", weight: 0.15 },
    { name: "tags", weight: 0.15 },
    { name: "note", weight: 0.1 },
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 2,
}

export function createSearchIndex(items: OSItem[]): Fuse<OSItem> {
  return new Fuse(items, fuseOptions)
}

export function searchBookmarks(
  fuse: Fuse<OSItem>,
  query: string
): OSItem[] {
  if (!query.trim()) return []
  return fuse.search(query).map((result) => result.item)
}
