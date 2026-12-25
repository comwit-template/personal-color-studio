import type { Query } from '@comwit/state'
import type { ConsultantInput } from '@/lib/studio'
import type { AdminConsultant } from '@/services/admin/api/consultant'

export type { AdminConsultant } from '@/services/admin/api/consultant'
export type AdminConsultantState = { consultants: Query<AdminConsultant[]>; busy: boolean }
export type AdminConsultantActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, consultant: ConsultantInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
