/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "데이라이트룸",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스튜디오 정보를 따른다. */
  wordmark: "Daylight Room",
  title: "데이라이트룸 Daylight Room | 퍼스널컬러 진단 예약",
  description: "같은 얼굴에 색 천 두 장을 나란히 대 보세요. 눈에 들어온 색을 담아 1:1 퍼스널컬러 진단을 예약하면 그 색부터 꺼내 놓아요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
