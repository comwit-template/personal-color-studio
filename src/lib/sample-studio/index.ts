import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, canDo, colorsOf, readAnswers, readCode, weekRates, workOf, type Booking, type Consultant, type VisitCalendar,
} from '@/lib/studio'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { StudioAPI } from '@/services/app/api/studio'
import { studio, consultants as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const consultants: Consultant[] = items.filter(({ active }) => active).map(({ active: _active, ...consultant }) => ({ ...consultant, id: consultant.slug }))

/** 테스트, 스토리, `pnpm seed:studio` 이 함께 쓰는 견본 내용 */
export const sampleData = { studio, consultants: items, questions }

export const sampleStudioApi: StudioAPI = {
  find: async () => structuredClone({ studio, consultants, questions }),
}

/** 예약이 차지하는 시간. 진단 뒤에 정리하는 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes + studio.booking.buffer)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, studio.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (consultant: Consultant, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(studio.hours, rates, day)
      const slots = [...sampleVisits(studio.hours, index, day, windows), ...mine.filter((booking) => booking.consultantId === consultant.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, consultants: Object.fromEntries(consultants.map((consultant, index) => [consultant.id, sheets(consultant, index, weekRates(consultant.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { consultantId, courseIds, colorIds, day, start, minutes, price, answers, agreed: _agreed, ...person } = parsed.data
    const consultant = consultants.find(({ id }) => id === consultantId)
    const work = workOf(studio, courseIds)
    if (!consultant || !work || !canDo(consultant, work)) throw new Error('현재 신청을 받지 않는 코스입니다. 다시 선택해 주세요.')
    if (work.minutes !== minutes || work.price !== price) throw new Error('소요 시간이나 금액이 변경되었습니다. 코스와 시간을 다시 확인해 주세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.consultants[consultantId].find((sheet) => sheet.day === day), start, minutes, studio.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, id: code, code, consultantId, consultantName: consultant.name, day, start, minutes, price,
      courses: work.courses.map(({ name }) => name), colors: colorsOf(studio, colorIds).map(({ name, hex }) => ({ name, hex })),
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
