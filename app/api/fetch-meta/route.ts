import { NextRequest, NextResponse } from "next/server"
import ogs from "open-graph-scraper"

const TIMEOUT = parseInt(process.env.FETCH_META_TIMEOUT || "5000", 10)

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url")

  if (!url) {
    return NextResponse.json({ error: "Missing url parameter" }, { status: 400 })
  }

  try {
    new URL(url)
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 })
  }

  try {
    const { result } = await ogs({
      url,
      timeout: TIMEOUT,
      fetchOptions: {
        headers: {
          "user-agent":
            "Mozilla/5.0 (compatible; OpenSaveIt/1.0; +https://opensaveit.app)",
        },
      },
    })

    const hostname = new URL(url).hostname

    return NextResponse.json({
      title: result.ogTitle || result.dcTitle || hostname,
      description: result.ogDescription || result.dcDescription || "",
      favicon: result.favicon
        ? result.favicon.startsWith("http")
          ? result.favicon
          : `https://${hostname}${result.favicon.startsWith("/") ? "" : "/"}${result.favicon}`
        : `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`,
      ogImage: result.ogImage?.[0]?.url || null,
      url: result.ogUrl || url,
    })
  } catch {
    const hostname = new URL(url).hostname
    return NextResponse.json({
      title: hostname,
      description: "",
      favicon: `https://www.google.com/s2/favicons?domain=${hostname}&sz=64`,
      ogImage: null,
      url,
    })
  }
}
