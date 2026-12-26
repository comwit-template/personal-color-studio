'use client'

import { useState } from 'react'
import { readCompare } from '@/lib/studio'
import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { bigTitle, CompareStudio, container } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'
import { CourseSection } from './course-section'
import { Hero } from './hero'
import { ProcessSection } from './process-section'
import { VisitSection } from './visit-section'

export default function Home() {
  const view = useStudio((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { studio, consultants } = view
  return (
    <>
      <Hero studio={studio} />
      <CourseSection studio={studio} />
      <TwoColors studio={studio} />
      <ProcessSection studio={studio} />
      <VisitSection studio={studio} consultants={consultants} />
    </>
  )
}

function TwoColors({ studio }: { studio: Studio }) {
  const [compare, setCompare] = useState(() => readCompare(studio, new URLSearchParams()))
  return (
    <section id="compare" className={cn(container, 'scroll-mt-4 pt-16 md:pt-32')}>
      <CompareStudio studio={studio} compare={compare} onChange={setCompare}>
        <h2 className={cn(bigTitle, 'max-lg:mb-7')}>{'같은 얼굴에\n두 색을 나란히'}</h2>
      </CompareStudio>
    </section>
  )
}
