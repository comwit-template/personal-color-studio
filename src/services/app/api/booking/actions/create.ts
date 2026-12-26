'use server'

import { addDays, momentOf, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, canDo, colorsOf, readAnswers, workOf } from '@/lib/studio'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, studioAction, presentBooking, presentConsultantInput, readStudio, readSheets, visitLines } from '@/server/studio'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  studioAction(async () => {
    const { consultantId, courseIds, colorIds, day, start, minutes, price, agreed: _agreed, answers, ...person } = bookingSchema.parse(request)
    const [studio, resource, questions] = await Promise.all([
      readStudio(),
      resourceRepository.findById(consultantId),
      questionRepository.findAll(),
    ])
    const work = workOf(studio, courseIds)
    if (!resource?.active || resource.unit !== 'time' || !work || !canDo(presentConsultantInput(resource, []), work))
      throw new ActionError('현재 신청을 받지 않는 코스입니다. 다시 선택해 주세요.')
    // 시간과 값은 늘 서버에서 다시 더한다. 손님이 본 것과 다르면 받지 않는다.
    if (work.minutes !== minutes || work.price !== price) throw new ActionError('소요 시간이나 금액이 변경되었습니다. 코스와 시간을 다시 확인해 주세요.')

    const { now, until } = bookableRange(studio)
    const sheet = day >= now.day && day < until ? (await readSheets(studio, [consultantId], day, addDays(day, 1))).get(consultantId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, studio.booking, now)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 추가 신청을 받기 어렵습니다. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: consultantId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes + studio.booking.buffer),
      people: work.people,
      answers: JSON.stringify(read.answers),
      lines: visitLines(work, colorsOf(studio, colorIds)),
      total: work.price,
    })
    if (!id) throw new ActionError('방금 다른 분이 같은 시간에 신청했습니다. 다른 시간을 선택해 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
