'use client'

import { CheckIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { KINDS, spanLabel, toggleCourse, won, type Kind, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'

/** 가격표. 줄을 누르면 고른다. 혼자와 둘이 가운데 하나, 더하기는 여러 개. */
export function CoursePicker({ studio, value, only, onChange }: { studio: Studio; value: string[]; only?: string[]; onChange(value: string[]): void }) {
  const courses = studio.courses.filter(({ id }) => !only || only.includes(id))
  return (
    <div>
      {(Object.keys(KINDS) as Kind[]).map((kind) => {
        const rows = courses.filter((course) => course.kind === kind)
        return rows.length ? (
          <section key={kind} className="grid border-t border-foreground pb-10 md:grid-cols-[8rem_1fr] md:pb-14">
            <h2 className="pt-5 text-body font-normal text-muted-foreground max-md:pb-1">{KINDS[kind]}</h2>
            <ul>
              {rows.map((course) => {
                const on = value.includes(course.id)
                return (
                  <li key={course.id} className="border-b border-border last:border-0">
                    <Button type="button" variant="plain" size="none" aria-pressed={on} onClick={() => onChange(toggleCourse(studio, value, course.id))} className="group flex min-h-22 w-full items-start gap-4 py-5 text-left whitespace-normal active:scale-100">
                      <span aria-hidden="true" className={cn('mt-0.5 grid size-6 shrink-0 place-items-center border transition-colors', on ? 'border-foreground bg-foreground text-background' : 'border-border-strong group-hover:border-foreground')}>{on ? <CheckIcon className="size-4" /> : null}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-title-md font-normal tracking-[-0.03em] md:text-title-lg">{course.name}</span>
                        {course.line ? <span className="mt-1 block text-body font-normal text-pretty text-muted-foreground">{course.line}</span> : null}
                      </span>
                      <span className="shrink-0 text-right tabular-nums">
                        <span className="block text-body font-medium md:text-title-md">{won(course.price)}</span>
                        <span className="mt-1 block text-label font-normal text-muted-foreground">{spanLabel(course.minutes)}</span>
                      </span>
                    </Button>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null
      })}
      {studio.priceNote ? <p className="max-w-xl text-label text-pretty text-muted-foreground">{studio.priceNote}</p> : null}
    </div>
  )
}
