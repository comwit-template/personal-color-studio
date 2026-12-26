/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "데이라이트룸",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스튜디오 정보를 따른다. */
  wordmark: "Daylight Room",
  title: "데이라이트룸 Daylight Room | 퍼스널컬러 진단 예약",
  description: "퍼스널컬러 진단 코스별 시간과 가격을 확인하고, 옷과 메이크업에 써 보고 싶은 색을 예약에 담을 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
