import { addDays, daysFrom, joinSlots, kstNow, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { bookingName, canDo, mainCourses, weekRates, workOf, type BookingStatus } from '../../../src/lib/studio'
import { sampleData, sampleVisits } from '../../../src/lib/sample-studio'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminStudioAPI } from '../../../src/services/admin/api/studio'
import type { AdminConsultant } from '../../../src/services/admin/api/consultant'

type StudioContent = Awaited<ReturnType<AdminStudioAPI['find']>>
type Block = { id: string; consultantId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['회색 옷이 많아요.', '', '', '안경을 가져갈게요.', '', '']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const consultants: AdminConsultant[] = sampleData.consultants.map(({ slug, ...consultant }) => ({ ...structuredClone(consultant), id: slug }))
  const { studio: info } = sampleData
  const works = mainCourses(info).map(({ id }) => workOf(info, [id])!)
  const bookings: AdminBooking[] = []
  consultants.forEach((consultant, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(info.hours, index, day, workSpans(info.hours, weekRates(consultant.week), day))) {
        const count = bookings.length
        // 견본에서 잡아 둔 길이 안에 끝나는 코스를 붙인다.
        const fits = works.filter((work) => canDo(consultant, work) && work.minutes <= minutes)
        const work = fits.at(count % Math.max(1, fits.length)) ?? works.find((item) => canDo(consultant, item) && item.minutes <= 60)!
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `A${String(count % 90 + 10)}K-DAY${2 + (count % 8)}`, consultantId: consultant.id, consultantName: consultant.name, courses: work.courses.map((course) => course.name), colors: Array.from({ length: count % 4 }, (_, at) => info.colors[(count * 5 + at * 3) % info.colors.length]).map(({ name, hex }) => ({ name, hex })),
          day, start, minutes: work.minutes, price: work.price, name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '진단을 받아 보신 적이 있으세요?', value: count % 3 ? '받아 봤어요' : '처음이에요' }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const studio: StudioContent = structuredClone({ studio: sampleData.studio, questions: sampleData.questions })
  return { now, consultants, blocks: [] as Block[], bookings, studio }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(consultant: AdminConsultant, day: Day): AdminSheet {
  const { hours, booking } = data.studio.studio
  const visits = data.bookings
    .filter((item) => item.consultantId === consultant.id && item.day === day && item.status !== 'cancelled')
    .map((item) => ({ id: item.id, from: item.start, to: item.start + item.minutes + booking.buffer, name: item.name, status: item.status, work: bookingName(item) }))
  const blocks = data.blocks.filter((item) => item.consultantId === consultant.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(consultant.week), day), busy: joinSlots(slots), visits, blocks }
}
