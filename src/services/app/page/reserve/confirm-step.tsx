'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { coursesLabel, duration, won, type Color, type Consultant, type Question, type Work } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, Swatches } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, colors, person, questions }: { visit: { work: Work; consultant: Consultant; day: Day; start: number }; colors: Color[]; person: Person; questions: Question[] }) {
  const { work, consultant, day, start } = visit
  const rows = [
    ['코스', coursesLabel(work.courses)],
    ['소요 시간', duration(work.minutes)],
    ['진단사', `${consultant.name} ${consultant.role}`],
    ['예약 일시', `${dayLabel(day)} ${clockLabel(start)}`],
    ['총 금액', won(work.price)],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청 사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>{sampleSite ? '예약 체험 내용 확인' : '예약 신청 내용 확인'}</h1>
      {sampleSite ? (
        <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">입력한 내용은 이 브라우저에만 저장합니다. 스튜디오에 전송하지 않으며 실제 예약 접수나 결제는 없습니다.</p>
      ) : (
        <p className="mt-7 max-w-xl text-body text-pretty text-soft-foreground">스튜디오에서 신청 내용을 확인한 뒤 전화나 문자로 예약 확정 여부를 안내합니다. 결제는 진단 후 현장에서 진행합니다.</p>
      )}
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
          <h2 className="text-label text-muted-foreground">진단 때 비교할 색</h2>
          <Swatches colors={colors} className="mt-3" />
        </section>
      ) : null}
    </>
  )
}
