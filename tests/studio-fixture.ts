import { sampleData } from '@/lib/sample-studio'
import type { Color, Kind } from '@/lib/studio'

/** 예약 규칙 테스트가 쓰는 스튜디오. 견본을 우리 스튜디오로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const course = (id: string, kind: Kind, minutes: number, price: number) => ({ id, name: id, kind, line: '', minutes, price })
const color = (id: string, name: string, hex: string): Color => ({ id, name, english: id, hex })
const consultant = (slug: string, name: string, from: number, to: number, courseIds: string[]): (typeof sampleData.consultants)[number] => ({
  slug,
  name,
  role: '진단사',
  line: name,
  about: '',
  image: sampleData.consultants[0].image,
  certificates: [],
  courseIds,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
/** 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일, 나는 오후만 본다. 긴 코스와 둘이, 옷은 가만 맡는다. */
export const studioFixture: typeof sampleData = {
  studio: {
    ...sampleData.studio,
    courses: [course('짧은 코스', 'one', 20, 10_000), course('긴 코스', 'one', 60, 50_000), course('둘이', 'pair', 60, 90_000), course('옷', 'add', 20, 30_000), course('화장품', 'add', 10, 5_000)],
    colors: [color('red', '빨강', '#aa0000'), color('blue', '파랑', '#0000aa')],
    pairs: [{ leftId: 'red', rightId: 'blue', line: '빨강과 파랑' }],
    hero: { ...sampleData.studio.hero, colorIds: ['red', 'blue'] },
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  },
  consultants: [consultant('ga', '가선생', 9, 18, ['짧은 코스', '긴 코스', '둘이', '옷', '화장품']), consultant('na', '나선생', 14, 18, ['짧은 코스', '화장품'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true },
    { id: 'history', label: '최근에 한 것', kind: 'text', options: [], required: false },
  ],
}
