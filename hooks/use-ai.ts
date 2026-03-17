"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { getKey, getModel, buildSystemPrompt } from "@/lib/ai"
import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"
import { useMemo } from "react"

export function useAI() {
  const items = useStore(useShallow((s) => s.items))
  const key = getKey()
  const model = getModel()

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/ai",
        headers: { "x-openrouter-key": key ?? "" },
        body: { model },
      }),
    [key, model]
  )

  const chat = useChat({
    transport,
    messages: [
      {
        id: "system",
        role: "system" as const,
        content: buildSystemPrompt(items),
        parts: [
          {
            type: "text" as const,
            text: buildSystemPrompt(items),
          },
        ],
      },
    ],
  })

  return {
    messages: chat.messages,
    sendMessage: chat.sendMessage,
    status: chat.status,
    error: chat.error,
    stop: chat.stop,
    setMessages: chat.setMessages,
    hasKey: !!key,
    model,
    isLoading: chat.status === "streaming" || chat.status === "submitted",
  }
}
