import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { CTA } from "@/components/landing/cta"
import { ThemeToggle } from "@/components/theme-toggle"
import { Bookmark } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Minimal nav */}
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <Bookmark className="h-4 w-4 text-white" />
          </div>
          OpenSaveIt
        </Link>
        <ThemeToggle />
      </header>

      <Hero />
      <Features />
      <CTA />

      <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
        OpenSaveIt &mdash; Open source. Made with care.
      </footer>
    </div>
  )
}
