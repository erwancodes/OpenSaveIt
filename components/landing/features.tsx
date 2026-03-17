import {
  HardDrive,
  Search,
  Sparkles,
  Tags,
  Download,
  Shield,
} from "lucide-react"

const FEATURES = [
  {
    icon: HardDrive,
    title: "100% Local",
    description:
      "All data stays in your browser via IndexedDB. No server, no sync issues.",
  },
  {
    icon: Search,
    title: "Fuzzy Search",
    description:
      "Find any bookmark instantly with smart fuzzy search across all fields.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered",
    description:
      "Ask your bookmarks questions. Auto-tag and summarize with GPT, Claude, or Gemini.",
  },
  {
    icon: Tags,
    title: "Smart Tags",
    description:
      "Organize with colorful tags. Filter, combine, and find what matters.",
  },
  {
    icon: Download,
    title: "Import & Export",
    description:
      "Import from Chrome or Firefox. Export to JSON anytime. Your data, your rules.",
  },
  {
    icon: Shield,
    title: "Privacy First",
    description:
      "No tracking, no analytics. AI is opt-in with your own API key.",
  },
]

export function Features() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20">
      <h2 className="mb-12 text-center text-3xl font-bold">
        Everything you need
      </h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950">
              <feature.icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
