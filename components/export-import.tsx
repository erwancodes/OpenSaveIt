"use client"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Download, Upload, FileUp, AlertTriangle } from "lucide-react"
import { useStore } from "@/lib/store"
import { useShallow } from "zustand/shallow"
import { toast } from "sonner"

export function ExportImport() {
  const { exportToJSON, importFromJSON, importFromChrome, items } = useStore(
    useShallow((s) => ({
      exportToJSON: s.exportToJSON,
      importFromJSON: s.importFromJSON,
      importFromChrome: s.importFromChrome,
      items: s.items,
    }))
  )

  const jsonInputRef = useRef<HTMLInputElement>(null)
  const chromeInputRef = useRef<HTMLInputElement>(null)
  const [confirmImport, setConfirmImport] = useState<{
    file: File
    type: "json" | "chrome"
  } | null>(null)

  const handleExport = () => {
    exportToJSON()
    toast.success("Bookmarks exported successfully")
  }

  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "json" | "chrome"
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    setConfirmImport({ file, type })
    e.target.value = ""
  }

  const handleConfirmImport = async () => {
    if (!confirmImport) return
    try {
      if (confirmImport.type === "json") {
        await importFromJSON(confirmImport.file)
      } else {
        await importFromChrome(confirmImport.file)
      }
      toast.success("Import successful!")
    } catch (err) {
      toast.error(
        `Import failed: ${err instanceof Error ? err.message : "Invalid file"}`,
        { duration: Infinity }
      )
    } finally {
      setConfirmImport(null)
    }
  }

  return (
    <>
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium">Export</h3>
          <p className="mb-2 text-xs text-muted-foreground">
            Download all your bookmarks as a JSON file ({items.length}{" "}
            items)
          </p>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export JSON
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-medium">Import JSON</h3>
          <p className="mb-2 text-xs text-muted-foreground">
            Import from a previous OpenSaveIt export
          </p>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => handleFileSelect(e, "json")}
          />
          <Button
            variant="outline"
            onClick={() => jsonInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Import JSON
          </Button>
        </div>

        <div>
          <h3 className="text-sm font-medium">Import from Chrome/Firefox</h3>
          <p className="mb-2 text-xs text-muted-foreground">
            Import your browser bookmarks HTML file
          </p>
          <input
            ref={chromeInputRef}
            type="file"
            accept=".html,.htm"
            className="hidden"
            onChange={(e) => handleFileSelect(e, "chrome")}
          />
          <Button
            variant="outline"
            onClick={() => chromeInputRef.current?.click()}
          >
            <FileUp className="mr-2 h-4 w-4" />
            Import HTML
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={!!confirmImport}
        onOpenChange={() => setConfirmImport(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Confirm Import
            </DialogTitle>
            <DialogDescription>
              This will merge imported bookmarks with your existing ones.
              Duplicates (same URL) will be skipped.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmImport(null)}
            >
              Cancel
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handleConfirmImport}
            >
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
