'use client'

import { XIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { inkOn, MAX_COLORS } from '@/lib/studio'
import { cn } from '@/lib/utils'
import type { Tray } from './use-tray'

/** 예약에 담은 색 다섯 칸. 누르면 뺀다. */
export function TraySlots({ tray, className }: { tray: Tray; className?: string }) {
  return (
    <div className={className}>
      <h3 className="flex items-baseline justify-between text-label"><span className="font-medium">예약에 담은 색</span><span className="text-muted-foreground tabular-nums">{tray.colors.length}/{MAX_COLORS}</span></h3>
      <ul className="mt-2.5 grid grid-cols-5 gap-1.5">
        {Array.from({ length: MAX_COLORS }, (_, index) => {
          const color = tray.colors[index]
          return (
            <li key={color?.id ?? `empty-${index}`}>
              {color ? (
                <Button type="button" variant="plain" size="none" aria-label={`${color.name} 빼기`} onClick={() => tray.toggle(color)} style={{ backgroundColor: color.hex }} className={cn('group flex h-14 w-full items-start justify-end p-1.5', inkOn(color.hex) === 'white' ? 'text-white' : 'text-foreground')}><XIcon className="size-3.5" /></Button>
              ) : (
                <span className="block h-14 border border-dashed border-border-strong" />
              )}
              <span className="mt-1 block truncate text-caption text-soft-foreground">{color?.name ?? ' '}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
