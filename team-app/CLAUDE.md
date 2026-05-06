# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

---

## 명령어

```bash
# 개발 서버 (team-app/ 디렉토리에서 실행)
npm run dev

# 타입 체크 + 빌드
npm run build

# 린트
npm run lint
```

> 테스트 러너는 아직 없음. 빌드 성공 + 브라우저 확인이 검증 기준.

---

## 코드 아키텍처

### 데이터 흐름

현재는 **localStorage** 기반 (Supabase 마이그레이션 예정).

```
src/lib/storage.ts   ← localStorage read/write, 초기 시드 데이터 포함
       ↓
src/hooks/use-tasks.ts  ← 모듈 수준 싱글턴 캐시 + Set<listener> 패턴
       ↓
src/app/page.tsx     ← 유일한 상태 소유자, props로 하위 컴포넌트에 전달
```

`use-tasks.ts`는 React Context나 Zustand 없이 **모듈 수준 변수**(`tasksCache`, `membersCache`, `listeners`)로 탭 간 동기화를 구현한다. 상태 변경 시 `notify()` → 모든 구독 컴포넌트 리렌더.

`mounted` 플래그: localStorage는 클라이언트 전용이므로 SSR hydration mismatch 방지용.

### 컴포넌트 구조

- `src/components/ui/` — shadcn/ui 원본. **직접 수정 금지**, 추가는 `npx shadcn add <name>`.
- `src/components/` — 도메인 컴포넌트 (`kanban-board`, `task-card`, `task-dialog` 등).
- `src/lib/types.ts` — 모든 타입 정의의 단일 출처. 타입 변경 시 이 파일만 수정.

### 현재 타입 vs DB 계획 차이

| 항목 | 현재 코드 (`types.ts`) | DB 계획 (`docs/db.md`) |
|------|----------------------|----------------------|
| `status` 값 | `todo \| in-progress \| done` | `todo \| done` |
| `priority` | `low \| medium \| high` (프론트 전용) | 없음 |
| `TeamMember` | 프론트 전용 객체 | `auth.users`로 대체 예정 |

---

## 기술 스택과 아키텍처

> 상세는 docs/architecture.md 참조

- **프레임워크**: Next.js **16.2.4** (App Router) — 프론트와 API Routes를 단일 앱으로 처리
- **호스팅**: Vercel 배포, 별도 서버 불필요
- **DB / Auth**: Supabase (Postgres + Auth) — **마이그레이션 예정**, 현재는 localStorage
- **소셜 로그인**: Google OAuth → Supabase Auth가 세션 관리 (미구현)
- **UI**: Tailwind CSS v4 + shadcn/ui (`@base-ui/react` 기반)
- **금지 사항**: 메시지 큐·캐시·WebSocket·마이크로서비스·Read Replica 추가 금지

### DB 규칙

> 상세는 docs/db.md 참조

- 테이블은 `tasks` 하나만; 컬럼 추가 시 사전 협의
- `status`는 `text CHECK ('todo' | 'done')` — ENUM·인덱스·트리거·RLS 금지
- `assignee_id`는 nullable (미배정 허용), `created_by`는 NOT NULL

### API 규칙

> 상세는 docs/api.md 참조

- base path `/api`, 버전 prefix 금지
- `/api/auth/*` 3개는 인증 불필요, `/api/tasks/*` 4개는 세션 필수
- PATCH `/api/tasks/[id]` 한 엔드포인트로 제목·담당자·상태 수정 모두 처리

### MVP 범위

> 상세는 docs/requirements.md 참조

- 기능 5개 이하: CRUD · 상태 이동 · 담당자 배정 · 우선순위 설정 · 필터
- 담당자 필터 적용 시 미배정 카드는 숨김
- 상태 이동은 로그인한 모든 사용자가 가능 (권한 분리 없음)
- Phase 2 기능(댓글·알림·권한 분리 등) 제안 금지

---

## 도메인 용어

| 용어 | 정의 |
|------|------|
| **일감** | 팀이 처리해야 할 작업 단위. DB의 `tasks` 테이블 행 하나 |
| **담당자** | 일감을 실행할 팀원. `assignee_id` (nullable, 미배정 가능) |
| **상태** | 일감의 진행 단계. 현재 코드: `todo·in-progress·done` / DB 목표: `todo·done` |
| **생성자** | 일감을 만든 사람. `created_by` (로그인 사용자 자동 설정, 미구현) |
