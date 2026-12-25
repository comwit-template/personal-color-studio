'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day } from '@/lib/booking'
import { consultantsFor, visitDays, visitTimes, workOf, type StudioView, type VisitCalendar } from '@/lib/studio'

export const STEPS = ['course', 'time', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { course: '코스', time: '시각', person: '예약자', confirm: '확인' }

type Change = {
  courses?: string[]
  consultant?: string | null
  day?: Day | null
  at?: number | null
  step?: Step
}

/**
 * 고르는 중인 예약을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ studio, consultants }: StudioView, calendar: VisitCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const courseIds = (params.get('courses') ?? '').split(',').filter((id) => studio.courses.some((course) => course.id === id))
  const work = workOf(studio, courseIds)
  const able = consultantsFor(consultants, { work, consultant: null })
  /** 첫 화면의 시각에서 온 분. 고른 일을 맡지 않으면 아래의 consultant 에서는 빠진다. */
  const asked = consultants.find(({ slug }) => slug === params.get('consultant')) ?? null
  /** 고른 진단사. null 이면 누구든 괜찮다. */
  const consultant = able.find(({ id }) => id === asked?.id) ?? null
  const pick = { work, consultant }
  const days = calendar ? visitDays(studio, consultants, calendar, pick) : null
  const wantedDay = params.get('day')
  const askedDay = wantedDay && isDay(wantedDay) ? (days?.find((item) => item.day === wantedDay) ?? null) : null
  const day = askedDay?.state === 'open' ? askedDay.day : null
  const times = calendar && day ? visitTimes(studio, consultants, calendar, pick, day) : []
  const at = params.get('at')
  const time = (work && at && /^\d{2}:\d{2}$/.test(at) && times.find(({ start }) => start === minuteOf(at))) || null

  const wanted = Math.max(0, STEPS.indexOf((params.get('step') ?? 'course') as Step))
  const reachable = !work || !able.length ? 0 : !time ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(wanted, reachable)]

  function go({ at: start, courses, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    const entries = Object.entries({
      ...change,
      ...(courses === undefined ? {} : { courses: courses.length ? courses.join(',') : null }),
      ...(start === undefined ? {} : { at: start === null ? null : clock(start) }),
    })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${next}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { work, courseIds, able, asked, consultant, days, askedDay, day, times, time, step, go }
}
export type Draft = ReturnType<typeof useDraft>
