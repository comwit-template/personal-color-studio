'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { inkOn, type Color, type Compare, type Face, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { Drape } from './drape'
import { TraySlots } from './tray-slots'
import { useTray, type Tray } from './use-tray'

type Side = 'left' | 'right'
const SIDES: Record<Side, string> = { left: '왼쪽', right: '오른쪽' }

/** 두 색 나란히 대 보기. 같은 얼굴 두 장에 천을 따로 대고, 눈에 들어온 색을 예약에 담는다. 화면은 어느 쪽이 맞는지 정하지 않는다. */
export function CompareStudio({ studio, compare, onChange, children }: { studio: Studio; compare: Compare; onChange(compare: Compare): void; children?: React.ReactNode }) {
  const [side, setSide] = useState<Side>('left')
  const tray = useTray(studio)
  const face = studio.faces.find(({ id }) => id === compare.faceId) ?? studio.faces[0]
  const other: Side = side === 'left' ? 'right' : 'left'
  return (
    <div>
      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-x-16">
        <div className="lg:hidden">{children}</div>
        <div className="grid grid-cols-2 gap-x-0.5 max-lg:-mx-5 md:max-lg:-mx-10 lg:h-[clamp(35rem,calc(100svh-7rem),46rem)]">
          {(Object.keys(SIDES) as Side[]).map((name) => (
            <Panel key={name} side={name} color={compare[name]} face={face} tray={tray} on={side === name} onPick={() => setSide(name)} />
          ))}
        </div>
        <div className="min-w-0 lg:flex lg:flex-col">
          <div className="max-lg:hidden">{children}</div>
          <div className="lg:mt-auto">
            <div role="tablist" aria-label="바꿀 천" className="grid grid-cols-2 max-lg:mt-1">
              {(Object.keys(SIDES) as Side[]).map((name) => (
                <Button key={name} type="button" role="tab" variant="plain" size="none" aria-selected={side === name} onClick={() => setSide(name)} className={cn('flex h-13 items-center gap-2 border-b text-body', side === name ? 'border-foreground' : 'border-border text-muted-foreground')}>
                  <span className="text-label font-normal">{SIDES[name]}</span><span className="font-medium">{compare[name].name}</span>
                </Button>
              ))}
            </div>
            <Rack colors={studio.colors} value={compare[side]} other={compare[other]} label={`${SIDES[side]} 천의 색`} onChange={(color) => onChange({ ...compare, [side]: color })} />
            {studio.faces.length > 1 ? (
              <div role="radiogroup" aria-label="모델 피부 톤" className="mt-4 grid grid-cols-3 gap-1.5">
                {studio.faces.map((item) => (
                  <Button key={item.id} type="button" role="radio" variant="plain" size="none" aria-checked={item.id === face.id} onClick={() => onChange({ ...compare, faceId: item.id })} className={cn('flex h-11 items-center justify-center gap-2 border text-label font-normal', item.id === face.id ? 'border-foreground' : 'border-border text-muted-foreground hover:border-border-strong')}>
                    <span aria-hidden="true" style={{ backgroundColor: item.hex }} className="size-3.5 rounded-full" />{item.name}
                  </Button>
                ))}
              </div>
            ) : null}
            <TraySlots tray={tray} className="mt-6" />
            <Button asChild className="mt-4 h-14 w-full text-body font-medium"><Link href="/reserve">{tray.colors.length ? '담은 색으로 코스 선택' : '진단 코스 선택'}</Link></Button>
          </div>
        </div>
      </div>
      <Pairs studio={studio} compare={compare} onPick={(left, right) => onChange({ ...compare, left, right })} />
      <p className="mt-5 max-w-3xl text-label text-pretty text-muted-foreground">{studio.notes.screen}</p>
    </div>
  )
}

/** 얼굴 한 장. 누르면 이쪽 천을 바꾼다. */
function Panel({ side, color, face, tray, on, onPick }: { side: Side; color: Color; face: Face; tray: Tray; on: boolean; onPick(): void }) {
  const kept = tray.has(color)
  const white = inkOn(color.hex) === 'white'
  return (
    <div data-side={side} className="relative aspect-[5/8] min-w-0 sm:aspect-[4/5] lg:aspect-auto">
      <Drape scene={face.scene} hex={color.hex} alt={`${face.name}의 얼굴 아래에 댄 ${color.name} 천`} className="absolute inset-0" />
      <Button type="button" variant="plain" size="none" aria-label={`${SIDES[side]} 천 바꾸기`} aria-pressed={on} onClick={onPick} className="absolute inset-0 size-full active:scale-100" />
      <div className={cn('pointer-events-none absolute inset-x-0 bottom-0 p-3.5 md:p-6', white ? 'text-white' : 'text-foreground')}>
        <p lang="en" aria-hidden="true" className="font-latin text-[clamp(2rem,5.4vw,5rem)] leading-none font-extralight tracking-[-0.04em]">{color.english}</p>
        <Button
          type="button"
          variant="plain"
          size="none"
          aria-pressed={kept}
          disabled={!kept && tray.full}
          onClick={() => tray.toggle(color)}
          className={cn('pointer-events-auto mt-3 flex h-11 items-center gap-1.5 border px-3 text-label font-medium md:mt-5 md:px-4', white ? 'border-white/70' : 'border-foreground/60', kept && (white ? 'bg-white text-foreground' : 'bg-foreground text-background'))}
        >
          {kept ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}<span>{color.name}</span><span className="max-sm:sr-only">{kept ? '담음' : '담기'}</span>
        </Button>
      </div>
    </div>
  )
}

/** 걸어 둔 천 다발. 고른 천은 아래로 길게 내려온다. 반대쪽에 댄 천에는 점을 찍는다. */
function Rack({ colors, value, other, label, onChange }: { colors: Color[]; value: Color; other: Color; label: string; onChange(color: Color): void }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-4 grid grid-cols-9 gap-x-px gap-y-2">
      {colors.map((color) => {
        const on = color.id === value.id
        return (
          <Button key={color.id} type="button" role="radio" variant="plain" size="none" aria-checked={on} aria-label={color.name} title={color.name} onClick={() => onChange(color)} className="group flex h-17 w-full items-start active:scale-100">
            <span style={{ backgroundColor: color.hex }} className={cn('flex w-full items-end justify-center pb-1.5 transition-[height] duration-slow ease-out', on ? 'h-17' : 'h-12 group-hover:h-14')}>
              {color.id === other.id ? <span className={cn('size-1 rounded-full', inkOn(color.hex) === 'white' ? 'bg-white' : 'bg-foreground')} /> : null}
            </span>
          </Button>
        )
      })}
    </div>
  )
}

function Pairs({ studio, compare, onPick }: { studio: Studio; compare: Compare; onPick(left: Color, right: Color): void }) {
  const find = (id: string) => studio.colors.find((color) => color.id === id)
  const pairs = studio.pairs.flatMap(({ leftId, rightId, line }) => {
    const [left, right] = [find(leftId), find(rightId)]
    return left && right ? [{ left, right, line }] : []
  })
  if (!pairs.length) return null
  return (
    <div className="mt-10 lg:mt-8">
      <h3 className="text-label font-medium">추천 비교 색상</h3>
      <ul className="no-scrollbar -mx-5 mt-3 flex snap-x gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10 lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:px-0">
        {pairs.map(({ left, right, line }) => {
          const on = left.id === compare.left.id && right.id === compare.right.id
          return (
            <li key={left.id + right.id} className="w-56 shrink-0 snap-start scroll-ml-5 lg:w-auto">
              <Button type="button" variant="plain" size="none" aria-pressed={on} onClick={() => onPick(left, right)} className="group flex h-full w-full flex-col items-stretch justify-start text-left whitespace-normal">
                <span aria-hidden="true" className="grid h-13 w-full grid-cols-2"><span style={{ backgroundColor: left.hex }} /><span style={{ backgroundColor: right.hex }} /></span>
                <span className={cn('mt-2.5 block text-body font-medium underline-offset-[6px] group-hover:underline', on && 'underline decoration-1')}>{left.name}, {right.name}</span>
                <span className="mt-0.5 block text-label font-normal text-pretty text-muted-foreground">{line}</span>
              </Button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
