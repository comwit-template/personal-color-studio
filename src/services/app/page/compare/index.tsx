'use client'

import { useSearchParams } from 'next/navigation'
import { compareQuery, readCompare, type Compare } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { CompareStudio, container, pageTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 대 본 두 색과 얼굴을 주소에 둔다. 새로 고쳐도 남고, 주소를 보내면 같은 모습이 열린다. */
export default function ComparePage() {
  const params = useSearchParams()
  const view = useStudio((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const change = (next: Compare) => window.history.replaceState(null, '', `?${compareQuery(next)}`)
  return (
    <div className={cn(container, 'pb-20 md:pt-4 md:pb-32')}>
      <CompareStudio studio={view.studio} compare={readCompare(view.studio, params)} onChange={change}>
        <h1 className={cn(pageTitle, 'max-lg:sr-only')}>두 색 대 보기</h1>
      </CompareStudio>
    </div>
  )
}
