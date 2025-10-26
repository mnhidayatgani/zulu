"use client"

import { MemoryManager } from "@/components/memory/memory-manager"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function MemorySettings() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Smart Context Memory</CardTitle>
          <CardDescription>
            The AI automatically remembers important context from your
            conversations. You can also manually create and manage memories.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[600px] overflow-hidden p-0">
          <MemoryManager />
        </CardContent>
      </Card>
    </div>
  )
}
