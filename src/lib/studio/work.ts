import { MAX_COLORS } from './schema'
import type { Booking, Color, Course, Studio } from './types'

/** 한 번에 받을 진단. 코스 하나에 더하기를 붙인 것이다. */
export type Work = { courses: Course[]; minutes: number; price: number; people: number }

/**
 * 고른 코스의 시간과 값을 더한다. 받을 수 없는 조합이면 null. 화면, 견본, 서버가 함께 쓴다.
 * 혼자와 둘이 가운데 꼭 하나를 고르고 더하기는 여러 개 붙일 수 있다.
 */
export function workOf(studio: Studio, courseIds: string[]): Work | null {
  const ids = new Set(courseIds)
  const courses = studio.courses.filter(({ id }) => ids.has(id))
  const mains = courses.filter(({ kind }) => kind !== 'add')
  if (courses.length !== ids.size || mains.length !== 1) return null
  return {
    courses: [...mains, ...courses.filter(({ kind }) => kind === 'add')],
    minutes: courses.reduce((sum, course) => sum + course.minutes, 0),
    price: courses.reduce((sum, course) => sum + course.price, 0),
    people: mains[0].kind === 'pair' ? 2 : 1,
  }
}
export const mainCourses = ({ courses }: Studio): Course[] => courses.filter(({ kind }) => kind !== 'add')
export const addOns = ({ courses }: Studio): Course[] => courses.filter(({ kind }) => kind === 'add')
/** 한 줄을 눌렀을 때의 다음 고름. 코스는 하나만 남기고 더하기는 켜고 끈다. */
export function toggleCourse(studio: Studio, value: string[], id: string): string[] {
  if (value.includes(id)) return value.filter((other) => other !== id)
  const isAdd = (other: string) => studio.courses.find((course) => course.id === other)?.kind === 'add'
  return isAdd(id) ? [...value, id] : [id, ...value.filter(isAdd)]
}

/** 이 진단사가 맡을 수 있는지. 한 분이 이어서 하므로 고른 것을 모두 할 때만 맡는다. */
export const canDo = ({ courseIds }: { courseIds: string[] }, { courses }: Work): boolean => courses.every(({ id }) => courseIds.includes(id))
export const coursesLabel = (courses: { name: string }[]): string => courses.map(({ name }) => name).join(' + ')
export const bookingName = ({ courses }: Pick<Booking, 'courses'>): string => courses.join(' + ')

/** 담은 색을 차례대로 찾는다. 지운 색, 같은 색, 다섯 개를 넘는 색은 뺀다. */
export const colorsOf = ({ colors }: Studio, ids: string[]): Color[] =>
  [...new Set(ids)].flatMap((id) => colors.find((color) => color.id === id) ?? []).slice(0, MAX_COLORS)

/** 대 보기의 모습. 주소에 그대로 둔다. */
export type Compare = { left: Color; right: Color; faceId: string }
export const compareQuery = ({ left, right, faceId }: Compare): string => new URLSearchParams({ left: left.id, right: right.id, face: faceId }).toString()
/** 주소에서 읽는다. 누구나 고칠 수 있으므로 없는 값은 첫 짝과 첫 얼굴로 돌린다. */
export function readCompare(studio: Studio, params: { get(key: string): string | null }): Compare {
  const { colors, faces, pairs } = studio
  const find = (id?: string | null) => colors.find((color) => color.id === id)
  return {
    left: find(params.get('left')) ?? find(pairs[0]?.leftId) ?? colors[0],
    right: find(params.get('right')) ?? find(pairs[0]?.rightId) ?? colors[1],
    faceId: (faces.find(({ id }) => id === params.get('face')) ?? faces[0]).id,
  }
}

export const duration = (minutes: number): string => `${minutes}분`

/** 90 → 1시간 30분 */
export function spanLabel(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60]
  return [hours && `${hours}시간`, rest && `${rest}분`].filter(Boolean).join(' ')
}
export const won = (price: number): string => `${price.toLocaleString('ko-KR')}원`
