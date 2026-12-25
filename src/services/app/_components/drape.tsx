'use client'

import { useId, useState } from 'react'
import type { ImageAsset } from '@/lib/image'
import { clothTables, type Scene } from '@/lib/studio'
import { cn } from '@/lib/utils'

const WIDE = '(min-width: 768px)'

/**
 * 얼굴 사진 위에 천 한 장을 겹치고 천에만 색을 입힌다. 얼굴 사진은 다시 그리지 않으므로 색을 바꿔도 피부와 빛이 그대로다.
 * 두 사진은 크기와 자르는 자리(`--at`)가 같아서 화면 크기가 바뀌어도 어긋나지 않는다.
 * 색이 바뀌면 새 천이 위에서 쏟아져 앞의 천을 덮는다. 빠르게 여러 번 바꿔도 맨얼굴이 비치지 않게
 * 다 내려온 천은 위의 천이 다 내려올 때까지 걷지 않는다.
 */
export function Drape({ scene, mobileScene, hex, alt, eager, className }: { scene: Scene; mobileScene?: Scene; hex: string; alt: string; eager?: boolean; className?: string }) {
  const id = useId().replaceAll(/\W/g, '')
  const [layers, setLayers] = useState([{ turn: 0, hex }])
  const last = layers.at(-1)!
  if (last.hex !== hex) setLayers([layers[0], ...layers.slice(1).slice(-3), { turn: last.turn + 1, hex }])
  const landed = (turn: number) => setLayers((now) => now.filter((layer) => layer.turn >= turn))
  return (
    <div className={cn('relative isolate overflow-hidden bg-background', className)}>
      <Shot image={scene.image} mobileImage={mobileScene?.image} alt={alt} eager={eager} />
      {layers.map(({ turn, hex: tone }) => (
        <div key={turn} data-cloth className={cn('absolute inset-0', turn > 0 && 'fall')} onAnimationEnd={() => landed(turn)}>
          <Tint id={`${id}${turn}`} hex={tone} />
          <Shot image={scene.cloth} mobileImage={mobileScene?.cloth} alt="" eager={eager} filter={`url(#${id}${turn})`} />
        </div>
      ))}
    </div>
  )
}

function Shot({ image, mobileImage, alt, eager, filter }: { image: ImageAsset; mobileImage?: ImageAsset; alt: string; eager?: boolean; filter?: string }) {
  return (
    <picture>
      {mobileImage ? <source media={WIDE} srcSet={image.url} width={image.width} height={image.height} /> : null}
      <img
        src={(mobileImage ?? image).url}
        width={(mobileImage ?? image).width}
        height={(mobileImage ?? image).height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        style={filter ? { filter } : undefined}
        className="absolute inset-0 size-full object-cover [object-position:var(--at,50%_20%)]"
      />
    </picture>
  )
}

/** 천의 밝기를 고른 색의 어두운 곳부터 빛나는 곳까지로 옮긴다. */
function Tint({ id, hex }: { id: string; hex: string }) {
  const [red, green, blue] = clothTables(hex)
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={red} />
          <feFuncG type="table" tableValues={green} />
          <feFuncB type="table" tableValues={blue} />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}
