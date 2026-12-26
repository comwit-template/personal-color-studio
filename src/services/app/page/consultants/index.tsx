'use client'

import Link from 'next/link'
import { clockLabel, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { firstOpening, type Consultant, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, dayWord, pageTitle, Photo, useVisits } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function Consultants() {
  const view = useStudio((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  return (
    <div className={cn(container, 'pt-6 pb-24 md:pt-14 md:pb-40')}>
      <h1 className={pageTitle}>진단사</h1>
      <ul className="mt-9 grid gap-x-10 gap-y-12 md:mt-16 md:grid-cols-2 lg:gap-x-20">
        {view.consultants.map((consultant, index) => <Person key={consultant.id} studio={view.studio} consultant={consultant} eager={index < 2} />)}
      </ul>
    </div>
  )
}

function Person({ studio, consultant, eager }: { studio: Studio; consultant: Consultant; eager: boolean }) {
  const { calendar } = useVisits()
  const first = calendar ? firstOpening(studio, [consultant], calendar, null) : null
  const days = [1, 2, 3, 4, 5, 6, 0].filter((day) => consultant.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')
  const rows = [
    ['근무 요일', days],
    ['담당 코스', studio.courses.filter(({ id, kind }) => kind !== 'add' && consultant.courseIds.includes(id)).map(({ name }) => name).join(', ')],
    ...consultant.certificates.map(({ name, issuer }, index) => [index ? '' : '자격', `${name}, ${issuer}`]),
  ]
  return (
    <li className="flex flex-col">
      <div className="flex items-center gap-4 lg:gap-7">
        <Photo image={consultant.image} alt="" eager={eager} sizes="(min-width: 768px) 160px, 88px" className="aspect-[4/5] w-22 shrink-0 md:w-32 lg:w-40" />
        <h2 className="flex flex-wrap items-baseline gap-3 text-title-lg font-light tracking-[-0.03em] md:text-[2rem]">{consultant.name}<span className="text-label font-normal tracking-normal text-muted-foreground">{consultant.role}</span></h2>
      </div>
      <p className="mt-3 text-body font-medium text-pretty">{consultant.line}</p>
      {consultant.about ? <p className="mt-1.5 max-w-xl text-body text-pretty text-soft-foreground">{consultant.about}</p> : null}
      <dl className="mt-6 mb-6 border-t border-foreground">
        {rows.map(([name, value], index) => (
          <div key={`${name}${index}`} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-3 text-body"><dt className="text-muted-foreground">{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button asChild className="h-13 px-7 text-body font-medium"><Link href={`/reserve?consultant=${consultant.slug}`}>{consultant.name} 진단사 선택</Link></Button>
        {first && calendar ? <p className="text-label tabular-nums text-soft-foreground">가장 빠른 예약 {dayWord(first.day, calendar.now.day)} {clockLabel(first.start)}</p> : null}
      </div>
    </li>
  )
}
