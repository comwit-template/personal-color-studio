import { Skeleton } from '@/lib/components/ui/skeleton'
import { container } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 제목 아래에 세로로 긴 면 두 개가 놓인다. */
export function PageBones() {
  return (
    <div className={container + ' pt-24 pb-24 md:pt-36'} aria-hidden="true">
      <Skeleton className="h-10 w-56 md:h-16 md:w-96" />
      <div className="mt-10 grid grid-cols-2 gap-1 md:mt-16">
        {[0, 1].map((index) => <Skeleton key={index} className="aspect-[5/8] w-full md:aspect-[4/3]" />)}
      </div>
    </div>
  )
}
