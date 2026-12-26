'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { duration, inkOn, won, type Color, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, Drape } from '@/services/app/_components'

const EVERY = 5200
/** 가는 산세리프 한 글자의 너비는 0.5em 쯤이다. m 과 w 가 많은 이름까지 들어가게 넉넉히 잡는다. */
const widthOf = ({ english }: Color) => english.length * 0.5 + 0.35

/**
 * 턱 아래부터 천 한 장이 화면 아래를 채운다. 몇 초마다, 또는 색 이름을 누르면 천만 바뀐다.
 * 손님이 고르면 그 색에 멈춘다. 움직임을 줄인 기기와 화면 밖에서는 저절로 바뀌지 않는다.
 */
export function Hero({ studio }: { studio: Studio }) {
  const { hero, name, koreanName } = studio
  const highlights = [studio.courses.find(({ kind }) => kind === 'one'), studio.courses.find(({ kind }) => kind === 'pair')]
  const colors = hero.colorIds.flatMap((id) => studio.colors.find((color) => color.id === id) ?? [])
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  const box = useRef<HTMLElement>(null)
  const color = colors[at] ?? studio.colors[0]
  const count = colors.length

  useEffect(() => {
    if (held || count < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      const seen = box.current && box.current.getBoundingClientRect().bottom > innerHeight * 0.4
      if (seen && !document.hidden) setAt((now) => (now + 1) % count)
    }, EVERY)
    return () => clearInterval(timer)
  }, [held, count])

  const white = inkOn(color.hex) === 'white'
  return (
    <section ref={box} className="hero relative -mt-15 md:-mt-18" style={{ '--em': Math.max(...colors.map(widthOf)) } as React.CSSProperties}>
      <h1 className="sr-only">{name} {koreanName}</h1>
      <Drape scene={hero.scene} mobileScene={hero.mobileScene} hex={color.hex} alt="머리를 흰 띠로 넘긴 맨얼굴과 턱 아래로 펼친 색 천" eager className="absolute inset-0" />
      <div className={cn('absolute inset-x-0 bottom-0 transition-colors delay-300 duration-slower', white ? 'text-white' : 'text-foreground')}>
        <div className={cn(container, 'grid grid-cols-[minmax(0,1fr)] items-end gap-x-6 pb-5 md:grid-cols-[minmax(0,1fr)_20rem] md:pb-10')}>
          <p key={color.id} lang="en" aria-hidden="true" className="hero-word settle font-latin font-extralight whitespace-nowrap md:-ml-[0.05em] md:pb-1">{color.english}</p>
          <div className="mt-3">
            <p className="text-body font-medium text-pretty">{hero.text}</p>
            <ul className="mt-3 space-y-1 border-t border-current/40 pt-2 text-label tabular-nums">
              {highlights.map((course) => course && (
                <li key={course.id} className="flex justify-between gap-2">
                  <span>{course.name}</span>
                  <span className="shrink-0">{duration(course.minutes)} · {course.kind === 'pair' && '총 '}{won(course.price)}</span>
                </li>
              ))}
            </ul>
            <div role="radiogroup" aria-label="천의 색" className="mt-1 flex flex-wrap gap-x-5 md:gap-x-6">
              {colors.map((item, index) => (
                <Button
                  key={item.id}
                  type="button"
                  role="radio"
                  variant="plain"
                  size="none"
                  aria-checked={index === at}
                  onClick={() => {
                    setHeld(true)
                    setAt(index)
                  }}
                  className={cn('h-11 text-label whitespace-nowrap underline-offset-[7px]', index === at ? 'font-semibold underline decoration-1' : 'font-normal hover:underline')}
                >
                  {item.name}
                </Button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-[1.5fr_1fr] gap-2">
              <Link href="/reserve" className={cn('flex h-13 items-center justify-center text-body font-medium transition-colors', white ? 'bg-white text-foreground' : 'bg-foreground text-background', focusRing)}>진단 코스 선택</Link>
              <a href="#compare" className={cn('flex h-13 items-center justify-center text-body underline underline-offset-4', focusRing)}>두 색 비교</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
