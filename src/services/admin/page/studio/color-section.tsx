'use client'

import type { Color, Face, Scene, Studio } from '@/lib/studio'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import { Drape } from '@/services/app/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

function PickColor({ label, colors, value, onChange }: { label: string; colors: Color[]; value: string; onChange(id: string): void }) {
  return <PickChips label={label} options={colors.map(({ name }) => name)} value={colors.find(({ id }) => id === value)?.name ?? ''} onChange={(name) => onChange(colors.find((color) => color.name === name)!.id)} />
}
const Swatch = ({ hex }: { hex: string }) => <span aria-hidden="true" style={{ backgroundColor: hex }} className="h-11 w-11 shrink-0 ring-1 ring-foreground/10 ring-inset" />
const isHex = (hex: string) => /^#[0-9a-f]{6}$/i.test(hex)

/** 얼굴 사진과 천 사진 한 벌. 둘은 크기가 같아야 겹친다. */
export function SceneFields({ name, scene, hex, onChange }: { name: string; scene: Scene; hex: string; onChange(scene: Scene): void }) {
  const wide = scene.image.width > scene.image.height
  return (
    <div className="grid gap-5 sm:col-span-2 sm:grid-cols-[1fr_auto]">
      <div className="space-y-5">
        <ImageField label={`${name} 얼굴 사진`} image={scene.image} onChange={(image) => image && onChange({ ...scene, image })} />
        <ImageField label={`${name} 천 사진 (천만 남기고 투명하게)`} image={scene.cloth} onChange={(cloth) => cloth && onChange({ ...scene, cloth })} />
      </div>
      <Drape scene={scene} hex={hex} alt="천을 겹친 모습" className={wide ? 'aspect-video w-full sm:w-80' : 'aspect-[4/5] w-44'} />
    </div>
  )
}

/** 대 볼 천의 색과 짝, 얼굴. 첫 화면과 두 색 대 보기, 예약이 모두 이 목록을 쓴다. */
export function ColorSection({ studio, onChange }: { studio: Studio; onChange(change: Partial<Studio>): void }) {
  const { colors, faces, pairs } = studio
  const named = colors.filter(({ name }) => name)
  return (
    <>
      <AdminSection title="천의 색" description="두 색 대 보기에서 고르는 색이에요. 색 번호는 #c41f2b 처럼 적어 주세요. 천 사진은 그대로 두고 색만 바꿔 입혀요.">
        <RowsEditor rows={colors} noun="색" blank={(): Color => ({ id: newId(), name: '', english: '', hex: '#b9a7a0' })} onChange={(rows) => onChange({ colors: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="영어 이름" value={row.english} onChange={(english) => change({ english })} />
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1"><TextInput label="색 번호" value={row.hex} onChange={(hex) => change({ hex: hex.trim() })} /></div>
                <Swatch hex={row.hex} />
              </div>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="차이가 잘 보이는 짝" description="두 색 대 보기 아래에 보여요. 첫 번째 짝이 처음 열리는 모습이에요.">
        <RowsEditor rows={pairs} noun="짝" blank={() => ({ leftId: named[0]?.id ?? '', rightId: named[1]?.id ?? '', line: '' })} onChange={(rows) => onChange({ pairs: rows })}>
          {(row, change) => (
            <>
              <PickColor label="왼쪽" colors={named} value={row.leftId} onChange={(leftId) => change({ leftId })} />
              <PickColor label="오른쪽" colors={named} value={row.rightId} onChange={(rightId) => change({ rightId })} />
              <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} /></div>
            </>
          )}
        </RowsEditor>
        <TextInput label="화면 색 안내" multiline value={studio.notes.screen} onChange={(screen) => onChange({ notes: { ...studio.notes, screen } })} />
      </AdminSection>

      <AdminSection title="견본 얼굴" description="세로 4:5 사진이에요. 초록 천을 두르고 찍은 사진을 AI에게 주면 얼굴과 천 두 장으로 나눠 줘요.">
        <RowsEditor rows={faces} noun="얼굴" blank={(): Face => ({ ...faces[0], id: newId(), name: '' })} onChange={(rows) => onChange({ faces: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1"><TextInput label="고르는 단추의 피부색" value={row.hex} onChange={(hex) => change({ hex: hex.trim() })} /></div>
                <Swatch hex={row.hex} />
              </div>
              <SceneFields name="" scene={row.scene} hex={colors.find(({ hex }) => isHex(hex))?.hex ?? '#c41f2b'} onChange={(scene) => change({ scene })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
