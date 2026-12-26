'use client'

import Link from 'next/link'
import { clock, clockLabel } from '@/lib/booking'
import { focusRing } from '@/lib/interaction'
import { firstOpening, type Consultant, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { bigTitle, container, dayWord, HoursTable, Photo, textLink, useVisits } from '@/services/app/_components'

export function VisitSection({ studio, consultants }: { studio: Studio; consultants: Consultant[] }) {
  const { calendar } = useVisits()
  // 코스를 고르기 전이라 가장 짧은 코스를 기준으로 적는다.
  const first = calendar ? firstOpening(studio, consultants, calendar, null) : null
  return (
    <section className={cn(container, 'grid gap-10 pt-24 pb-24 md:grid-cols-[1fr_1.35fr] md:gap-20 md:pt-44 md:pb-40')}>
      <div className="md:self-end">
        <h2 className={bigTitle}>오시는 길</h2>
        <p className="mt-5 text-body md:mt-8">{studio.location.address}</p>
        <HoursTable hours={studio.hours} className="mt-6" />
        {first && calendar ? (
          <Link href={`/reserve?consultant=${first.consultant.slug}&day=${first.day}&at=${clock(first.start)}`} className={cn('mt-7 block text-body tabular-nums underline-offset-[7px] hover:underline', focusRing)}>
            <span className="block text-label text-muted-foreground">가장 빠른 예약 시간</span>
            {dayWord(first.day, calendar.now.day)} {clockLabel(first.start)}, {first.consultant.name}
          </Link>
        ) : null}
        <Link href="/location" className={cn(textLink, 'mt-3')}>교통편과 주차 안내</Link>
      </div>
      <Photo image={studio.location.image} alt={`${studio.koreanName} 입구`} sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[3/2] w-full max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:max-w-none" />
    </section>
  )
}
