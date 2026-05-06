import { Badge } from '@/components/ui/badge'
import { TaskPriority, PRIORITY_LABELS } from '@/lib/types'

const styles: Record<TaskPriority, string> = {
  high: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-100',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
  low: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-100',
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant="outline" className={styles[priority]}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}
