// SegmentedToggle and FilterBar: a view switch apart from the filters (Unicron visual QA, 2026-12-10). View: ?view=segmented-toggle
import { useState, type ReactNode } from "react"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  FilterBar,
  FilterButton,
  FilterClear,
  FilterToken,
  Icon,
  SegmentedToggle,
  SegmentedToggleItem,
} from "@unicron/ui"

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="type-overline">{label}</h3>
      <div className="flex w-full max-w-180 flex-col gap-4">{children}</div>
    </section>
  )
}

const STATUS = [
  ["open", "Open"],
  ["running", "Running"],
  ["needs-you", "Needs you"],
  ["done", "Done"],
] as const

export default function SegmentedToggleView() {
  const [view, setView] = useState("list")
  const [range, setRange] = useState("week")
  const [status, setStatus] = useState<string>("open")
  const [filters, setFilters] = useState([
    { field: "Project", value: "Lockdown" },
    { field: "Agent", value: "Claude Code" },
  ])
  const statusLabel = STATUS.find(([v]) => v === status)?.[1] ?? "Open"

  return (
    <div className="flex flex-col gap-10 p-6">
      <Specimen label="Segmented toggle · how the list is drawn, never what is in it">
        <div className="flex flex-wrap items-center gap-6">
          <SegmentedToggle aria-label="View" value={view} onValueChange={setView}>
            <SegmentedToggleItem value="list" icon="list">
              List
            </SegmentedToggleItem>
            <SegmentedToggleItem value="board" icon="grid">
              Board
            </SegmentedToggleItem>
          </SegmentedToggle>
          <SegmentedToggle aria-label="Range" value={range} onValueChange={setRange}>
            <SegmentedToggleItem value="day">Day</SegmentedToggleItem>
            <SegmentedToggleItem value="week">Week</SegmentedToggleItem>
            <SegmentedToggleItem value="month">Month</SegmentedToggleItem>
          </SegmentedToggle>
          <SegmentedToggle aria-label="Soft range" shape="soft" defaultValue="week">
            <SegmentedToggleItem value="day">Day</SegmentedToggleItem>
            <SegmentedToggleItem value="week">Week</SegmentedToggleItem>
          </SegmentedToggle>
          <SegmentedToggle aria-label="Density" size="sm" defaultValue="comfortable">
            <SegmentedToggleItem value="comfortable">Comfortable</SegmentedToggleItem>
            <SegmentedToggleItem value="compact">Compact</SegmentedToggleItem>
          </SegmentedToggle>
        </div>
      </Specimen>

      <Specimen label="Filter bar · a status menu, Filter with how many are on, the filters as tokens, Clear">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar label="Tasks">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
                {statusLabel}
                <Icon name="chevron--down" size="sm" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuRadioGroup value={status} onValueChange={(v) => setStatus(String(v))}>
                  {STATUS.map(([value, label]) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <FilterButton count={filters.length} />
            {filters.map((f) => (
              <FilterToken key={f.field} field={f.field} onRemove={() => setFilters((all) => all.filter((x) => x !== f))}>
                {f.value}
              </FilterToken>
            ))}
            {filters.length ? <FilterClear onClick={() => setFilters([])} /> : null}
          </FilterBar>
          <SegmentedToggle aria-label="View" value={view} onValueChange={setView}>
            <SegmentedToggleItem value="list">List</SegmentedToggleItem>
            <SegmentedToggleItem value="board">Board</SegmentedToggleItem>
          </SegmentedToggle>
        </div>
      </Specimen>

      <Specimen label="No filter on · the bar is the menus alone">
        <FilterBar label="Library">
          <Button variant="ghost" size="sm">
            All kinds
            <Icon name="chevron--down" size="sm" />
          </Button>
          <FilterButton />
        </FilterBar>
      </Specimen>
    </div>
  )
}
