'use client'

import Link from 'next/link'
import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { bigTitle, container, Photo, Picture, textLink } from '@/services/app/_components'

/** 천 다발 사진과 진단 차례 */
export function ProcessSection({ studio }: { studio: Studio }) {
  const { title, text, image, mobileImage, steps } = studio.process
  return (
    <section className="pt-24 md:pt-44">
      <Picture image={image} mobileImage={mobileImage} alt="가로대에 나란히 걸어 둔 색 천" className="aspect-[4/5] w-full md:aspect-[21/9]" />
      <div className={cn(container, 'grid gap-12 pt-10 md:grid-cols-[1fr_1.35fr] md:gap-20 md:pt-20')}>
        <div className="self-start md:sticky md:top-28">
          <h2 className={bigTitle}>{title}</h2>
          {text ? <p className="mt-5 max-w-md text-body text-pretty text-soft-foreground md:mt-8">{text}</p> : null}
          <Link href="/process" className={cn(textLink, 'mt-4')}>진단 과정 자세히 보기</Link>
        </div>
        <ol className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14">
          {steps.map((step) => (
            <li key={step.title}>
              <Photo image={step.image} alt="" sizes="(min-width: 768px) 26vw, 46vw" className="aspect-square w-full" />
              <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3"><span className="text-body font-medium md:text-title-sm">{step.title}</span>{step.minutes ? <span className="text-label text-muted-foreground tabular-nums">{step.minutes}분</span> : null}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
