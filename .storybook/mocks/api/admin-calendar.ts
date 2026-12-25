import { fn } from 'storybook/test'
import { daysFrom } from '../../../src/lib/booking'
import { openRange } from '../../../src/lib/studio'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data, sheetOf } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({
    now: data.now,
    ...openRange(data.studio.studio),
    consultants: data.consultants.map((consultant) => ({ id: consultant.id, name: consultant.name, active: consultant.active, days: daysFrom(from, to).map((day) => sheetOf(consultant, day)) })),
  })),
  block: fn<AdminCalendarAPI['block']>(async ({ days, ...block }) => {
    data.blocks.push(...days.map((day) => ({ ...block, day, id: `${block.consultantId}${day}${block.from}` })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (ids) => {
    data.blocks = data.blocks.filter(({ id }) => !ids.includes(id))
  }),
} satisfies AdminCalendarAPI
