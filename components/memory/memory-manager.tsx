"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useCreateMemory,
  useDeleteMemory,
  useMemories,
  useSearchMemories,
  useUpdateMemory,
} from "@/lib/memory/hooks"
import type {
  ChatMemory,
  CreateMemoryInput,
  MemoryType,
} from "@/lib/memory/types"
import { AlertCircle, Plus, Search, Sparkles } from "lucide-react"
import { useState } from "react"
import { MemoryCard } from "./memory-card"
import { MemoryDialog } from "./memory-dialog"

const MEMORY_TYPES: { value: MemoryType; label: string }[] = [
  { value: "conversation", label: "Conversations" },
  { value: "fact", label: "Facts" },
  { value: "preference", label: "Preferences" },
  { value: "goal", label: "Goals" },
  { value: "insight", label: "Insights" },
]

export function MemoryManager() {
  const [selectedType, setSelectedType] = useState<MemoryType | "all">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMemory, setEditingMemory] = useState<ChatMemory | undefined>()
  const [isSearchMode, setIsSearchMode] = useState(false)

  // Queries
  const { data: memoriesData, isLoading: isLoadingMemories } = useMemories(
    selectedType === "all" ? undefined : selectedType,
    undefined,
    50
  )

  // Mutations
  const createMemory = useCreateMemory()
  const updateMemory = useUpdateMemory()
  const deleteMemory = useDeleteMemory()
  const searchMemories = useSearchMemories()

  const handleSave = async (data: CreateMemoryInput) => {
    if (editingMemory) {
      await updateMemory.mutateAsync({ id: editingMemory.id, ...data })
    } else {
      await createMemory.mutateAsync(data)
    }
    setIsDialogOpen(false)
    setEditingMemory(undefined)
  }

  const handleEdit = (memory: ChatMemory) => {
    setEditingMemory(memory)
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this memory?")) {
      await deleteMemory.mutateAsync(id)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setIsSearchMode(true)
    await searchMemories.mutateAsync({
      query: searchQuery,
      limit: 20,
      threshold: 0.7,
    })
  }

  const handleClearSearch = () => {
    setIsSearchMode(false)
    setSearchQuery("")
  }

  const memories = isSearchMode
    ? searchMemories.data?.memories || []
    : memoriesData?.memories || []

  const totalCount = memoriesData?.memories?.length || 0
  const typeCount = memories.length

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-border/40 bg-background/95 supports-[backdrop-filter]:bg-background/60 border-b backdrop-blur">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <h2 className="text-lg font-semibold">Smart Context Memory</h2>
            <p className="text-muted-foreground text-sm">
              {totalCount} {totalCount === 1 ? "memory" : "memories"} stored
            </p>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Memory
          </Button>
        </div>

        {/* Search Bar */}
        <div className="px-4 pb-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                placeholder="Search memories semantically..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-9"
              />
            </div>
            {isSearchMode ? (
              <Button variant="outline" onClick={handleClearSearch}>
                Clear
              </Button>
            ) : (
              <Button onClick={handleSearch} disabled={!searchQuery.trim()}>
                <Sparkles className="mr-2 h-4 w-4" />
                Search
              </Button>
            )}
          </div>
          {searchMemories.isPending && (
            <p className="text-muted-foreground mt-2 text-xs">
              Searching memories...
            </p>
          )}
          {isSearchMode && searchMemories.data && (
            <p className="text-muted-foreground mt-2 text-xs">
              Found {searchMemories.data.memories.length} relevant{" "}
              {searchMemories.data.memories.length === 1
                ? "memory"
                : "memories"}
            </p>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={selectedType}
        onValueChange={(v) => setSelectedType(v as MemoryType | "all")}
        className="flex-1 overflow-hidden"
      >
        <div className="border-border/40 border-b px-4">
          <TabsList className="h-10">
            <TabsTrigger value="all" className="gap-2">
              All
              <Badge variant="secondary" className="h-5 min-w-5 px-1">
                {totalCount}
              </Badge>
            </TabsTrigger>
            {MEMORY_TYPES.map((type) => {
              const count =
                memoriesData?.memories?.filter(
                  (m) => m.memory_type === type.value
                ).length || 0
              return (
                <TabsTrigger
                  key={type.value}
                  value={type.value}
                  className="gap-2"
                >
                  {type.label}
                  <Badge variant="secondary" className="h-5 min-w-5 px-1">
                    {count}
                  </Badge>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>

        <TabsContent
          value={selectedType}
          className="mt-0 flex-1 overflow-y-auto"
        >
          <div className="p-4">
            {isLoadingMemories ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-muted-foreground text-sm">
                  Loading memories...
                </div>
              </div>
            ) : memories.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4 py-12">
                <AlertCircle className="text-muted-foreground/50 h-12 w-12" />
                <div className="text-center">
                  <p className="font-medium">No memories found</p>
                  <p className="text-muted-foreground text-sm">
                    {isSearchMode
                      ? "Try a different search query"
                      : "Create your first memory to get started"}
                  </p>
                </div>
                {!isSearchMode && (
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Memory
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {memories.map((memory) => (
                  <MemoryCard
                    key={memory.id}
                    memory={memory as ChatMemory}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog */}
      <MemoryDialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) setEditingMemory(undefined)
        }}
        memory={editingMemory}
        onSave={handleSave}
        isLoading={createMemory.isPending || updateMemory.isPending}
      />
    </div>
  )
}
