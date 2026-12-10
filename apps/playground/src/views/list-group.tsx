// List Group: rows grouped under a header that folds them (Unicron visual QA, the Needs-you list). View: ?view=list-group
import { useState, type ReactNode } from "react"
import { Button, Icon, ListGroup, ListRow, StatusOrb, iconGlyphInk, type IconName, type StatusOrbState } from "@unicron/ui"

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="type-overline">{label}</h3>
      <div className="flex w-full max-w-160 flex-col gap-4">{children}</div>
    </section>
  )
}

type Item = { id: string; kind: IconName; title: string; project: string; swatch: "01" | "02" | "03" | "04"; age: string; action?: string }

// What the person must do first leads: Needs you, Failed, Working, Queued, Done.
const GROUPS: { state: StatusOrbState; label: string; items: Item[] }[] = [
  {
    state: "needs-you",
    label: "Needs you",
    items: [
      { id: "a", kind: "bot", title: "Approve the vault login migration", project: "Lockdown", swatch: "01", age: "4m", action: "Review" },
      { id: "b", kind: "chat", title: "Which Linear team gets the import?", project: "Warpcore", swatch: "02", age: "12m", action: "Answer" },
      { id: "c", kind: "branch", title: "Merge conflict on the tray branch", project: "Synapse", swatch: "03", age: "1h", action: "Open" },
    ],
  },
  {
    state: "failed",
    label: "Failed",
    items: [{ id: "d", kind: "bot", title: "Nightly backup check", project: "Warpcore", swatch: "02", age: "3h", action: "Retry" }],
  },
  {
    state: "working",
    label: "Working",
    items: [
      { id: "e", kind: "bot", title: "Add baseline drift check", project: "Workspace", swatch: "04", age: "2m" },
      { id: "f", kind: "document", title: "Draft the release notes", project: "Vale", swatch: "03", age: "9m" },
    ],
  },
  { state: "queued", label: "Queued", items: [{ id: "g", kind: "bot", title: "Rebuild the sandbox image", project: "Warpcore", swatch: "02", age: "20m" }] },
  { state: "done", label: "Done", items: [{ id: "h", kind: "bot", title: "Ship the sidebar anatomy", project: "Unicron", swatch: "01", age: "1d" }] },
]

/** The row's lead: its own Status Mark, then the kind of thing it is. The mark stays when selected. */
function Lead({ state, kind }: { state: StatusOrbState; kind: IconName }) {
  return (
    <span className="inline-flex items-center gap-2">
      <StatusOrb state={state} size="sm" />
      <Icon name={kind} size="sm" aria-hidden="true" className="text-text-label" />
    </span>
  )
}

/** The project: its glyph in its colour, then its name. */
function Project({ name, swatch }: { name: string; swatch: Item["swatch"] }) {
  return (
    <span className="inline-flex items-center gap-1">
      <Icon name="folder" size="sm" aria-hidden="true" className={iconGlyphInk(swatch)} />
      {name}
    </span>
  )
}

export default function ListGroupView() {
  const [selected, setSelected] = useState("b")
  return (
    <div className="flex flex-col gap-10 p-6">
      <Specimen label="Needs you · grouped by state, one action per row; select one">
        {GROUPS.map((group) => (
          <ListGroup key={group.state} state={group.state} label={group.label} count={group.items.length} defaultOpen={group.state !== "done"}>
            {group.items.map((item) => (
              <ListRow
                key={item.id}
                size="compact"
                leading={<Lead state={group.state} kind={item.kind} />}
                title={item.title}
                meta={<Project name={item.project} swatch={item.swatch} />}
                status={item.age}
                selected={selected === item.id}
                onClick={() => setSelected(item.id)}
                action={item.action ? <Button size="sm" variant={group.state === "needs-you" ? "default" : "secondary"}>{item.action}</Button> : undefined}
              />
            ))}
          </ListGroup>
        ))}
      </Specimen>

      <Specimen label="Header only · no mark, shut at first">
        <ListGroup label="Archived" count={12} defaultOpen={false}>
          <ListRow size="compact" title="Old task" />
        </ListGroup>
      </Specimen>
    </div>
  )
}
