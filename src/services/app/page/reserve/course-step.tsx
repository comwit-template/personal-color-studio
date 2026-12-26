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
      <h1 className={pageTitle}>진단 코스 선택</h1>
      {asked ? (
        <p className="mt-3 text-body text-soft-foreground">
          {asked.name} 진단사가 맡는 코스입니다.{' '}
          <Button type="button" variant="plain" size="none" onClick={() => go({ consultant: null, day: null, at: null })} className="inline text-body underline decoration-border-strong underline-offset-4 hover:decoration-current">모두 보기</Button>
        </p>
      ) : null}
      <div className="mt-8 md:mt-12">
        <CoursePicker studio={studio} only={asked?.courseIds} value={courseIds} onChange={(courses) => go({ courses, at: null })} />
        {!draft.work && courseIds.length ? <p className="mt-5 text-body text-soft-foreground">추가 옵션은 1인 또는 2인 코스와 함께 선택해 주세요.</p> : null}
        {draft.work && !draft.able.length ? <p role="alert" className="mt-5 text-body text-destructive">선택한 항목을 모두 담당할 진단사가 없습니다. 추가 옵션을 조정해 주세요.</p> : null}
      </div>
      <section className="mt-12 max-w-md">
        <TraySlots tray={tray} />
        <p className="mt-3 text-label text-pretty text-muted-foreground">{tray.colors.length ? '진단할 때 담아 둔 색부터 비교합니다.' : '진단할 때 비교하고 싶은 색이 있다면 최대 5개까지 담을 수 있습니다.'}</p>
        <Link href="/compare" className={cn(textLink, 'mt-1')}>두 색 비교</Link>
      </section>
    </>
  )
}
