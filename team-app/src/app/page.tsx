'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database.types'
import type { User } from '@supabase/supabase-js'

type Task = Tables<'tasks'>

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    loadTasks()
  }, [])

  async function loadTasks() {
    const res = await fetch('/api/tasks')
    if (res.ok) setTasks(await res.json())
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim() }),
    })
    if (res.ok) {
      setTitle('')
      toast.success('일감 추가됨')
      await loadTasks()
    } else {
      const err = await res.json().catch(() => ({ error: `서버 오류 (HTTP ${res.status})` }))
      toast.error(err.error)
    }
    setLoading(false)
  }

  async function handleToggle(task: Task) {
    const next = task.status === 'todo' ? 'done' : 'todo'
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    })
    if (res.ok) {
      await loadTasks()
    } else {
      const err = await res.json().catch(() => ({ error: `서버 오류 (HTTP ${res.status})` }))
      toast.error(err.error)
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('일감 삭제됨')
      await loadTasks()
    } else {
      toast.error('삭제 실패')
    }
  }

  return (
    <main className="max-w-xl mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">팀 일감</h1>
        {user && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              로그아웃
            </Button>
          </div>
        )}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <Input
          placeholder="새 일감 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !title.trim()}>
          추가
        </Button>
      </form>

      <ul className="space-y-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 rounded-lg border px-4 py-3"
          >
            <button
              onClick={() => handleToggle(task)}
              className={`size-5 shrink-0 rounded-full border-2 transition-colors ${
                task.status === 'done'
                  ? 'border-primary bg-primary'
                  : 'border-muted-foreground'
              }`}
              aria-label={task.status === 'done' ? '완료 취소' : '완료로 표시'}
            />
            <span
              className={`flex-1 text-sm ${
                task.status === 'done' ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {task.title}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => handleDelete(task.id)}
            >
              삭제
            </Button>
          </li>
        ))}
        {tasks.length === 0 && (
          <li className="py-12 text-center text-sm text-muted-foreground">
            일감이 없습니다
          </li>
        )}
      </ul>
    </main>
  )
}
