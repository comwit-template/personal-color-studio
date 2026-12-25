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
  hero: { text: '낮 빛 아래에서 색 천을 한 장씩 얼굴에 대 봐요.', scene: scene(1920, 1080)('hero'), mobileScene: scene(1080, 1920)('hero-m'), colorIds: ['scarlet', 'coral', 'evergreen', 'lilac'] },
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
    screen: '화면마다 색이 조금씩 다르게 보여요. 어울리는 색은 진단하는 날 천을 직접 대 보고 함께 정해요.',
    advice: '결과는 옷과 화장을 고를 때 참고하는 스타일 조언이에요. 타고난 색을 재거나 피부를 바꾸는 일이 아니에요.',
  },
  courses: [
    { id: 'solo', name: '1:1 진단', kind: 'one', line: '천을 한 장씩 대 보며 잘 맞는 색과 피하고 싶은 색을 나눠요', minutes: 90, price: 120_000 },
    { id: 'makeup', name: '1:1 진단과 메이크업', kind: 'one', line: '진단한 색으로 입술과 볼, 눈까지 발라 봐요', minutes: 150, price: 190_000 },
    { id: 'again', name: '다시 보기', kind: 'one', line: '머리색을 바꿨거나 계절이 지나 다시 보고 싶을 때', minutes: 60, price: 70_000 },
    { id: 'pair', name: '둘이 함께', kind: 'pair', line: '두 분이 번갈아 천을 대고 서로의 색도 봐요', minutes: 150, price: 210_000 },
    { id: 'pouch', name: '가진 화장품 보기', kind: 'add', line: '파우치에 있는 색을 하나씩 발라 보고 나눠요', minutes: 30, price: 30_000 },
    { id: 'closet', name: '가진 옷 보기', kind: 'add', line: '옷 다섯 벌까지 얼굴 아래에 대 봐요', minutes: 30, price: 30_000 },
  ],
  priceNote: '둘이 함께는 두 분을 더한 값이에요. 진단이 끝나고 스튜디오에서 내요.',
  process: {
    title: '거울 앞에 앉아\n천을 한 장씩',
    text: '같은 자리, 같은 빛에서 천만 바꿔요. 얼굴이 먼저 보이는 색과 천이 먼저 보이는 색을 같이 골라요.',
    image: photo(1920, 1080)('rack'),
    mobileImage: card('rack-m'),
    steps: [
      { title: '화장을 지워요', text: '세안하고 머리를 흰 띠로 넘겨요. 염색한 머리는 흰 천으로 가려요.', minutes: 10, image: square('tool-band') },
      { title: '빛을 맞춰요', text: '창의 낮 빛을 쓰고, 흐린 날에는 낮 빛에 가까운 조명을 켜요.', minutes: 10, image: square('tool-light') },
      { title: '천을 대 봐요', text: '담아 오신 색부터 꺼내 두 장씩 비교해요. 얼굴 아래 그늘과 입술 색을 함께 봐요.', minutes: 50, image: square('tool-cloth') },
      { title: '색을 정리해요', text: '자주 입는 옷과 입술 색에 맞춰 쓸 수 있게 색을 나눠 책자에 담아 드려요.', minutes: 20, image: square('tool-chips') },
    ],
  },
  result: {
    title: '받아 가는 것',
    image: card('booklet'),
    items: [
      { title: '색 책자 한 권', text: '잘 맞은 천을 작게 잘라 붙여 드려요. 옷 가게에서 펼쳐 대 보세요.' },
      { title: '피하고 싶은 색', text: '안 어울린 색을 꼭 입고 싶을 때 얼굴에서 떼어 입는 법도 적어요.' },
      { title: '입술과 볼 색', text: '가진 제품과 견줘 볼 수 있게 색 이름으로 적어 드려요.' },
    ],
  },
  space: [
    { name: '진단하는 자리', text: '벽과 바닥을 색이 없는 회백색으로 두었어요.', image: wide('room') },
    { name: '기다리는 자리', text: '둘이 오시면 한 분은 여기서 거울로 함께 봐요.', image: wide('bench') },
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
    { title: '맨얼굴로 오셔도 좋아요', text: '화장을 하고 오시면 여기서 지워요. 세안제와 수건을 준비해 두었어요.' },
    { title: '컬러 렌즈는 빼 주세요', text: '눈동자 색도 함께 봐요. 안경을 쓰시면 자주 쓰는 안경을 가져오세요.' },
    { title: '예약을 옮기거나 취소할 때', text: '하루 전까지 말씀해 주시면 그대로 옮겨 드려요. 당일에는 전화로 알려 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 햇빛로 12, 3층 (견본 주소)',
    map: wide('map'),
    mapUrl: '',
    x: 52,
    y: 46,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 2번 출구에서 걸어서 5분쯤 걸려요.' },
      { title: '차', text: '건물 뒤에 한 대를 세울 수 있어요. 예약할 때 적어 주세요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', instagram: '' },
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
    line: '천을 천천히 바꾸며 왜 그렇게 보이는지 같이 봐요.',
    about: '처음 오시는 분과 둘이 오시는 분을 주로 맡아요. 어울리는 색을 정해 드리기보다 스스로 알아볼 수 있게 두 장씩 나란히 보여 드려요.',
    image: card('consultant-seo'),
    certificates: [{ name: '○○○ 컬러리스트', issuer: '○○협회 발급' }],
    courseIds: ['solo', 'makeup', 'again', 'pair', 'pouch', 'closet'],
    week: week({ 2: full, 3: full, 5: full, 6: full }),
    active: true,
  },
  {
    slug: 'han',
    name: '한가온',
    role: '진단사',
    line: '가진 옷과 화장품에서 쓸 색을 찾아 드려요.',
    about: '새로 사기 전에 이미 가진 것부터 봐요. 옷장에서 자주 꺼내는 옷을 가져오시면 그 옷에 맞는 입술 색까지 이어서 골라요.',
    image: card('consultant-han'),
    certificates: [{ name: '○○○ 퍼스널컬러 과정', issuer: '○○교육원 발급' }],
    courseIds: ['solo', 'again', 'pair', 'pouch', 'closet'],
    week: week({ 3: full, 4: full, 6: full, 0: sunday }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '진단을 받아 보신 적이 있으세요?', kind: 'choice', options: ['처음이에요', '받아 봤어요'], required: true },
  { id: 'hair', label: '지금 머리는 어떤가요?', kind: 'choice', options: ['염색 안 했어요', '염색했어요', '곧 바꿀 거예요'], required: false },
]
