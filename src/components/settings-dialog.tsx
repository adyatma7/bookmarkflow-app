"use client"

import * as React from "react"
import { Settings } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export interface UserSettings {
  useGlmOcr: boolean;
  remoteOcrUrl: string;
  remoteInsightUrl: string;
}

const DEFAULT_SETTINGS: UserSettings = {
  useGlmOcr: false,
  remoteOcrUrl: "",
  remoteInsightUrl: "",
}

export function SettingsDialog() {
  const [open, setOpen] = React.useState(false)
  const [settings, setSettings] = React.useState<UserSettings>(DEFAULT_SETTINGS)
  const { toast } = useToast()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem("bookmarkflow-user-settings")
    if (saved) {
      try {
        setSettings(JSON.parse(saved))
      } catch (err) {
        console.error("Failed to parse settings", err)
      }
    }
  }, [])

  const handleSave = () => {
    localStorage.setItem("bookmarkflow-user-settings", JSON.stringify(settings))
    setOpen(false)
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated.",
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
          <Settings className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Application Settings</DialogTitle>
          <DialogDescription>
            Configure your AI integration and document processing preferences.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <h4 className="text-sm font-medium border-b pb-2">Remote AI Engines (Colab)</h4>
            
            <div className="space-y-2">
              <Label htmlFor="remoteInsightUrl">Text Summarization API</Label>
              <Input
                id="remoteInsightUrl"
                placeholder="https://your-ngrok-url.ngrok.io/summarize"
                value={settings.remoteInsightUrl || ""}
                onChange={(e) => setSettings({ ...settings, remoteInsightUrl: e.target.value })}
              />
              <p className="text-[11px] text-muted-foreground">
                Bypasses local phi4-mini. Expects a JSON POST with {"{rawText: string}"} returning {"{shortSummary: string, bulletPoints: string[]}"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remoteOcrUrl">Image OCR API</Label>
              <Input
                id="remoteOcrUrl"
                placeholder="https://your-ngrok-url.ngrok.io/ocr"
                value={settings.remoteOcrUrl || ""}
                onChange={(e) => setSettings({ ...settings, remoteOcrUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium border-b pb-2">Appearance</h4>
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="themeSelect" className="font-normal">Theme</Label>
              <select
                id="themeSelect"
                value={mounted ? theme : "system"}
                onChange={(e) => setTheme(e.target.value)}
                className="flex h-9 w-[120px] items-center justify-between rounded-none border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="light">Light</option>
                <option value="dark">Dark (Pure Black)</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium border-b pb-2">Local OCR Fallbacks</h4>
            <div className="flex items-center justify-between space-x-2">
              <div className="flex flex-col space-y-1">
                <Label htmlFor="useGlm" className="font-normal">Enable GLM-4V-OCR</Label>
                <p className="text-[11px] text-muted-foreground max-w-[240px]">
                  Requires <code>ollama pull GLM-OCR</code>. Highly experimental and can hallucinate on limited hardware.
                </p>
              </div>
              <Switch
                id="useGlm"
                checked={settings.useGlmOcr}
                onCheckedChange={(c) => setSettings({ ...settings, useGlmOcr: c })}
              />
            </div>

            <div className="flex items-center justify-between space-x-2 opacity-70">
              <div className="flex flex-col space-y-1">
                <Label className="font-normal">Tesseract Base OCR</Label>
                <p className="text-[11px] text-muted-foreground">
                  Always active as the final fallback.
                </p>
              </div>
              <Switch checked={true} disabled />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
