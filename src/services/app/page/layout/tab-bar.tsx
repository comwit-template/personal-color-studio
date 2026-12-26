'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '홈' },
  { href: '/compare', label: '색 비교' },
  { href: '/courses', label: '코스' },
  { href: '/consultants', label: '진단사' },
  { href: '/reserve', label: '예약' },
]

/** 휴대폰의 아래 탭. 높이는 globals.css 의 .hero 와 맞춘다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] bg-foreground md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar bg-popover pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid h-14 grid-cols-5">
          {tabs.map(({ href, label }) => {
            const current = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('flex h-full items-center justify-center text-label', href === '/reserve' ? 'bg-foreground font-medium text-background' : current ? 'font-semibold underline decoration-1 underline-offset-8' : 'text-muted-foreground')}>{label}</Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
