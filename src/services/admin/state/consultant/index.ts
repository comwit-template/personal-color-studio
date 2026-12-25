'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { consultant } from './model'
import type { AdminConsultantActions, AdminConsultantState } from './types'

export const useAdminConsultant = create<AdminConsultantState, AdminConsultantActions>(consultant, { actions: [manageActions] })
