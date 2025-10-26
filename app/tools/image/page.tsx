import { ImageEditor } from "@/components/image-tools/image-editor"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function ImageToolsPage() {
  return (
    <div className="container mx-auto max-w-7xl p-6">
      <div className="mb-6 space-y-2">
        <h1 className="text-3xl font-bold">Advanced Image Tools</h1>
        <p className="text-muted-foreground">
          Professional image editing with presets and manual adjustments
        </p>
      </div>

      <ImageEditor />
    </div>
  )
}
