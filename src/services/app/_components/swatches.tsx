import { cn } from '@/lib/utils'

/** 담은 색을 걸어 둔 천처럼 나란히 보여 준다. */
export function Swatches({ colors, className }: { colors: { name: string; hex: string }[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-3 gap-y-4', className)}>
      {colors.map(({ name, hex }) => (
        <li key={name} className="w-13">
          <span aria-hidden="true" style={{ backgroundColor: hex }} className="block h-17 w-full" />
          <span className="mt-1.5 block text-caption whitespace-nowrap">{name}</span>
        </li>
      ))}
    </ul>
  )
}
