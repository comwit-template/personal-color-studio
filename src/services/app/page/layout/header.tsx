'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}

/** 왼쪽 위에 아주 작은 이름, 오른쪽에 메뉴. 홈에서는 벽 위에 그대로 얹는다. */
export function Header({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  const moved = useSyncExternalStore(onScroll, () => scrollY > 24, () => false)
  const item = (href: string, label: string, className?: string) => (
    <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} className={cn('flex min-h-11 items-center text-label whitespace-nowrap underline-offset-8 hover:underline', pathname === href && 'underline decoration-1', focusRing, className)}>{label}</Link>
  )
  return (
    <header className={cn('sticky top-0 z-sticky transition-colors duration-base', moved && 'bg-background')}>
      <div className={cn(container, 'flex h-15 items-center justify-between gap-6 md:h-18')}>
        <Link href="/" aria-label={`${studio.name} ${studio.koreanName} 첫 화면`} className={cn('flex min-h-11 items-center font-latin text-[0.9375rem] leading-none font-medium tracking-[-0.01em] whitespace-nowrap', focusRing)}>{studio.name}</Link>
        <div className="flex items-center gap-5 lg:gap-9">
          <nav aria-label="주요 메뉴" className="flex gap-5 max-md:hidden lg:gap-9">{menu.map(({ href, label }) => item(href, label, href === '/location' ? 'max-lg:hidden' : undefined))}</nav>
          {item('/location', '오시는 길', 'md:hidden')}
          {item('/booking', '예약 확인')}
          <Link href="/reserve" className={cn('flex h-10 items-center bg-foreground px-5 text-label font-medium text-background transition-colors hover:bg-primary-strong max-md:hidden', focusRing)}>예약</Link>
        </div>
      </div>
    </header>
  )
}
