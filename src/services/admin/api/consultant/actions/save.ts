'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { consultantSchema } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, studioAction, readStudio, recordId, toResource } from '@/server/studio'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminConsultantAPI } from '../types'

const _save: AdminConsultantAPI['save'] = (id, consultant) =>
  studioAction(async () => {
    await requireAdmin()
    const parsed = consultantSchema.parse(consultant)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const consultantId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), consultantId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 진단사예요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readStudio()
      const before = (await resourceRepository.findRates([consultantId])).get(consultantId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(consultantId, input, rates))) throw new ActionError('진단사를 찾지 못했어요.')
  })

export const save = createAction(_save)
