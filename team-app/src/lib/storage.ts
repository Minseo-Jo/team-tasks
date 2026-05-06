import { Task, TeamMember } from './types'

const TASKS_KEY = 'team-tasks:tasks'
const MEMBERS_KEY = 'team-tasks:members'

const DEFAULT_MEMBERS: TeamMember[] = [
  { id: 'm1', name: '김철수', color: '#6366f1' },
  { id: 'm2', name: '이영희', color: '#ec4899' },
  { id: 'm3', name: '박민준', color: '#f59e0b' },
  { id: 'm4', name: '정수연', color: '#10b981' },
]

const DEFAULT_TASKS: Task[] = [
  {
    id: 't1',
    title: 'UI 디자인 시스템 구축',
    description: '공통 컴포넌트 라이브러리 및 디자인 토큰 정의',
    status: 'done',
    priority: 'high',
    assigneeId: 'm2',
    dueDate: '2026-05-01',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't2',
    title: 'API 엔드포인트 개발',
    description: '사용자 인증 및 데이터 CRUD REST API 구현',
    status: 'in-progress',
    priority: 'high',
    assigneeId: 'm1',
    dueDate: '2026-05-10',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't3',
    title: '단위 테스트 작성',
    description: '핵심 비즈니스 로직에 대한 Jest 테스트 커버리지 80% 달성',
    status: 'in-progress',
    priority: 'medium',
    assigneeId: 'm3',
    dueDate: '2026-05-15',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't4',
    title: '성능 최적화',
    description: 'Lighthouse 점수 90점 이상 달성, 번들 크기 최적화',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'm1',
    dueDate: '2026-05-20',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't5',
    title: '접근성 개선',
    description: 'WCAG 2.1 AA 기준 준수, 스크린 리더 지원',
    status: 'todo',
    priority: 'low',
    assigneeId: 'm4',
    dueDate: '2026-05-25',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 't6',
    title: '배포 파이프라인 설정',
    description: 'CI/CD 구성, Docker 컨테이너화, 스테이징/프로덕션 환경 분리',
    status: 'todo',
    priority: 'high',
    assigneeId: null,
    dueDate: '2026-05-30',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

function isClient() {
  return typeof window !== 'undefined'
}

export function loadTasks(): Task[] {
  if (!isClient()) return DEFAULT_TASKS
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    if (!raw) {
      saveTasks(DEFAULT_TASKS)
      return DEFAULT_TASKS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_TASKS
  }
}

export function saveTasks(tasks: Task[]): void {
  if (!isClient()) return
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
}

export function loadMembers(): TeamMember[] {
  if (!isClient()) return DEFAULT_MEMBERS
  try {
    const raw = localStorage.getItem(MEMBERS_KEY)
    if (!raw) {
      saveMembers(DEFAULT_MEMBERS)
      return DEFAULT_MEMBERS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_MEMBERS
  }
}

export function saveMembers(members: TeamMember[]): void {
  if (!isClient()) return
  localStorage.setItem(MEMBERS_KEY, JSON.stringify(members))
}
