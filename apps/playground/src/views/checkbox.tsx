// Checkbox, as Vale's Notes frames draw a checklist: square, with done items struck through; and the round shape, for picking cards. View: ?view=checkbox
import { useState, type ReactNode } from "react"
import { Checkbox, Label } from "@unicron/ui"

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="type-overline">{label}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  )
}

const NOTES = [
  { title: "Cabin packing list", edited: "Edited 08:40" },
  { title: "Board games to bring", edited: "Edited Wed" },
  { title: "Questions for the dentist", edited: "Edited Tue" },
]

const PACKING = ["Sleeping bags", "Headlamps", "Board games (Theo)", "Groceries for night one", "Firewood starter", "Snow chains (not needed)"]

export default function CheckboxView() {
  const [done, setDone] = useState<readonly string[]>(["Sleeping bags", "Headlamps", "Snow chains (not needed)"])
  const toggle = (item: string, on: boolean) => setDone((list) => (on ? [...list, item] : list.filter((other) => other !== item)))
  const all = done.length === PACKING.length

  return (
    <div className="flex flex-col gap-8 p-6">
      <Specimen label="State · unchecked, checked, some">
        <Checkbox aria-label="Sleeping bags" />
        <Checkbox aria-label="Sleeping bags" defaultChecked />
        <Checkbox aria-label="Cabin packing list" indeterminate />
      </Specimen>

      <Specimen label="Round · unchecked, checked, some, disabled, invalid">
        <Checkbox shape="round" aria-label="Cabin packing list" />
        <Checkbox shape="round" aria-label="Cabin packing list" defaultChecked />
        <Checkbox shape="round" aria-label="All notes" indeterminate />
        <Checkbox shape="round" aria-label="Cabin packing list" defaultChecked disabled />
        <Checkbox shape="round" aria-label="Cabin packing list" aria-invalid />
      </Specimen>

      <Specimen label="Round · picking cards">
        <div role="group" aria-label="Notes to export" className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          {NOTES.map((note, i) => (
            <label key={note.title} className="flex cursor-pointer items-start justify-between gap-3 rounded-lg bg-surface-raised p-4 rule-box hover:bg-accent has-data-checked:rule-box-emphasis">
              <span className="flex min-w-0 flex-col gap-1">
                <span className="type-ui-emphasis">{note.title}</span>
                <span className="type-meta">{note.edited}</span>
              </span>
              <Checkbox shape="round" defaultChecked={i === 0} />
            </label>
          ))}
        </div>
      </Specimen>

      <Specimen label="State · disabled">
        <Checkbox aria-label="Sleeping bags" disabled />
        <Checkbox aria-label="Sleeping bags" defaultChecked disabled />
      </Specimen>

      <Specimen label="State · invalid">
        <Checkbox aria-label="Accept the terms" aria-invalid />
      </Specimen>

      <Specimen label="Note · Edited 08:40">
        <div className="flex w-full max-w-sm flex-col">
          <div className="flex items-center gap-3 py-3">
            <Checkbox
              id="view-checkbox-all"
              checked={all}
              indeterminate={!all && done.length > 0}
              onCheckedChange={(on) => setDone(on ? PACKING : [])}
            />
            <Label htmlFor="view-checkbox-all">Cabin packing list</Label>
          </div>
          {PACKING.map((item, i) => {
            const checked = done.includes(item)
            return (
              <div key={item} className="rule-t flex items-center gap-3 py-3">
                <Checkbox id={`view-checkbox-${i}`} checked={checked} onCheckedChange={(on) => toggle(item, on)} />
                <Label htmlFor={`view-checkbox-${i}`}>
                  <span className={checked ? "text-muted-foreground line-through" : undefined}>{item}</span>
                </Label>
              </div>
            )
          })}
        </div>
      </Specimen>
    </div>
  )
}
