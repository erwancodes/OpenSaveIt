import type { OSItem } from "@/lib/schema"
import { generateItemId, getFaviconUrl } from "@/lib/utils"

export function parseChromeBookmarks(html: string): OSItem[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, "text/html")
  const links = doc.querySelectorAll("a")

  const items: OSItem[] = []

  links.forEach((link) => {
    const url = link.getAttribute("href")
    if (!url || (!url.startsWith("http://") && !url.startsWith("https://")))
      return

    const title = link.textContent?.trim() || url

    items.push({
      id: generateItemId(),
      url,
      title,
      description: "",
      favicon: getFaviconUrl(url),
      ogImage: null,
      tags: [],
      collections: [],
      note: "",
      savedAt: new Date().toISOString(),
      pinned: false,
      archived: false,
      readLater: false,
    })
  })

  return items
}
