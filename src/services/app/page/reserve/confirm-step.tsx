'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { coursesLabel, spanLabel, won, type Color, type Consultant, type Question, type Work } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, Swatches } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, colors, person, questions }: { visit: { work: Work; consultant: Consultant; day: Day; start: number }; colors: Color[]; person: Person; questions: Question[] }) {
  const { work, consultant, day, start } = visit
  const rows = [
    ['코스', coursesLabel(work.courses)],
    ['걸리는 시간', spanLabel(work.minutes)],
    ['진단사', `${consultant.name} ${consultant.role}`],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['가격', won(work.price)],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {colors.length ? (
        <section className="mt-7">
          <h2 className="text-label text-muted-foreground">먼저 꺼내 놓을 색</h2>
          <Swatches colors={colors} className="mt-3" />
        </section>
      ) : null}
      <p className="mt-7 max-w-xl text-body text-pretty text-soft-foreground">스튜디오에서 확인하고 전화나 문자로 확정을 알려 드려요. 돈은 진단이 끝난 뒤 스튜디오에서 내요.</p>
      {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 스튜디오에 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
