import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-studio`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/**
 * 얼굴 사진 한 벌. 사진과 천은 같은 크기로 겹친다. cloth 는 천만 남기고 나머지를 투명하게 지운 것이고,
 * 색은 화면에서 입히므로 천의 색을 바꿔도 얼굴, 피부, 빛은 한 점도 달라지지 않는다.
 * 새 사진은 초록 천을 두르고 찍어 `pnpm cloth:cut <사진>` 으로 둘로 나눈다.
 */
export const sceneSchema = z
  .object({ image: imageSchema, cloth: imageSchema })
  .refine(({ image, cloth }) => Math.abs(image.width / image.height - cloth.width / cloth.height) < 0.02, '얼굴 사진과 천 사진의 크기가 같아야 해요.')
/** 대 볼 천 하나. 첫 화면, 두 색 대 보기, 예약이 모두 이 목록을 쓴다. */
export const colorSchema = z.object({
  id: itemId.regex(/^[a-z0-9-]+$/, '색 주소는 영어 소문자와 숫자로 적어 주세요.'),
  name: text(12, '색 이름'),
  /** 첫 화면의 큰 글씨 */
  english: text(14, '영어 색 이름'),
  hex: z.string().regex(/^#[0-9a-f]{6}$/i, '색을 #c8202f 처럼 적어 주세요.'),
})
/** 두 색 대 보기의 얼굴. 피부 밝기가 다른 사람을 둔다. */
export const faceSchema = z.object({
  id: itemId,
  name: text(12, '얼굴 이름'),
  /** 고르는 단추에 보이는 피부색 */
  hex: colorSchema.shape.hex,
  /** 세로 4:5 */
  scene: sceneSchema,
})
/** 먼저 대 보면 차이가 잘 보이는 두 색 */
export const pairSchema = z.object({ leftId: itemId, rightId: itemId, line: text(40, '한 줄 설명') })
/** 예약에 담을 수 있는 색 */
export const MAX_COLORS = 5

export const KINDS = { one: '1인', pair: '2인', add: '추가 옵션' } as const
export const kindSchema = z.enum(['one', 'pair', 'add'])
const price = z.number().int('값은 원 단위로 적어 주세요.').min(0, '값은 0원부터 적을 수 있어요.').max(10_000_000, '값이 너무 커요.')

/** 코스 하나. 혼자와 둘이 가운데 하나를 고르고 '더하기'를 붙인다. */
export const courseSchema = z.object({
  id: itemId,
  name: text(24, '코스 이름'),
  kind: kindSchema,
  line: optional(100),
  minutes: length(10, 300, '걸리는 시간'),
  price,
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 스튜디오 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const studioSchema = z
  .object({
    /** 왼쪽 위에 작게 적는 영어 이름 */
    name: text(24, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 첫 화면. 넓은 화면은 가로 16:9, 휴대폰은 세로 9:16. 색은 colorIds 의 차례로 바뀐다. */
    hero: z.object({ text: text(60, '첫 화면 글'), scene: sceneSchema, mobileScene: sceneSchema, colorIds: z.array(itemId).min(1, '첫 화면의 색을 골라 주세요.').max(6, '첫 화면의 색은 여섯 개까지 고를 수 있어요.') }),
    colors: z.array(colorSchema).min(2, '색을 둘 넘게 적어 주세요.').max(36, '색은 서른여섯 개까지 넣을 수 있어요.'),
    faces: z.array(faceSchema).min(1, '얼굴 사진을 하나 넘게 넣어 주세요.').max(6, '얼굴 사진은 여섯 벌까지 넣을 수 있어요.'),
    pairs: z.array(pairSchema).max(8, '짝은 여덟 개까지 넣을 수 있어요.'),
    /** 두 색 대 보기 아래와 결과 안내에 적는 말 */
    notes: z.object({ screen: text(100, '화면 색 안내'), advice: text(200, '결과 안내') }),
    courses: z.array(courseSchema).min(1, '코스를 하나 넘게 적어 주세요.').max(20, '코스는 스무 개까지 넣을 수 있어요.'),
    /** 가격표 아래에 적는 말 */
    priceNote: optional(200),
    /** 진단 과정. 큰 사진은 가로 16:9 와 세로 4:5, 차례마다 도구 사진 1:1 */
    process: z.object({
      title: text(60, '큰 글'),
      text: optional(200),
      image: imageSchema,
      mobileImage: imageSchema,
      steps: z.array(z.object({ title: text(20, '차례 이름'), text: text(160, '내용'), minutes: z.number().int().min(0).max(300), image: imageSchema })).min(1, '차례를 하나 넘게 적어 주세요.').max(8, '차례는 여덟 개까지 넣을 수 있어요.'),
    }),
    /** 받아 가는 것. 결과 책자 사진은 세로 4:5 */
    result: z.object({ title: text(60, '큰 글'), items: guides(6), image: imageSchema }),
    /** 오시는 길에 놓는 공간 사진. 모두 가로 3:2 */
    space: z.array(z.object({ name: text(20, '이름'), text: optional(120), image: imageSchema })).max(8, '여덟 장까지 넣을 수 있어요.'),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: length(10, 60, '시각 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      map: imageSchema,
      mapUrl: link,
      x: percent,
      y: percent,
      image: imageSchema,
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      instagram: link,
    }),
  })
  .superRefine(({ courses, colors, faces, pairs, hero }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    for (const [path, noun, list] of [['courses', '코스', courses], ['colors', '색', colors], ['faces', '얼굴', faces]] as const)
      if (new Set(list.map(({ id }) => id)).size !== list.length) issue(path, `주소가 같은 ${noun}이 있어요. 하나를 바꿔 주세요.`)
    const known = new Set(colors.map(({ id }) => id))
    if (courses.every(({ kind }) => kind === 'add')) issue('courses', "1인 또는 2인 코스를 하나 이상 등록해 주세요.")
    if (hero.colorIds.some((id) => !known.has(id))) issue('hero', '첫 화면에 지운 색이 남아 있어요. 다시 골라 주세요.')
    if (pairs.some(({ leftId, rightId }) => !known.has(leftId) || !known.has(rightId))) issue('pairs', '짝에 지운 색이 남아 있어요. 다시 골라 주세요.')
  })

/** 진단사 한 명. 일하는 시간은 표의 칸으로, 소개는 JSON 으로 저장한다. */
export const consultantSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  about: optional(300),
  /** 세로 4:5 */
  image: imageSchema.nullable(),
  /** 실제로 딴 자격만 이름과 발급한 곳을 함께 적는다. */
  certificates: z.array(z.object({ name: text(40, '자격 이름'), issuer: text(40, '발급한 곳') })).max(6, '자격은 여섯 개까지 적을 수 있어요.'),
  /** 맡는 코스 */
  courseIds: z.array(itemId).min(1, '맡는 코스를 하나 넘게 골라 주세요.').max(20),
  /** 일요일부터 토요일까지 일하는 시간. 스튜디오가 쉬는 날은 스튜디오 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '진단 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  consultantId: z.string().min(1).max(60),
  /** 코스 하나와 더하기 */
  courseIds: z.array(itemId).min(1, '코스를 골라 주세요.').max(6, '한 번에 여섯 가지까지 고를 수 있어요.'),
  /** 두 색 대 보기에서 담은 색. 먼저 꺼내 놓을 차례다. */
  colorIds: z.array(itemId).max(MAX_COLORS, `색은 ${MAX_COLORS}개까지 담을 수 있어요.`),
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 손님이 본 시간과 값. 그 사이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  price: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
