import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Process from '../../../src/services/app/page/process'

const meta = {
  id: 'app-process',
  title: '사용자/진단 과정',
  component: Process,
  parameters: { nextjs: { navigation: { pathname: '/process' } } },
} satisfies Meta<typeof Process>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
