import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Courses from '../../../src/services/app/page/courses'

const meta = {
  id: 'app-courses',
  title: '사용자/코스와 가격',
  component: Courses,
  parameters: { nextjs: { navigation: { pathname: '/courses' } } },
} satisfies Meta<typeof Courses>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
