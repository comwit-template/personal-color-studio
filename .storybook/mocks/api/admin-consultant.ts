import { fn } from 'storybook/test'
import type { AdminConsultantAPI } from '../../../src/services/admin/api/consultant'
import { data } from './admin-data'

export const adminConsultant = {
  findAll: fn<AdminConsultantAPI['findAll']>(async () => structuredClone(data.consultants)),
  save: fn<AdminConsultantAPI['save']>(async (id, consultant) => {
    if (id) data.consultants = data.consultants.map((item) => (item.id === id ? { ...consultant, id } : item))
    else data.consultants.push({ ...consultant, id: `consultant-${data.consultants.length}` })
  }),
  reorder: fn<AdminConsultantAPI['reorder']>(async (ids) => {
    data.consultants.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminConsultantAPI
