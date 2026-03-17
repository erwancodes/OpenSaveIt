"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Key, ExternalLink, Loader2, CheckCircle2, XCircle } from "lucide-react"
import { getKey, setKey, removeKey } from "@/lib/ai"

interface ApiKeyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ApiKeyDialog({ open, onOpenChange }: ApiKeyDialogProps) {
  const [keyValue, setKeyValue] = useState(getKey() || "")
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<"success" | "error" | null>(
    null
  )

  const handleTest = async () => {
    if (!keyValue.trim()) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-openrouter-key": keyValue,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Say hi in one word" }],
          model: "openai/gpt-4o-mini",
        }),
      })
      setTestResult(res.ok ? "success" : "error")
    } catch {
      setTestResult("error")
    } finally {
      setTesting(false)
    }
  }

  const handleSave = () => {
    if (keyValue.trim()) {
      setKey(keyValue.trim())
    } else {
      removeKey()
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            OpenRouter API Key
          </DialogTitle>
          <DialogDescription>
            Your key is stored locally in your browser. Never sent to our
            servers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="sk-or-v1-..."
              value={keyValue}
              onChange={(e) => {
                setKeyValue(e.target.value)
                setTestResult(null)
              }}
            />
            <p className="text-xs text-muted-foreground">
              Get your key from{" "}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
              >
                openrouter.ai/keys
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          {testResult === "success" && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              Key is valid!
            </div>
          )}
          {testResult === "error" && (
            <div className="flex items-center gap-2 text-sm text-red-600">
              <XCircle className="h-4 w-4" />
              Key is invalid or there was an error.
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleTest}
              disabled={!keyValue.trim() || testing}
            >
              {testing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Test Key
            </Button>
            <Button
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
