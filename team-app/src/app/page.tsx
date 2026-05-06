'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useTasks } from '@/hooks/use-tasks'
import { Task, TaskStatus } from '@/lib/types'
import { Header } from '@/components/header'
import { KanbanBoard } from '@/components/kanban-board'
import { TaskDialog } from '@/components/task-dialog'
import { MembersDialog } from '@/components/members-dialog'

export default function Home() {
  const { tasks, members, mounted, createTask, updateTask, deleteTask, moveTask, createMember, deleteMember } = useTasks()
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [showMembers, setShowMembers] = useState(false)
  const [filterMemberId, setFilterMemberId] = useState<string | null>(null)
  const [filterPriority, setFilterPriority] = useState<string | null>(null)

  function handleSaveTask(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
    if (editTask) {
      updateTask(editTask.id, data)
      toast.success('일감이 수정되었습니다')
    } else {
      createTask(data)
      toast.success('일감이 추가되었습니다')
    }
    setEditTask(null)
  }

  function handleDelete(id: string) {
    deleteTask(id)
    toast.success('일감이 삭제되었습니다')
  }

  function handleMove(id: string, status: TaskStatus) {
    moveTask(id, status)
  }

  const doneCount = tasks.filter((t) => t.status === 'done').length

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header
        members={members}
        filterMemberId={filterMemberId}
        filterPriority={filterPriority}
        onFilterMember={setFilterMemberId}
        onFilterPriority={setFilterPriority}
        onAddTask={() => setShowAdd(true)}
        onManageMembers={() => setShowMembers(true)}
        totalCount={tasks.length}
        doneCount={doneCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        <KanbanBoard
          tasks={tasks}
          members={members}
          filterMemberId={filterMemberId}
          filterPriority={filterPriority}
          onEdit={(task) => setEditTask(task)}
          onDelete={handleDelete}
          onMove={handleMove}
          onCreate={createTask}
        />
      </main>

      <TaskDialog
        open={showAdd || editTask !== null}
        onClose={() => {
          setShowAdd(false)
          setEditTask(null)
        }}
        onSave={handleSaveTask}
        task={editTask}
        members={members}
      />

      <MembersDialog
        open={showMembers}
        onClose={() => setShowMembers(false)}
        members={members}
        onCreate={(name, color) => {
          createMember(name, color)
          toast.success(`${name}님이 추가되었습니다`)
        }}
        onDelete={(id) => {
          const m = members.find((x) => x.id === id)
          deleteMember(id)
          toast.success(`${m?.name ?? '팀원'}이 삭제되었습니다`)
        }}
      />
    </div>
  )
}
