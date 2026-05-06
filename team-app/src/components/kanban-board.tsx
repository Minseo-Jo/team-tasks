'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Task, TeamMember, TaskStatus, STATUS_LABELS, STATUS_ORDER } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TaskCard } from './task-card'
import { TaskDialog } from './task-dialog'

const COLUMN_STYLES: Record<TaskStatus, string> = {
  todo: 'bg-slate-50 border-slate-200',
  'in-progress': 'bg-blue-50 border-blue-200',
  done: 'bg-green-50 border-green-200',
}

const COLUMN_HEADER: Record<TaskStatus, string> = {
  todo: 'text-slate-600',
  'in-progress': 'text-blue-600',
  done: 'text-green-600',
}

const COLUMN_BADGE: Record<TaskStatus, string> = {
  todo: 'bg-slate-200 text-slate-700',
  'in-progress': 'bg-blue-200 text-blue-700',
  done: 'bg-green-200 text-green-700',
}

interface Props {
  tasks: Task[]
  members: TeamMember[]
  filterMemberId: string | null
  filterPriority: string | null
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, status: TaskStatus) => void
  onCreate: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export function KanbanBoard({ tasks, members, filterMemberId, filterPriority, onEdit, onDelete, onMove, onCreate }: Props) {
  const [addStatus, setAddStatus] = useState<TaskStatus | null>(null)

  const filtered = tasks.filter((t) => {
    if (filterMemberId && t.assigneeId !== filterMemberId) return false
    if (filterPriority && t.priority !== filterPriority) return false
    return true
  })

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
        {STATUS_ORDER.map((status) => {
          const col = filtered.filter((t) => t.status === status)
          return (
            <div
              key={status}
              className={`flex flex-col rounded-xl border ${COLUMN_STYLES[status]} min-h-[480px]`}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-inherit">
                <div className="flex items-center gap-2">
                  <h2 className={`font-semibold text-sm ${COLUMN_HEADER[status]}`}>
                    {STATUS_LABELS[status]}
                  </h2>
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${COLUMN_BADGE[status]}`}>
                    {col.length}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7"
                  onClick={() => setAddStatus(status)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <ScrollArea className="flex-1 p-3">
                <div className="space-y-2">
                  {col.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      members={members}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onMove={onMove}
                    />
                  ))}
                  {col.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground/50">
                      <p className="text-xs">일감이 없습니다</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )
        })}
      </div>

      <TaskDialog
        open={addStatus !== null}
        onClose={() => setAddStatus(null)}
        onSave={onCreate}
        members={members}
        defaultStatus={addStatus ?? 'todo'}
      />
    </>
  )
}
