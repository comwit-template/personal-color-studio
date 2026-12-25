import type { ConsultantInput } from '@/lib/studio'

export type AdminConsultant = ConsultantInput & { id: string }

export interface AdminConsultantAPI {
  /** 숨긴 진단사까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminConsultant[]>
  /** id 가 null 이면 새 진단사를 맨 뒤에 만든다. */
  save: (id: string | null, consultant: ConsultantInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
