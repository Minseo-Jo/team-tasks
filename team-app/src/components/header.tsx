'use client'

import { LayoutGrid, Users, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'
import { TeamMember, PRIORITY_LABELS, TaskPriority } from '@/lib/types'
import { MemberAvatar } from './member-avatar'

interface Props {
  members: TeamMember[]
  filterMemberId: string | null
  filterPriority: string | null
  onFilterMember: (id: string | null) => void
  onFilterPriority: (p: string | null) => void
  onAddTask: () => void
  onManageMembers: () => void
  totalCount: number
  doneCount: number
}

export function Header({
  members,
  filterMemberId,
  filterPriority,
  onFilterMember,
  onFilterPriority,
  onAddTask,
  onManageMembers,
  totalCount,
  doneCount,
}: Props) {
  return (
    <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-1">
            <LayoutGrid className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold tracking-tight">팀 일감 관리</h1>
            <span className="text-xs text-muted-foreground ml-2">
              {doneCount}/{totalCount} 완료
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* 담당자 필터 */}
            <Select
              value={filterMemberId ?? 'all'}
              onValueChange={(v) => onFilterMember(v === 'all' ? null : v)}
            >
              <SelectTrigger className="h-8 w-[110px] text-xs">
                {filterMemberId
                  ? (members.find((m) => m.id === filterMemberId)?.name ?? '전체 팀원')
                  : '전체 팀원'}
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 팀원</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <div className="flex items-center gap-1.5">
                      <MemberAvatar member={m} />
                      <span>{m.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 우선순위 필터 */}
            <Select
              value={filterPriority ?? 'all'}
              onValueChange={(v) => onFilterPriority(v === 'all' ? null : v)}
            >
              <SelectTrigger className="h-8 w-[100px] text-xs">
                {filterPriority ? PRIORITY_LABELS[filterPriority as TaskPriority] : '우선순위'}
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {(['high', 'medium', 'low'] as TaskPriority[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm" className="h-8 gap-1.5" onClick={onManageMembers}>
              <Users className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">팀원</span>
            </Button>

            <Button size="sm" className="h-8 gap-1.5" onClick={onAddTask}>
              <Plus className="w-4 h-4" />
              <span>일감 추가</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
