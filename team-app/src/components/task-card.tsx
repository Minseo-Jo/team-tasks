'use client'

import { format, isPast, isToday } from 'date-fns'
import { ko } from 'date-fns/locale'
import { CalendarDays, Pencil, Trash2, ChevronRight, ChevronLeft } from 'lucide-react'
import { Task, TeamMember, STATUS_ORDER, STATUS_LABELS } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PriorityBadge } from './priority-badge'
import { MemberAvatar } from './member-avatar'

interface Props {
  task: Task
  members: TeamMember[]
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, status: Task['status']) => void
}

export function TaskCard({ task, members, onEdit, onDelete, onMove }: Props) {
  const assignee = members.find((m) => m.id === task.assigneeId)
  const currentIdx = STATUS_ORDER.indexOf(task.status)

  const dueDateEl = task.dueDate ? (() => {
    const d = new Date(task.dueDate)
    const overdue = isPast(d) && !isToday(d) && task.status !== 'done'
    const today = isToday(d)
    return (
      <span className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-500 font-medium' : today ? 'text-orange-500' : 'text-muted-foreground'}`}>
        <CalendarDays className="w-3 h-3" />
        {format(d, 'M.d (EEE)', { locale: ko })}
        {overdue && ' 지남'}
      </span>
    )
  })() : null

  return (
    <Card className="group shadow-sm hover:shadow-md transition-shadow border border-border/60">
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium leading-snug line-clamp-2 flex-1">{task.title}</p>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 -mt-0.5 inline-flex items-center justify-center rounded-md hover:bg-accent"
            >
              <span className="sr-only">메뉴</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                <circle cx="8" cy="3" r="1.2" />
                <circle cx="8" cy="8" r="1.2" />
                <circle cx="8" cy="13" r="1.2" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Pencil className="w-3.5 h-3.5 mr-2" /> 수정
              </DropdownMenuItem>
              {currentIdx > 0 && (
                <DropdownMenuItem onClick={() => onMove(task.id, STATUS_ORDER[currentIdx - 1])}>
                  <ChevronLeft className="w-3.5 h-3.5 mr-2" />
                  {STATUS_LABELS[STATUS_ORDER[currentIdx - 1]]}으로
                </DropdownMenuItem>
              )}
              {currentIdx < STATUS_ORDER.length - 1 && (
                <DropdownMenuItem onClick={() => onMove(task.id, STATUS_ORDER[currentIdx + 1])}>
                  <ChevronRight className="w-3.5 h-3.5 mr-2" />
                  {STATUS_LABELS[STATUS_ORDER[currentIdx + 1]]}으로
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => onDelete(task.id)}
              >
                <Trash2 className="w-3.5 h-3.5 mr-2" /> 삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <PriorityBadge priority={task.priority} />
          <div className="flex items-center gap-2">
            {dueDateEl}
            {assignee && <MemberAvatar member={assignee} />}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
