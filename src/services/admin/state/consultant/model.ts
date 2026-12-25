import { model, query } from '@comwit/state'
import { adminConsultant, type AdminConsultant } from '@/services/admin/api/consultant'
import type { AdminConsultantState } from './types'

export const consultant = model<AdminConsultantState>({
  consultants: query<AdminConsultant[]>({ initialData: [], queryFn: () => adminConsultant.findAll() }),
  busy: false,
})
