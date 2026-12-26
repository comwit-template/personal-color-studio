'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { consultantSchema, type ConsultantInput } from '@/lib/studio'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, RowsEditor, TextInput } from '@/services/admin/_components'
import { useAdminStudio } from '@/services/admin/state/studio'
import { useAdminConsultant } from '@/services/admin/state/consultant'

export function ConsultantForm({ id, initial, onClose }: { id: string | null; initial: ConsultantInput; onClose(): void }) {
  const admin = useAdminConsultant((state) => ({ busy: state.busy, actions: state.actions }))
  const studio = useAdminStudio((state) => ({ content: state.content.load() }))
  const info = studio.content.data?.studio
  const [consultant, setConsultant] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<ConsultantInput>) => {
    setErrors({})
    setConsultant((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    // 스튜디오 정보에서 지운 코스는 저장할 때 함께 뺀다.
    const known = (ids: string[], list?: { id: string }[]) => (list ? ids.filter((item) => list.some((other) => other.id === item)) : ids)
    const value = { ...consultant, courseIds: known(consultant.courseIds, info?.courses) }
    const found = fieldErrors(consultantSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={consultant.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="직함" value={consultant.role} onChange={(role) => set({ role })} error={errors.role} />
          <div className="sm:col-span-2"><TextInput label="한 줄 소개" value={consultant.line} onChange={(line) => set({ line })} error={errors.line} /></div>
        </div>
        <Picks label="맡는 코스" items={info?.courses ?? []} value={consultant.courseIds} error={errors.courseIds} onChange={(courseIds) => set({ courseIds })} />
        <TextInput label="소개" multiline value={consultant.about} onChange={(about) => set({ about })} error={errors.about} />
        <ImageField label="사진 (세로 4:5)" image={consultant.image} removable onChange={(image) => set({ image })} />
        <div>
          <p className="text-label font-semibold">자격</p>
          <p className="mt-1 mb-3 text-body-sm text-muted-foreground">실제로 딴 것만 이름과 발급한 곳을 함께 적어 주세요.</p>
          <RowsEditor rows={consultant.certificates} noun="자격" blank={() => ({ name: '', issuer: '' })} onChange={(certificates) => set({ certificates })}>
            {(row, change) => (
              <>
                <TextInput label="자격 이름" value={row.name} onChange={(name) => change({ name })} />
                <TextInput label="발급한 곳" value={row.issuer} onChange={(issuer) => change({ issuer })} />
              </>
            )}
          </RowsEditor>
        </div>
        <fieldset>
          <legend className="text-label font-semibold">일하는 시간</legend>
          <p className="mt-1 text-body-sm text-muted-foreground">스튜디오가 쉬는 날은 저절로 빠져요. 하루만 쉴 때는 시간 막기에서 정해 주세요.</p>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => {
              const hour = consultant.week[day]
              const change = (next: Partial<typeof hour>) => set({ week: consultant.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
              return (
                <li key={day} className="grid min-h-15 grid-cols-[5.5rem_1fr] items-center gap-3 py-2">
                  <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
                  {hour.open ? (
                    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                      <span aria-hidden="true">–</span>
                      <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                    </span>
                  ) : (
                    <span className="text-label text-muted-foreground">쉬는 날</span>
                  )}
                </li>
              )
            })}
          </ul>
          {errors.week ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.week}</p> : null}
        </fieldset>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={consultant.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}

function Picks({ label, items, value, error, onChange }: { label: string; items: { id: string; name: string }[]; value: string[]; error?: string; onChange(value: string[]): void }) {
  return (
    <div role="group" aria-label={label} className="space-y-2.5">
      <p className="text-label font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map(({ id, name }) => {
          const on = value.includes(id)
          return (
            <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => onChange(on ? value.filter((item) => item !== id) : [...value, id])} className="h-10 px-4">
              {name}
            </Chip>
          )
        })}
      </div>
      {error ? <p role="alert" className="text-caption text-destructive">{error}</p> : null}
    </div>
  )
}
