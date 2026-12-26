import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/studio'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { canDo, clothTables, compareQuery, consultantSchema, DAY_NOTE, firstOpening, inkOn, luminance, mainCourses, questionSchema, readCompare, rgbOf, studioSchema, toggleCourse, visitDays, visitTimes, workOf, type VisitPick } from '@/lib/studio'
import { sampleBooking, sampleCalendar, sampleStudioApi, sampleData } from '@/lib/sample-studio'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { studio, consultants, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openDays = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(studioSchema.safeParse(studio).error).toBeUndefined()
    for (const { slug, ...consultant } of consultants) expect(consultantSchema.safeParse(consultant).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('사진과 천은 같은 크기이고 자리마다 정한 비율이다', async () => {
    const { default: sharp } = await import('sharp')
    const ratio = async (url: string) => {
      const { width, height } = await sharp(`public${url}`).metadata()
      return width / height
    }
    const scenes = [[studio.hero.scene, 16 / 9], [studio.hero.mobileScene, 9 / 16], ...studio.faces.map(({ scene }) => [scene, 4 / 5] as const)] as const
    for (const [{ image, cloth }, wanted] of scenes) for (const { url } of [image, cloth]) expect(await ratio(url), url).toBeCloseTo(wanted, 2)
    // 천 사진은 얼굴 자리가 투명해야 한다.
    for (const [{ cloth }] of scenes) expect((await sharp(`public${cloth.url}`).stats()).isOpaque, cloth.url).toBe(false)
  })
  it('코스마다 맡는 진단사가 있고, 진단사는 있는 코스만 맡는다', () => {
    const courses = studio.courses.map(({ id }) => id)
    for (const id of courses) expect(consultants.some(({ courseIds }) => courseIds.includes(id)), id).toBe(true)
    for (const consultant of consultants) expect(consultant.courseIds.filter((id) => !courses.includes(id)), consultant.slug).toEqual([])
  })
  it('판정이나 효과를 약속하지 않고, 지어낸 이력을 적지 않는다', () => {
    const words = JSON.stringify([studio, consultants])
    expect(words.match(/과학적|정확도|\d+ ?%|100퍼센트|피부 ?개선|피부가 좋아|동안|후기|할인|이벤트|무료|최고|최초|유일|1위|수상|경력|\d+년 ?차|봄 ?웜|여름 ?쿨|가을 ?웜|겨울 ?쿨/g)).toBeNull()
    expect(studio.notes.advice).toContain('조언')
    expect(studio.notes.screen).toContain('다르게 보여요')
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('두 색 대 보기', () => {
  it('대 본 모습을 주소에 담았다가 그대로 읽고, 없는 값은 첫 짝과 첫 얼굴로 돌린다', () => {
    const seen = { left: studio.colors.at(-1)!, right: studio.colors[3], faceId: studio.faces.at(-1)!.id }
    expect(readCompare(studio, new URLSearchParams(compareQuery(seen)))).toEqual(seen)
    const first = readCompare(studio, new URLSearchParams({ left: 'x', right: 'toString', face: '' }))
    expect([first.left.id, first.right.id, first.faceId]).toEqual([studio.pairs[0].leftId, studio.pairs[0].rightId, studio.faces[0].id])
  })
  it('천의 가운데 밝기는 고른 색 그대로이고, 접힌 곳은 어둡고 빛나는 곳은 밝다', () => {
    for (const { id, hex } of studio.colors)
      clothTables(hex).forEach((table, channel) => {
        const stops = table.split(' ').map(Number)
        expect(stops[3], id).toBeCloseTo(rgbOf(hex)[channel], 2)
        for (let index = 1; index < stops.length; index++) expect(stops[index], `${id} ${index}`).toBeGreaterThanOrEqual(stops[index - 1])
      })
  })
  it('어느 천 위에서도 글자가 또렷하다', () => {
    for (const { id, hex } of studio.colors) {
      const [paper, ink] = [luminance(hex), inkOn(hex) === 'white' ? 1 : luminance('#1c1e1e')]
      expect((Math.max(paper, ink) + 0.05) / (Math.min(paper, ink) + 0.05), id).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('코스는 하나만 남고 더하기는 여러 개 붙는다', () => {
    const [first, second] = mainCourses(studio)
    const adds = studio.courses.filter(({ kind }) => kind === 'add').map(({ id }) => id)
    const picked = adds.reduce((value, id) => toggleCourse(studio, value, id), toggleCourse(studio, [], first.id))
    expect(toggleCourse(studio, picked, second.id)).toEqual([second.id, ...adds])
    expect(workOf(studio, adds)).toBeNull()
    expect(workOf(studio, [first.id, second.id])).toBeNull()
    expect(workOf(studio, picked)).toMatchObject({ people: 1, courses: [{ id: first.id }, ...adds.map((id) => ({ id }))] })
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { consultants: views } = await sampleStudioApi.find()
    for (const now of openDays) {
      const states = visitDays(studio, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.consultants))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.consultants[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴무는 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { consultants: views } = await sampleStudioApi.find()
    const works = [null, ...mainCourses(studio).map(({ id }) => workOf(studio, [id])!)]
    const picks: VisitPick[] = works.flatMap((work) => [null, ...views].map((consultant) => ({ work, consultant })))
    for (const now of openDays.slice(0, 4)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(studio, views, calendar)
      for (const pick of picks) {
        const page = visitDays(studio, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(studio, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('첫 화면의 가장 빠른 시각은 가능한 첫날에 있고 그대로 예약 화면에도 있다', async () => {
    const { consultants: views } = await sampleStudioApi.find()
    for (const now of openDays) {
      const calendar = sampleCalendar(now)
      const { day, start, consultant } = firstOpening(studio, views, calendar, null)!
      expect(day).toBe(visitDays(studio, views, calendar).find(({ state }) => state === 'open')!.day)
      expect(visitTimes(studio, views, calendar, { work: null, consultant }, day).some((time) => time.start === start)).toBe(true)
    }
  })
  it('코스마다 가장 빠른 시각이 두 주 안에 있고, 걸리는 시간이 통째로 비어 있다', async () => {
    const { consultants: views } = await sampleStudioApi.find()
    for (const now of openDays.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      for (const course of mainCourses(studio)) {
        const work = workOf(studio, [course.id])!
        const { consultant, day, start } = firstOpening(studio, views, calendar, work)!
        expect(day <= addDays(calendar.now.day, 14), `${course.id} ${calendar.now.day}`).toBe(true)
        expect(canDo(consultant, work)).toBe(true)
        const { windows, busy } = calendar.consultants[consultant.id].find((sheet) => sheet.day === day)!
        expect(windows.some(([from, to]) => from <= start && start + work.minutes <= to)).toBe(true)
        expect(busy.every(([from, to]) => to <= start || start + work.minutes <= from)).toBe(true)
      }
    }
  })
  it('화면은 하루의 상태를 직접 계산하지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('page/home/visit-section.tsx')).toContain('firstOpening(studio, consultants, calendar, null)')
    expect(read('page/reserve/use-draft.ts')).toContain('visitDays(studio, consultants, calendar')
    for (const file of ['page/home/visit-section.tsx', 'page/consultants/index.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴무'/)
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { studio: info, consultants: views, questions: asked } = await sampleStudioApi.find()
    const work = workOf(info, [info.courses[0].id, ...info.courses.filter(({ kind }) => kind === 'add').map(({ id }) => id)])!
    const [color] = info.colors
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { work, consultant: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { work, consultant: null }, day) }
    }
    const before = await times()
    const [{ start, consultant }] = before.times
    const input = {
      consultantId: consultant.id, courseIds: work.courses.map(({ id }) => id), colorIds: [color.id], day: before.day, start, minutes: work.minutes, price: work.price, name: '김결', phone: '01000000000', memo: '',
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ consultantName: consultant.name, courses: work.courses.map(({ name }) => name), colors: [{ name: color.name, hex: color.hex }], status: 'requested', phone: '010-0000-0000', minutes: work.minutes, price: work.price })
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 마감')
    // 진단과 정리 시간이 끝나는 시각까지 그 진단사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).consultants[consultant.id].find(({ day }) => day === before.day)!
    const until = start + work.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 코스, 바뀐 시간과 값, 동의하지 않은 신청을 받지 않는다', async () => {
    const works = mainCourses(studio).map(({ id }) => workOf(studio, [id])!)
    const consultant = consultants.find((item) => works.some((work) => !canDo(item, work)))!
    const [mine, other] = [works.find((work) => canDo(consultant, work))!, works.find((work) => !canDo(consultant, work))!]
    const input = (work: typeof mine) => ({
      consultantId: consultant.slug, courseIds: work.courses.map(({ id }) => id), colorIds: [], day: addDays('2026-12-24', 3), start: 660, minutes: work.minutes, price: work.price,
      name: '김결', phone: '01000000000', memo: '', answers: {}, agreed: true as const,
    })
    await expect(sampleBooking.create(input(other))).rejects.toThrow('받지 않는 코스')
    await expect(sampleBooking.create({ ...input(mine), minutes: 10 })).rejects.toThrow('소요 시간이나 금액이 변경되었습니다')
    await expect(sampleBooking.create({ ...input(mine), price: 0 })).rejects.toThrow('소요 시간이나 금액이 변경되었습니다')
    await expect(sampleBooking.create({ ...input(mine), agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleStudioApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
