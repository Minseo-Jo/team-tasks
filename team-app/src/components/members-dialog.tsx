'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { TeamMember } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { MemberAvatar } from './member-avatar'

const PRESET_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6',
]

interface Props {
  open: boolean
  onClose: () => void
  members: TeamMember[]
  onCreate: (name: string, color: string) => void
  onDelete: (id: string) => void
}

export function MembersDialog({ open, onClose, members, onCreate, onDelete }: Props) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(PRESET_COLORS[0])

  function handleAdd() {
    if (!name.trim()) return
    onCreate(name.trim(), color)
    setName('')
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>팀원 관리</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MemberAvatar member={m} size="md" />
                  <span className="text-sm">{m.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 text-muted-foreground hover:text-red-500"
                  onClick={() => onDelete(m.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
            {members.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">팀원이 없습니다</p>
            )}
          </div>

          <div className="border-t pt-4 space-y-3">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              팀원 추가
            </Label>
            <Input
              placeholder="이름"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            />
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-6 h-6 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-1 ring-current scale-110' : ''}`}
                  style={{ backgroundColor: c, color: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
            <Button className="w-full" size="sm" onClick={handleAdd} disabled={!name.trim()}>
              <Plus className="w-4 h-4 mr-1" /> 추가
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
