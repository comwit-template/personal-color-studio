import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Consultants from '../../../src/services/app/page/consultants'

const meta = {
  id: 'app-consultants',
  title: '사용자/진단사',
  component: Consultants,
  parameters: { nextjs: { navigation: { pathname: '/consultants' } } },
} satisfies Meta<typeof Consultants>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
