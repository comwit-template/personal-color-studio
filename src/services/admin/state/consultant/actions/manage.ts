import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { ConsultantInput } from '@/lib/studio'
import { adminConsultant } from '@/services/admin/api/consultant'
import { toastError } from '../../reason'
import { consultant } from '../model'
import type { AdminConsultantActions } from '../types'

export const manageActions = action<AdminConsultantActions>(({ state }) => {
  class ManageActions {
    private model = state(consultant)

    async save(id: string | null, input: ConsultantInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminConsultant.save(id, input)
        await this.model.consultants.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminConsultant.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.consultants.refetch()
    }
  }
  return new ManageActions()
})
