import { TeamMember } from '@/lib/types'

interface Props {
  member: TeamMember | undefined
  size?: 'sm' | 'md'
}

export function MemberAvatar({ member, size = 'sm' }: Props) {
  if (!member) return null
  const dim = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}
      style={{ backgroundColor: member.color }}
      title={member.name}
    >
      {member.name.slice(0, 1)}
    </div>
  )
}
