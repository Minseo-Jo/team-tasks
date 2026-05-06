'use client'

import { useState, useEffect, useCallback } from 'react'
import { Task, TaskStatus, TeamMember } from '@/lib/types'
import { loadTasks, saveTasks, loadMembers, saveMembers } from '@/lib/storage'

let tasksCache: Task[] | null = null
let membersCache: TeamMember[] | null = null
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((fn) => fn())
}

function getTasks(): Task[] {
  if (!tasksCache) tasksCache = loadTasks()
  return tasksCache
}

function getMembers(): TeamMember[] {
  if (!membersCache) membersCache = loadMembers()
  return membersCache
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setTasks(getTasks())
    setMembers(getMembers())
    setMounted(true)

    function sync() {
      setTasks([...getTasks()])
      setMembers([...getMembers()])
    }

    listeners.add(sync)
    return () => {
      listeners.delete(sync)
    }
  }, [])

  const createTask = useCallback((data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const task: Task = {
      ...data,
      id: `t${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    tasksCache = [...getTasks(), task]
    saveTasks(tasksCache)
    notify()
  }, [])

  const updateTask = useCallback((id: string, data: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    tasksCache = getTasks().map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    )
    saveTasks(tasksCache)
    notify()
  }, [])

  const deleteTask = useCallback((id: string) => {
    tasksCache = getTasks().filter((t) => t.id !== id)
    saveTasks(tasksCache)
    notify()
  }, [])

  const moveTask = useCallback((id: string, status: TaskStatus) => {
    updateTask(id, { status })
  }, [updateTask])

  const createMember = useCallback((name: string, color: string) => {
    const member: TeamMember = { id: `m${Date.now()}`, name, color }
    membersCache = [...getMembers(), member]
    saveMembers(membersCache)
    notify()
  }, [])

  const deleteMember = useCallback((id: string) => {
    membersCache = getMembers().filter((m) => m.id !== id)
    saveMembers(membersCache)
    tasksCache = getTasks().map((t) =>
      t.assigneeId === id ? { ...t, assigneeId: null } : t
    )
    saveTasks(tasksCache)
    notify()
  }, [])

  return {
    tasks,
    members,
    mounted,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    createMember,
    deleteMember,
  }
}
