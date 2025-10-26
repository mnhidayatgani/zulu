"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import type { ChatMemory, MemoryType } from "@/lib/memory/types"
import { formatDistanceToNow } from "date-fns"
import { Pencil, Star, Trash2 } from "lucide-react"

interface MemoryCardProps {
  memory: ChatMemory
  onEdit?: (memory: ChatMemory) => void
  onDelete?: (id: string) => void
}

const MEMORY_TYPE_COLORS: Record<MemoryType, string> = {
  conversation: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  fact: "bg-green-500/10 text-green-500 border-green-500/20",
  preference: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  goal: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  insight: "bg-pink-500/10 text-pink-500 border-pink-500/20",
}

const MEMORY_TYPE_LABELS: Record<MemoryType, string> = {
  conversation: "Conversation",
  fact: "Fact",
  preference: "Preference",
  goal: "Goal",
  insight: "Insight",
}

export function MemoryCard({ memory, onEdit, onDelete }: MemoryCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all hover:shadow-lg">
      {/* Importance indicator */}
      <div
        className="absolute top-0 left-0 h-full w-1"
        style={{
          background: `hsl(${memory.importance * 12}, 70%, 50%)`,
          opacity: memory.importance / 10,
        }}
      />

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={MEMORY_TYPE_COLORS[memory.memory_type]}
            >
              {MEMORY_TYPE_LABELS[memory.memory_type]}
            </Badge>
            {memory.importance >= 7 && (
              <Badge variant="outline" className="gap-1">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                {memory.importance}
              </Badge>
            )}
          </div>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {onEdit && (
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => onEdit(memory)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-red-500 hover:bg-red-500/10 hover:text-red-600"
                onClick={() => onDelete(memory.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-foreground/90 text-sm leading-relaxed">
          {memory.content}
        </p>
        {memory.metadata?.tags && memory.metadata.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {memory.metadata.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="text-muted-foreground pt-0 text-xs">
        <div className="flex w-full items-center justify-between">
          <span>
            {formatDistanceToNow(new Date(memory.created_at), {
              addSuffix: true,
            })}
          </span>
          {memory.access_count > 0 && (
            <span className="text-xs">
              Used {memory.access_count} time{memory.access_count !== 1 && "s"}
            </span>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
