import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import Compare from '../../../src/services/app/page/compare'

const at = (query: Record<string, string>) => ({ nextjs: { navigation: { pathname: '/compare', query } } })
const meta = {
  id: 'app-compare',
  title: '사용자/두 색 대 보기',
  component: Compare,
  parameters: at({}),
} satisfies Meta<typeof Compare>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Changed: Story = { name: '색과 얼굴을 바꿈', parameters: at({ left: 'butter', right: 'sky', face: 'deep' }) }
export const Kept: Story = {
  name: '색을 담음',
  parameters: at({ left: 'coral', right: 'rose' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '산호 담기' }))
    await expect(await canvas.findByRole('button', { name: '산호 빼기' })).toBeVisible()
  },
}
