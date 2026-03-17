"use client"

import { useState, useRef, useEffect } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sparkles, Send, Loader2, User, Bot } from "lucide-react"
import { useAI } from "@/hooks/use-ai"
import { hasKey, getModel } from "@/lib/ai"
import { AI_MODELS } from "@/lib/schema"
import { cn } from "@/lib/utils"

interface AIChatProps {
  onOpenApiKeyDialog: () => void
}

export function AIChat({ onOpenApiKeyDialog }: AIChatProps) {
  const [open, setOpen] = useState(false)
  const [barInput, setBarInput] = useState("")
  const [sheetInput, setSheetInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, isLoading, hasKey: keyExists } = useAI()

  const currentModel = AI_MODELS.find((m) => m.id === getModel())

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleBarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!hasKey()) {
      onOpenApiKeyDialog()
      return
    }
    if (barInput.trim()) {
      const text = barInput
      setBarInput("")
      setOpen(true)
      await sendMessage({ text })
    }
  }

  const handleSheetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!keyExists) {
      onOpenApiKeyDialog()
      return
    }
    if (sheetInput.trim()) {
      const text = sheetInput
      setSheetInput("")
      await sendMessage({ text })
    }
  }

  return (
    <>
      {/* AI Bar - Fixed at bottom */}
      <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <form
          onSubmit={handleBarSubmit}
          className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3"
        >
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-500" />
          <Input
            placeholder='Ask your bookmarks — "Find everything about React hooks"'
            value={barInput}
            onChange={(e) => setBarInput(e.target.value)}
            className="flex-1"
          />
          {currentModel && (
            <Badge
              variant="secondary"
              className="shrink-0 cursor-pointer whitespace-nowrap"
              onClick={() => setOpen(true)}
            >
              {currentModel.label}
            </Badge>
          )}
          <Button
            type="submit"
            size="sm"
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700"
          >
            Ask
          </Button>
        </form>
      </div>

      {/* AI Sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              AI Assistant
            </SheetTitle>
          </SheetHeader>

          <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
            <div className="space-y-4 pb-4">
              {messages
                .filter((m) => m.role !== "system")
                .map((message) => {
                  const role = message.role as string
                  return (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3",
                      role === "user" && "justify-end"
                    )}
                  >
                    {role === "assistant" && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950">
                        <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                        role === "user"
                          ? "bg-indigo-600 text-white"
                          : "bg-muted"
                      )}
                    >
                      <p className="whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>
                    {role === "user" && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  )
                })}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950">
                    <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <form
            onSubmit={handleSheetSubmit}
            className="flex gap-2 border-t pt-4"
          >
            <Input
              placeholder="Ask something..."
              value={sheetInput}
              onChange={(e) => setSheetInput(e.target.value)}
              autoFocus
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0 bg-indigo-600 hover:bg-indigo-700"
              disabled={isLoading}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
