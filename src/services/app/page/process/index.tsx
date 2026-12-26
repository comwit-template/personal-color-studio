'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { duration, type Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, Guides, pageTitle, Photo, Picture, sectionTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function Process() {
  const view = useStudio((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { studio } = view
  const { title, text, image, mobileImage } = studio.process
  return (
    <div className="pb-24 md:pb-40">
      <div className={cn(container, 'grid gap-5 pt-6 pb-10 md:grid-cols-[1.35fr_1fr] md:items-end md:gap-20 md:pt-14 md:pb-16')}>
        <h1 className={cn(pageTitle, 'whitespace-pre-line')}>{title}</h1>
        {text ? <p className="max-w-md text-body text-pretty text-soft-foreground md:justify-self-end">{text}</p> : null}
      </div>
      <Picture image={image} mobileImage={mobileImage} alt="가로대에 나란히 걸어 둔 색 천" eager className="aspect-[4/5] w-full md:aspect-[21/9]" />
      <Steps studio={studio} />
      <div className={cn(container, 'grid gap-14 pt-20 md:grid-cols-2 md:gap-20 md:pt-32')}>
        <section>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <Guides rows={studio.guides} className="mt-6" />
        </section>
        <section>
          <h2 className={sectionTitle}>진단 결과 활용법</h2>
          <p className="mt-6 border-t border-foreground pt-5 text-body text-pretty text-soft-foreground">{studio.notes.advice}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button asChild className="h-13 px-7 text-body font-medium"><Link href="/reserve">진단 코스 선택</Link></Button>
            <Button asChild variant="outline" className="h-13 px-7 text-body"><Link href="/compare">두 색 비교</Link></Button>
          </div>
        </section>
      </div>
    </div>
  )
}

/** 차례마다 소요 시간만큼 위의 띠가 길어진다. */
function Steps({ studio }: { studio: Studio }) {
  const { steps } = studio.process
  const total = steps.reduce((sum, { minutes }) => sum + minutes, 0)
  return (
    <section className={cn(container, 'pt-16 md:pt-28')}>
      <h2 className={sectionTitle}>{total ? `진단 순서 · ${duration(total)} 기준` : '진단 차례'}</h2>
      {total ? (
        <div aria-hidden="true" className="mt-6 flex gap-1 md:mt-10">
          {steps.map(({ title, minutes }) => (
            <span key={title} style={{ flexGrow: minutes }} className="min-w-0 basis-0"><span className="block h-px bg-foreground" /><span className="mt-2 block text-caption whitespace-nowrap text-muted-foreground tabular-nums">{minutes}분</span></span>
          ))}
        </div>
      ) : null}
      <ol className="mt-8 grid gap-y-10 md:mt-12 md:grid-cols-4 md:gap-x-8">
        {steps.map((step) => (
          <li key={step.title} className="grid grid-cols-[7.5rem_1fr] gap-x-5 md:block">
            <Photo image={step.image} alt="" sizes="(min-width: 768px) 23vw, 120px" className="aspect-square w-full" />
            <div className="md:mt-5">
              <h3 className="text-title-sm font-medium md:text-title-md md:font-normal">{step.title}</h3>
              <p className="mt-1.5 text-body text-pretty text-soft-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
