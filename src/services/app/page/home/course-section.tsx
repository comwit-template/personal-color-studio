'use client'

import Link from 'next/link'
import { mainCourses, spanLabel, won, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { focusRing } from '@/lib/interaction'
import { bigTitle, container, Photo, textLink } from '@/services/app/_components'

/** 받아 가는 책자와 코스의 값. 줄을 누르면 그 코스로 예약을 연다. */
export function CourseSection({ studio }: { studio: Studio }) {
  return (
    <section className={cn(container, 'grid gap-10 pt-24 md:grid-cols-[1fr_1.35fr] md:gap-20 md:pt-44')}>
      <Photo image={studio.result.image} alt="잘 맞은 천을 붙인 색 책자" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5] w-full max-md:order-last" />
      <div className="md:self-end">
        <h2 className={bigTitle}>코스와 가격</h2>
        <ul className="mt-8 border-t border-foreground md:mt-14">
          {mainCourses(studio).map(({ id, name, line, minutes, price }) => (
            <li key={id} className="border-b border-border">
              <Link href={`/reserve?courses=${id}`} className={cn('group flex items-start justify-between gap-6 py-5 md:py-6', focusRing)}>
                <span className="min-w-0">
                  <span className="block text-title-md font-normal tracking-[-0.03em] underline-offset-8 group-hover:underline md:text-title-lg">{name}</span>
                  <span className="mt-1 block text-body text-pretty text-muted-foreground">{line}</span>
                </span>
                <span className="shrink-0 text-right tabular-nums"><span className="block text-body font-medium md:text-title-md">{won(price)}</span><span className="mt-1 block text-label text-muted-foreground">{spanLabel(minutes)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-xl text-label text-pretty text-muted-foreground">{studio.notes.advice}</p>
        <Link href="/courses" className={cn(textLink, 'mt-2')}>더할 수 있는 것과 받아 가는 것</Link>
      </div>
    </section>
  )
}
