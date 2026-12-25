'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = studio
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto bg-foreground text-background/75">
      <div className={cn(container, 'grid gap-10 pt-14 pb-10 md:grid-cols-[1.4fr_1fr_auto] md:gap-16 md:pt-20')}>
        <p aria-hidden="true" className="font-latin text-[2.75rem] leading-none font-extralight tracking-[-0.04em] text-background md:text-[4.5rem]">{studio.name}</p>
        <address className="space-y-1 text-label not-italic">
          <p className="mb-3 text-body text-background">{studio.koreanName}</p>
          <p>{location.address}</p>
          <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
          {contact.email ? <p>{contact.email}</p> : null}
          {contact.instagram ? <p><Link href={contact.instagram} prefetch={false} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">인스타그램</Link></p> : null}
          {facts.length ? <p>{facts.join(' · ')}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-2 gap-x-10 text-label md:block">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="inline-flex min-h-10 items-center underline-offset-4 hover:text-background hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption md:col-span-3">견본 사이트예요. 스튜디오와 진단사, 가격, 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
    </footer>
  )
}
