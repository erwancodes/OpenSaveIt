import Link from "next/link"
import { Bookmark, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Hero() {
  return (
    <section className="flex flex-col items-center px-4 pb-16 pt-24 text-center md:pt-32">
      <div className="mb-6 flex items-center gap-2 rounded-full border bg-white/50 px-4 py-1.5 text-sm dark:bg-zinc-900/50">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950">
          <Bookmark className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
        </span>
        Open source &middot; Free forever &middot; No account needed
      </div>

      <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
        Your bookmarks,{" "}
        <span className="text-indigo-600 dark:text-indigo-400">
          organized by AI
        </span>
      </h1>

      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Save links, tag them, search with AI. Everything stays in your
        browser. No backend, no account, no limits.
      </p>

      <div className="mt-10 flex items-center gap-4">
        <Link href="/app">
          <Button
            size="lg"
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            Start saving
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <a
          href="https://github.com/opensaveit/opensaveit"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="outline" size="lg">
            GitHub
          </Button>
        </a>
      </div>
    </section>
  )
}
