'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { coursesLabel, duration, won, workOf, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { bigTitle, container, CoursePicker, Guides, pageTitle, Photo } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 줄을 누르면 시간과 값을 더해 준다. 그대로 예약으로 넘어간다. */
export default function Courses() {
  const view = useStudio((state) => ({ view: state.view.suspend() })).view.data
  const [ids, setIds] = useState<string[]>([])
  if (!view) return null
  const { studio } = view
  const work = workOf(studio, ids)
  const href = `/reserve?courses=${ids.join(',')}&step=time`
  return (
    <div className="pb-20 md:pb-36">
      <div className={cn(container, 'pt-6 md:pt-14')}>
        <h1 className={pageTitle}>코스와 가격</h1>
        <div className="grid gap-10 pt-9 md:pt-16 lg:grid-cols-[1fr_20rem] lg:gap-24">
          <CoursePicker studio={studio} value={ids} onChange={setIds} />
          {!work && ids.length > 0 ? <p role="status" className="text-body lg:hidden">추가 옵션은 1인 또는 2인 코스와 함께 선택해 주세요.</p> : null}
          <aside aria-label="고른 코스" aria-live="polite" className="hidden self-start border-t border-foreground pt-5 lg:sticky lg:top-24 lg:block">
            {work ? (
              <>
                <h2 className="text-title-lg font-light tracking-[-0.03em] text-balance">{coursesLabel(work.courses)}</h2>
                <dl className="mt-5 text-body tabular-nums">
                  {[['소요 시간', duration(work.minutes)], ['총 금액', won(work.price)]].map(([name, value]) => (
                    <div key={name} className="flex justify-between border-t border-border py-3"><dt className="text-muted-foreground">{name}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
                <Button asChild className="mt-4 h-14 w-full text-body font-medium"><Link href={href}>날짜·시간 선택</Link></Button>
              </>
            ) : (
              <p className="text-body text-pretty text-soft-foreground">{ids.length ? '추가 옵션은 1인 또는 2인 코스와 함께 선택해 주세요.' : '코스를 선택하면 총 소요 시간과 비용을 계산합니다.'}</p>
            )}
          </aside>
        </div>
      </div>
      <Result studio={studio} />
      {work ? (
        <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-sticky mt-10 flex items-center gap-4 bg-foreground py-2.5 pr-2.5 pl-5 text-background md:bottom-0 md:pl-10 lg:hidden">
          <p className="min-w-0 flex-1 leading-snug tabular-nums">
            <span className="block truncate text-label font-medium">{coursesLabel(work.courses)}</span>
            <span className="block text-label opacity-75">{duration(work.minutes)} · 총 {won(work.price)}</span>
          </p>
          <Button asChild variant="secondary" className="h-12 shrink-0 bg-background px-4 text-body font-medium text-foreground"><Link href={href}>날짜·시간 선택</Link></Button>
        </div>
      ) : null}
    </div>
  )
}

function Result({ studio }: { studio: Studio }) {
  const { title, items, image } = studio.result
  return (
    <section className={cn(container, 'grid gap-10 pt-20 md:grid-cols-[1fr_1.35fr] md:gap-20 md:pt-40')}>
      <Photo image={image} alt="잘 맞은 천을 붙인 색 책자" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5] w-full" />
      <div className="md:self-end">
        <h2 className={bigTitle}>{title}</h2>
        <Guides rows={items} className="mt-8 md:mt-14" />
        <p className="mt-5 max-w-xl text-label text-pretty text-muted-foreground">{studio.notes.advice}</p>
      </div>
    </section>
  )
}
