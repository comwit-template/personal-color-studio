'use client'

import Link from 'next/link'
import { clockLabel, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { spanLabel, won, type Booking, type Studio } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, Guides, pageTitle, Swatches } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '스튜디오에서 확인하고 있어요. 확정하면 적어 주신 번호로 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '맨얼굴로 편하게 오세요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '진단을 마쳤어요', text: '색을 고르다 궁금한 것이 있으면 전화로 물어봐 주세요.' },
}

export function BookingCard({ booking: item, studio }: { booking: Booking; studio: Studio }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ['코스', item.courses.join(' + ')],
    ['걸리는 시간', spanLabel(item.minutes)],
    ['진단사', item.consultantName],
    ['가격', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', studio.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        <p className={cn('mt-8 text-[1.5rem] leading-snug font-extralight tracking-[-0.04em] tabular-nums md:text-[3rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}</p>
        {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
        <dl className="mt-7 border-t border-foreground">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${studio.contact.phone}`} className="tabular-nums underline underline-offset-4">{studio.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {item.colors.length ? (
          <div className="mb-12">
            <h2 className="text-title-md font-medium">먼저 꺼내 놓을 색</h2>
            <Swatches colors={item.colors} className="mt-4" />
          </div>
        ) : null}
        <h2 className="text-title-md font-medium">오시기 전에</h2>
        <Guides rows={studio.guides} className="mt-4" />
      </aside>
    </div>
  )
}
