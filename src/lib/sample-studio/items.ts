import type { ImageAsset } from '@/lib/image'
import type { Color, Consultant, ConsultantInput, QuestionInput, Scene, Studio } from '@/lib/studio'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. 자리마다 비율이 정해져 있다. */
const photo = (width: number, height: number) => (name: string): ImageAsset => ({ url: `/studio/${name}.webp`, width, height, thumb: `/studio/${name}-s.webp` })
/** 가로 3:2. 공간, 약도 */
const wide = photo(1536, 1024)
/** 세로 4:5. 진단사, 결과 책자 */
const card = photo(1024, 1280)
/** 1:1. 진단에 쓰는 도구 */
const square = photo(1024, 1024)
/** 얼굴과 천 한 벌. 천은 `이름-cloth` 에 따로 있다. */
const scene = (width: number, height: number) => (name: string): Scene => ({
  image: { url: `/studio/${name}.webp`, width, height },
  cloth: { url: `/studio/${name}-cloth.webp`, width, height },
})
const at = (hour: number, minute = 0) => hour * 60 + minute
const color = (id: string, name: string, english: string, hex: string): Color => ({ id, name, english, hex })

export const studio: Studio = {
  name: 'Daylight Room',
  koreanName: '데이라이트룸',
  hero: { text: '퍼스널컬러 진단으로 옷과 립 색을 골라 드립니다.', scene: scene(1920, 1080)('hero'), mobileScene: scene(1080, 1920)('hero-m'), colorIds: ['scarlet', 'coral', 'evergreen', 'lilac'] },
  colors: [
    color('scarlet', '선홍', 'Scarlet', '#c41f2b'),
    color('cherry', '체리', 'Cherry', '#8d1231'),
    color('coral', '산호', 'Coral', '#ee6f58'),
    color('rose', '장미', 'Rose', '#c7426e'),
    color('apricot', '살구', 'Apricot', '#f1b086'),
    color('blossom', '벚꽃', 'Blossom', '#f0c0cd'),
    color('butter', '버터', 'Butter', '#f1da8c'),
    color('mustard', '겨자', 'Mustard', '#c38b27'),
    color('olive', '올리브', 'Olive', '#69682f'),
    color('evergreen', '진초록', 'Evergreen', '#0f4b3b'),
    color('mint', '박하', 'Mint', '#a8d6c4'),
    color('sky', '하늘', 'Sky', '#a3c5e2'),
    color('cobalt', '코발트', 'Cobalt', '#1f45ab'),
    color('navy', '남색', 'Navy', '#18233f'),
    color('lilac', '옅은 보라', 'Lilac', '#c0b0da'),
    color('cocoa', '코코아', 'Cocoa', '#583a2d'),
    color('ivory', '아이보리', 'Ivory', '#f2e8d3'),
    color('white', '흰색', 'White', '#f8f9fb'),
  ],
  faces: [
    { id: 'light', name: '밝은 피부', hex: '#ecccb8', scene: scene(1024, 1280)('face-light') },
    { id: 'medium', name: '중간 피부', hex: '#cf9f7c', scene: scene(1024, 1280)('face-medium') },
    { id: 'deep', name: '짙은 피부', hex: '#7d4f37', scene: scene(1024, 1280)('face-deep') },
  ],
  pairs: [
    { leftId: 'scarlet', rightId: 'cherry', line: '노란 기운이 도는 빨강, 푸른 기운이 도는 빨강' },
    { leftId: 'coral', rightId: 'rose', line: '따뜻한 분홍, 차가운 분홍' },
    { leftId: 'ivory', rightId: 'white', line: '노르스름한 흰색, 새하얀 흰색' },
    { leftId: 'olive', rightId: 'evergreen', line: '흙빛 초록, 깊은 초록' },
    { leftId: 'cocoa', rightId: 'navy', line: '짙은 갈색, 짙은 남색' },
  ],
  notes: {
    screen: '화면에 따라 색이 조금씩 다르게 보여요. 진단 당일에는 얼굴에 천을 직접 대고 어울리는 색을 함께 고릅니다.',
    advice: '진단 결과는 옷과 화장품을 고를 때 참고할 스타일 조언입니다. 타고난 피부색을 측정하거나 피부를 바꾸지는 않습니다.',
  },
  courses: [
    { id: 'solo', name: '1:1 진단', kind: 'one', line: '천을 바꿔 가며 얼굴빛과 잘 어울리는 색을 찾습니다.', minutes: 90, price: 120_000 },
    { id: 'makeup', name: '진단 + 메이크업', kind: 'one', line: '진단 후 추천 색으로 눈, 볼, 입술에 메이크업을 합니다.', minutes: 150, price: 190_000 },
    { id: 'again', name: '재진단', kind: 'one', line: '염색 후나 계절이 바뀔 때 어울리는 색을 다시 살펴봅니다.', minutes: 60, price: 70_000 },
    { id: 'pair', name: '2인 진단', kind: 'pair', line: '두 분이 번갈아 천을 대고 각자 어울리는 색을 비교합니다.', minutes: 150, price: 210_000 },
    { id: 'pouch', name: '파우치 진단', kind: 'add', line: '가져온 화장품을 직접 발라 보고 잘 맞는 색을 고릅니다.', minutes: 30, price: 30_000 },
    { id: 'closet', name: '옷 색상 진단', kind: 'add', line: '평소 입는 옷을 최대 5벌까지 얼굴에 대고 비교합니다.', minutes: 30, price: 30_000 },
  ],
  priceNote: '2인 진단 가격은 두 분의 합산 금액입니다. 진단 후 스튜디오에서 결제해 주세요.',
  process: {
    title: '퍼스널컬러 진단 과정',
    text: '같은 조명 아래에서 천을 두 장씩 비교합니다. 얼굴이 먼저 눈에 띄는 색과 천이 먼저 눈에 띄는 색을 구분해 봅니다.',
    image: photo(1920, 1080)('rack'),
    mobileImage: card('rack-m'),
    steps: [
      { title: '세안과 준비', text: '세안 후 흰 헤어밴드로 머리를 넘깁니다. 염색한 머리는 흰 천으로 가립니다.', minutes: 10, image: square('tool-band') },
      { title: '조명 조절', text: '창가의 자연광을 이용합니다. 흐린 날에는 자연광에 가까운 조명을 켭니다.', minutes: 10, image: square('tool-light') },
      { title: '색상 비교', text: '예약에 담은 색부터 비교합니다. 천을 바꿀 때마다 턱 아래 그림자와 입술 색을 살펴봅니다.', minutes: 50, image: square('tool-cloth') },
      { title: '색상 책자 제작', text: '옷과 메이크업에 활용할 색을 골라 책자에 정리해 드립니다.', minutes: 20, image: square('tool-chips') },
    ],
  },
  result: {
    title: '나만의 색상 책자',
    image: card('booklet'),
    items: [
      { title: '추천 색상 견본', text: '옷을 살 때 직접 비교할 수 있도록 진단에 쓴 천을 작게 잘라 붙여 드립니다.' },
      { title: '옷 색상 활용법', text: '얼굴빛과 잘 맞지 않는 색도 얼굴에서 멀리 배치해 입는 방법을 적어 드립니다.' },
      { title: '립과 블러셔', text: '사용 중인 제품과 비교할 수 있도록 추천 색상 이름을 적어 드립니다.' },
    ],
  },
  space: [
    { name: '진단실', text: '주변 색의 영향을 줄이기 위해 벽과 바닥을 회백색으로 맞췄습니다.', image: wide('room') },
    { name: '대기석', text: '2인 진단 시 대기석에서도 거울로 상대방의 진단 과정을 볼 수 있습니다.', image: wide('bench') },
  ],
  hours: {
    week: [
      { open: true, opensAt: at(10), closesAt: at(17), lunch: false },
      { open: false, opensAt: at(10), closesAt: at(18), lunch: false },
      ...Array.from({ length: 5 }, () => ({ open: true, opensAt: at(10), closesAt: at(18), lunch: true })),
    ],
    lunch: { from: at(13), to: at(14) },
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, buffer: 20, lead: 180, months: 2 },
  guides: [
    { title: '세안 준비', text: '맨얼굴로 오시거나 스튜디오에서 세안하셔도 됩니다. 세안제와 수건이 있습니다.' },
    { title: '컬러 렌즈와 안경', text: '눈동자 색도 함께 보니 컬러 렌즈는 빼 주세요. 평소 쓰는 안경이 있다면 가져와 주세요.' },
    { title: '예약 변경 및 취소', text: '예약 변경은 방문 하루 전까지 요청하시면 일정을 옮겨 드립니다. 당일 변경이나 취소는 전화로 알려 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 햇빛로 12, 3층',
    map: wide('map'),
    mapUrl: '',
    x: 55,
    y: 46,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 도보 약 5분 거리입니다.' },
      { title: '주차', text: '건물 뒤에 1대까지 주차할 수 있습니다. 주차가 필요하면 예약 시 요청 사항에 적어 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '', instagram: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 스튜디오가 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): ConsultantInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(10), closesAt: days[index]?.[1] ?? at(18) }))
const [full, sunday]: [number, number][] = [[at(10), at(18)], [at(10), at(17)]]

export const consultants: (ConsultantInput & Pick<Consultant, 'slug'>)[] = [
  {
    slug: 'seo',
    name: '서이든',
    role: '대표 진단사',
    line: '두 색을 비교하며 얼굴빛의 차이를 짚어 드립니다.',
    about: '메이크업 코스에서는 진단한 색을 눈, 볼, 입술에 직접 발라 봅니다.',
    image: null,
    certificates: [],
    courseIds: ['solo', 'makeup', 'again', 'pair', 'pouch', 'closet'],
    week: week({ 2: full, 3: full, 5: full, 6: full }),
    active: true,
  },
  {
    slug: 'han',
    name: '한가온',
    role: '진단사',
    line: '평소 입는 옷과 화장품의 색을 함께 살펴봅니다.',
    about: '옷 색상 진단을 추가하면 가져오신 옷과 어울리는 립 색상까지 골라 드립니다.',
    image: null,
    certificates: [],
    courseIds: ['solo', 'again', 'pair', 'pouch', 'closet'],
    week: week({ 3: full, 4: full, 6: full, 0: sunday }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '퍼스널컬러 진단 경험', kind: 'choice', options: ['처음', '경험 있음'], required: true },
  { id: 'hair', label: '염색 여부', kind: 'choice', options: ['염색 안 함', '염색함', '변경 예정'], required: false },
]
