"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { ExportImport } from "@/components/export-import"
import { ThemeToggle } from "@/components/theme-toggle"
import { Settings, Key, Brain, Palette, Database } from "lucide-react"
import {
  getKey,
  setKey,
  removeKey,
  hasKey,
  getModel,
  setModel,
} from "@/lib/ai"
import { AI_MODELS } from "@/lib/schema"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("")
  const [currentModel, setCurrentModel] = useState("")
  const aiModel = useStore((s) => s.aiModel)
  const setAiModel = useStore((s) => s.setAiModel)

  useEffect(() => {
    setApiKey(getKey() || "")
    setCurrentModel(getModel())
  }, [])

  const handleSaveKey = () => {
    if (apiKey.trim()) {
      setKey(apiKey.trim())
      toast.success("API key saved", { duration: 3000 })
    } else {
      removeKey()
      toast.success("API key removed", { duration: 3000 })
    }
  }

  const handleModelChange = (modelId: string) => {
    setModel(modelId)
    setAiModel(modelId)
    setCurrentModel(modelId)
    toast.success("Model updated", { duration: 3000 })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 flex items-center gap-2">
        <Settings className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Settings</h1>
      </div>

      <div className="space-y-8">
        {/* AI Configuration */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4 text-indigo-500" />
            <h2 className="text-lg font-medium">OpenRouter API Key</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Your key is stored locally. It&apos;s sent directly to OpenRouter,
            never to our servers.
          </p>
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder="sk-or-v1-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handleSaveKey}
            >
              Save
            </Button>
          </div>
        </section>

        <Separator />

        {/* AI Model */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-indigo-500" />
            <h2 className="text-lg font-medium">AI Model</h2>
          </div>
          <div className="grid gap-2">
            {AI_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => handleModelChange(model.id)}
                className={cn(
                  "flex items-center justify-between rounded-lg border p-3 text-left transition-colors hover:bg-muted/50",
                  currentModel === model.id &&
                    "border-indigo-300 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950"
                )}
              >
                <div>
                  <p className="text-sm font-medium">{model.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {model.note}
                  </p>
                </div>
                {currentModel === model.id && (
                  <Badge className="bg-indigo-600">Active</Badge>
                )}
              </button>
            ))}
          </div>
        </section>

        <Separator />

        {/* Theme */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-indigo-500" />
            <h2 className="text-lg font-medium">Theme</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              Toggle dark/light mode
            </span>
            <ThemeToggle />
          </div>
        </section>

        <Separator />

        {/* Data */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-indigo-500" />
            <h2 className="text-lg font-medium">Data</h2>
          </div>
          <ExportImport />
        </section>
      </div>
    </div>
  )
}
