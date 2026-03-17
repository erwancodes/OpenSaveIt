import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export function CTA() {
  return (
    <section className="border-t py-20">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <h2 className="text-3xl font-bold">Ready to organize your web?</h2>
        <p className="mt-4 text-muted-foreground">
          No sign-up. No credit card. Just start saving.
        </p>
        <Link href="/app">
          <Button
            size="lg"
            className="mt-8 gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            Get started free
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  )
}
