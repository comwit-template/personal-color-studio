import { cn } from '@/lib/utils'

/** 제목과 글이 한 줄씩 있는 안내 */
export function Guides({ rows, className }: { rows: { title: string; text: string }[]; className?: string }) {
  return (
    <dl className={cn('border-t border-foreground', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="border-b border-border py-4">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}
