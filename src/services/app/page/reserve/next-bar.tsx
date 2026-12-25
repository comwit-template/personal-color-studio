'use client'

import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { coursesLabel, spanLabel, won } from '@/lib/studio'
import type { Tray } from '@/services/app/_components'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; tray: Tray; onNext(): void }

const NEXT: Record<Step, string> = { course: '시각 고르기', time: '예약자 적기', person: '확인하기', confirm: '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '보내는 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 코스를 고르기 전에는 띠가 없다. */
export function NextBar(props: BarProps) {
  const { work, day, time } = props.draft
  if (!work) return null
  const when = day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '날짜를 골라 주세요'
  const [first, second] =
    props.step === 'course'
      ? [coursesLabel(work.courses), `${spanLabel(work.minutes)}, ${won(work.price)}`]
      : [when, day && !time ? '시각을 골라 주세요' : [coursesLabel(work.courses), time?.consultant.name].filter(Boolean).join(', ')]
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-popover px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug tabular-nums">
        <span className="block truncate text-label font-medium">{first}</span>
        <span className="block truncate text-label text-muted-foreground">{second}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
