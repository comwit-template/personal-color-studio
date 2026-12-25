'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { studioSchema, questionsSchema, type Studio } from '@/lib/studio'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { StudioContent, EditedQuestion } from '@/services/admin/state/studio'
import { ColorSection, SceneFields } from './color-section'
import { CourseSection } from './course-section'
import { BookingSection, HoursSection } from './hours-section'
import { MapPicker } from './map-picker'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', courses: '코스와 가격', priceNote: '코스와 가격', colors: '천의 색', pairs: '차이가 잘 보이는 짝', faces: '견본 얼굴', process: '진단 과정', result: '받아 가는 것', notes: '안내',
  space: '공간 사진', hours: '영업시간과 쉬는 날', booking: '예약 받기', guides: '오시기 전에', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function StudioForm({ initial, busy, onSave }: { initial: StudioContent; busy: boolean; onSave(content: StudioContent): Promise<void> }) {
  const [studio, setStudio] = useState(initial.studio)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Studio>) => {
    setError(null)
    setStudio((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Studio[K]>) => {
    setError(null)
    setStudio((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = studioSchema.safeParse(studio)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ studio: parsed.data, questions: asked.data })
  }

  const firstHex = studio.colors.find(({ id }) => id === studio.hero.colorIds[0])?.hex ?? '#c41f2b'
  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={studio.name} helperText="왼쪽 위에 작게 보여요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={studio.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <div className="sm:col-span-2"><TextInput label="첫 화면 글" value={studio.hero.text} onChange={(text) => set('hero', { text })} /></div>
          <div className="sm:col-span-2"><ColorOrder studio={studio} onChange={(colorIds) => set('hero', { colorIds })} /></div>
          <SceneFields name="넓은 화면 (가로 16:9)" scene={studio.hero.scene} hex={firstHex} onChange={(scene) => set('hero', { scene })} />
          <SceneFields name="휴대폰 (세로 9:16)" scene={studio.hero.mobileScene} hex={firstHex} onChange={(mobileScene) => set('hero', { mobileScene })} />
        </div>
      </AdminSection>

      <HoursSection hours={studio.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={studio.booking} onChange={(change) => set('booking', change)} />
      <CourseSection studio={studio} onChange={put} />
      <ColorSection studio={studio} onChange={put} />

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="공간 사진" description="오시는 길 화면의 아래에 보여요.">
        <RowsEditor rows={studio.space} noun="사진" blank={() => ({ name: '', text: '', image: studio.location.image })} onChange={(space) => put({ space })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2)" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="오시기 전에">
        <Guides rows={studio.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={studio.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={studio.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <div className="flex flex-wrap gap-8">
          <ImageField label="약도 (가로 3:2)" image={studio.location.map} onChange={(map) => map && set('location', { map })} />
          <ImageField label="입구 사진 (가로 3:2)" image={studio.location.image} onChange={(image) => image && set('location', { image })} />
        </div>
        <MapPicker location={studio.location} onMove={(spot) => set('location', spot)} />
        <Guides rows={studio.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 스튜디오 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={studio.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={studio.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={studio.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={studio.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
          <TextInput label="인스타그램 주소" value={studio.contact.instagram} placeholder="https://" onChange={(instagram) => set('contact', { instagram })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Studio['guides']; noun: string; onChange(rows: Studio['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}

/** 첫 화면에서 차례로 바뀌는 색. 고른 차례가 바뀌는 차례다. */
function ColorOrder({ studio, onChange }: { studio: Studio; onChange(ids: string[]): void }) {
  const { colorIds } = studio.hero
  return (
    <div role="group" aria-label="첫 화면의 색" className="space-y-2.5">
      <p className="text-label font-semibold">첫 화면의 색</p>
      <p className="text-body-sm text-muted-foreground">누른 차례대로 천이 바뀌어요. 여섯 개까지 고를 수 있어요.</p>
      <div className="flex flex-wrap gap-2">
        {studio.colors.filter(({ name }) => name).map(({ id, name }) => {
          const at = colorIds.indexOf(id)
          return <Chip key={id} variant="outline" selected={at >= 0} aria-pressed={at >= 0} onClick={() => onChange(at >= 0 ? colorIds.filter((other) => other !== id) : [...colorIds, id])} className="h-10 px-4">{at >= 0 ? `${at + 1}. ${name}` : name}</Chip>
        })}
      </div>
    </div>
  )
}
