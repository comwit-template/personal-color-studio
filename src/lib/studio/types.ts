import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Studio = z.infer<typeof schema.studioSchema>
export type Scene = z.infer<typeof schema.sceneSchema>
export type Color = z.infer<typeof schema.colorSchema>
export type Face = z.infer<typeof schema.faceSchema>
export type Pair = z.infer<typeof schema.pairSchema>
export type Course = z.infer<typeof schema.courseSchema>
export type Kind = z.infer<typeof schema.kindSchema>
export type ConsultantInput = z.infer<typeof schema.consultantSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 진단사 */
export type Consultant = Omit<ConsultantInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 진단사 수가 적어 한 번에 읽는다. */
export type StudioView = { studio: Studio; consultants: Consultant[]; questions: Question[] }

/** 예약을 받는 날까지 진단사마다의 하루. 누가 예약했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; consultants: Record<string, DaySheet[]> }

export type Booking = {
  id: string
  code: string
  consultantId: string
  consultantName: string
  courses: string[]
  /** 두 색 대 보기에서 담은 색. 이름과 색은 예약한 때의 것이다. */
  colors: { name: string; hex: string }[]
  day: Day
  start: Minute
  /** 진단에 걸리는 시간. 정리 시간은 넣지 않는다. */
  minutes: number
  price: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
