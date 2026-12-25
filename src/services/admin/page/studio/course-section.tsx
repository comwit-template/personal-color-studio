'use client'

import { KINDS, type Kind, type Studio } from '@/lib/studio'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

/** 코스와 가격, 진단 과정, 받아 가는 것 */
export function CourseSection({ studio, onChange }: { studio: Studio; onChange(change: Partial<Studio>): void }) {
  const { courses, process, result, notes } = studio
  const setProcess = (change: Partial<Studio['process']>) => onChange({ process: { ...process, ...change } })
  const setResult = (change: Partial<Studio['result']>) => onChange({ result: { ...result, ...change } })
  return (
    <>
      <AdminSection title="코스와 가격" description="걸리는 시간만큼 예약표를 비워요. 혼자나 둘이 가운데 하나를 고르고, 더하기는 시간과 값을 더해요.">
        <RowsEditor rows={courses} noun="코스" blank={() => ({ id: crypto.randomUUID().slice(0, 8), name: '', kind: 'one' as Kind, line: '', minutes: 90, price: 0 })} onChange={(rows) => onChange({ courses: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <PickChips label="갈래" options={Object.values(KINDS)} value={KINDS[row.kind]} onChange={(label) => change({ kind: (Object.keys(KINDS) as Kind[]).find((kind) => KINDS[kind] === label)! })} />
              <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} /></div>
              <NumberInput label="걸리는 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <NumberInput label="가격" unit="원" value={row.price} helperText="둘이는 두 분을 더한 값이에요." onChange={(price) => change({ price })} />
            </>
          )}
        </RowsEditor>
        <TextInput label="가격표 아래에 적는 말" multiline value={studio.priceNote} onChange={(priceNote) => onChange({ priceNote })} />
      </AdminSection>

      <AdminSection title="진단 과정">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="큰 글" multiline value={process.title} helperText="두 줄까지가 보기 좋아요." onChange={(title) => setProcess({ title })} />
          <TextInput label="작은 글" multiline value={process.text} onChange={(text) => setProcess({ text })} />
          <ImageField label="넓은 화면 사진 (가로 16:9)" image={process.image} onChange={(image) => image && setProcess({ image })} />
          <ImageField label="휴대폰 사진 (세로 4:5)" image={process.mobileImage} onChange={(mobileImage) => mobileImage && setProcess({ mobileImage })} />
        </div>
        <RowsEditor rows={process.steps} noun="차례" blank={() => ({ title: '', text: '', minutes: 10, image: process.steps[0]?.image ?? process.mobileImage })} onChange={(steps) => setProcess({ steps })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.title} onChange={(title) => change({ title })} />
              <NumberInput label="걸리는 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <div className="sm:col-span-2"><TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} /></div>
              <ImageField label="사진 (1:1)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="받아 가는 것">
        <TextInput label="큰 글" value={result.title} onChange={(title) => setResult({ title })} />
        <RowsEditor rows={result.items} noun="항목" blank={() => ({ title: '', text: '' })} onChange={(items) => setResult({ items })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.title} onChange={(title) => change({ title })} />
              <TextInput label="내용" value={row.text} onChange={(text) => change({ text })} />
            </>
          )}
        </RowsEditor>
        <ImageField label="책자 사진 (세로 4:5)" image={result.image} onChange={(image) => image && setResult({ image })} />
        <TextInput label="결과 안내" multiline value={notes.advice} helperText="스타일 조언이라는 말을 남겨 두세요." onChange={(advice) => onChange({ notes: { ...notes, advice } })} />
      </AdminSection>
    </>
  )
}
