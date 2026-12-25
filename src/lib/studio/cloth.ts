/**
 * 천에 색을 입히는 계산. 천 사진은 밝기만 쓴다. 가운데 밝기(0.6)를 고른 색 그대로 두고, 접힌 곳은 그 색을 어둡게,
 * 빛을 받은 곳은 흰빛을 섞는다. SVG 필터라 사진이 다른 주소(저장소)에 있어도 된다.
 */
const SHADES: [shadow: number, shine: number][] = [[0.1, 0], [0.42, 0], [0.76, 0], [1, 0], [1, 0.16], [1, 0.46]]
export type Rgb = [number, number, number]
export const rgbOf = (hex: string): Rgb => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb

/**
 * 빨강, 초록, 파랑마다 `feFuncR` 의 tableValues. 옅은 천은 접힌 곳까지 빛이 돌아 덜 어두워지고,
 * 그늘에서는 색이 조금 더 짙어진다.
 */
export function clothTables(hex: string): [string, string, string] {
  const lift = luminance(hex) * 0.55
  return rgbOf(hex).map((value) =>
    SHADES.map(([shadow, shine]) => {
      const dark = value ** (1 + (1 - shadow) * 0.6) * (shadow + (1 - shadow) * lift)
      return (dark + (1 - dark) * shine).toFixed(3)
    }).join(' '),
  ) as [string, string, string]
}

export function luminance(hex: string): number {
  const [r, g, b] = rgbOf(hex).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const INK = 0.0123 // #1c1e1e
/** 이 천 위에 얹을 글자. 흰색과 먹색 가운데 더 또렷한 쪽이다. */
export function inkOn(hex: string): 'white' | 'ink' {
  const paper = luminance(hex)
  return 1.05 / (paper + 0.05) >= (paper + 0.05) / (INK + 0.05) ? 'white' : 'ink'
}
