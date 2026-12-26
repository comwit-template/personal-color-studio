'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { coursesLabel, duration, won } from '@/lib/studio'
import { Swatches } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 코스, 담은 색, 진단사, 시각을 차례로 채운다. */
export function Summary(props: BarProps) {
  const { work, consultant, day, time } = props.draft
  const { tray } = props
  if (!work) return null
  const who = time?.consultant ?? consultant
  return (
    <aside aria-label="고른 예약" className="hidden self-start border-t border-foreground pt-5 lg:sticky lg:top-24 lg:block">
      <p className="text-title-lg font-light tracking-[-0.03em] text-balance">{coursesLabel(work.courses)}</p>
      {tray.colors.length ? <Swatches colors={tray.colors} className="mt-5" /> : null}
      <dl className="mt-5 text-body">
        {[
          ['소요 시간', duration(work.minutes)],
          ['진단사', who ? who.name : '진단사 미지정'],
          ['예약 일시', day ? `${dayLabel(day)}${time ? ` ${clockLabel(time.start)}` : ''}` : '–'],
          ['총 금액', won(work.price)],
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-t border-border py-3"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="text-right tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
