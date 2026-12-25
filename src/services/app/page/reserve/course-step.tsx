'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { CoursePicker, pageTitle, textLink, TraySlots, type Tray } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function CourseStep({ studio, draft, tray }: { studio: Studio; draft: Draft; tray: Tray }) {
  const { asked, courseIds, go } = draft
  return (
    <>
      <h1 className={pageTitle}>어떤 진단을 받을까요?</h1>
      {asked ? (
        <p className="mt-3 text-body text-soft-foreground">
          {asked.name} 님이 맡는 코스만 보여요.{' '}
          <Button type="button" variant="plain" size="none" onClick={() => go({ consultant: null, day: null, at: null })} className="inline text-body underline decoration-border-strong underline-offset-4 hover:decoration-current">모두 보기</Button>
        </p>
      ) : null}
      <div className="mt-8 md:mt-12">
        <CoursePicker studio={studio} only={asked?.courseIds} value={courseIds} onChange={(courses) => go({ courses, at: null })} />
        {!draft.work && courseIds.length ? <p className="mt-5 text-body text-soft-foreground">더하기는 진단과 함께 받을 수 있어요. 혼자나 둘이에서 하나를 골라 주세요.</p> : null}
        {draft.work && !draft.able.length ? <p role="alert" className="mt-5 text-body text-destructive">한 분이 이어서 할 수 없는 조합이에요. 하나를 빼 주세요.</p> : null}
      </div>
      <section className="mt-12 max-w-md">
        <TraySlots tray={tray} />
        <p className="mt-3 text-label text-pretty text-muted-foreground">{tray.colors.length ? '진단하는 날 이 색부터 꺼내 놓을게요.' : '담지 않아도 예약할 수 있어요. 궁금한 색이 있으면 먼저 대 보고 담아 주세요.'}</p>
        <Link href="/compare" className={cn(textLink, 'mt-1')}>두 색 대 보기</Link>
      </section>
    </>
  )
}
