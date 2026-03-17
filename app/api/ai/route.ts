import { createOpenAI } from "@ai-sdk/openai"
import { streamText } from "ai"

export async function POST(request: Request) {
  const apiKey = request.headers.get("x-openrouter-key")

  if (!apiKey) {
    return new Response("Missing API key", { status: 401 })
  }

  const { messages, model } = await request.json()

  const openrouter = createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
  })

  const result = streamText({
    model: openrouter(model || "openai/gpt-4o-mini"),
    messages,
  })

  return result.toTextStreamResponse()
}
