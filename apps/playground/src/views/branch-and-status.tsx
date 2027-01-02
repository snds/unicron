// Branch Mark, Status Stack, the Left meters and a two-line tooltip. View: ?view=branch-and-status
import { useState } from "react"

import {
  BranchMark,
  branchMarkCopy,
  FilterChip,
  LeftBar,
  LeftBars,
  LeftMeter,
  LeftRing,
  ListRow,
  NavItem,
  NavSection,
  SidebarFoot,
  SortableList,
  StatusDot,
  statusDotCopy,
  statusDotOrder,
  StatusStackLines,
  Tooltip,
  TooltipContent,
  TooltipDetail,
  TooltipTrigger,
  type BranchMarkState,
} from "@unicron/ui"

import { Page, Specimen } from "./_primitives"

const states = Object.keys(branchMarkCopy) as BranchMarkState[]

export default function BranchAndStatusView() {
  return (
    <Page>
      <Specimen label="Branch Mark · 20 and 16">
        <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
          {states.map((state) => (
            <li key={state} className="flex items-center gap-2 type-ui">
              <BranchMark state={state} size="md" label={null} />
              <BranchMark state={state} label={null} />
              {branchMarkCopy[state]}
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Status Dot · in the order they show">
        {statusDotOrder.map((kind) => (
          <span key={kind} className="flex items-center gap-2 type-ui">
            <StatusDot kind={kind} />
            {statusDotCopy[kind]}
          </span>
        ))}
      </Specimen>
      <Specimen label="In a sidebar · rest on a long name and it scrolls">
        <div className="flex w-60 flex-col gap-4">
          <NavSection title="Projects">
            <NavItem label="Warpcore phone and tablet layouts" tile={{ icon: "cube", swatch: 9 }} href="#warpcore" status={[{ kind: "needs-you", label: "2 questions for you" }]} pulls={[{ state: "open", label: "Pull request 206 is open" }]} />
            <NavItem
              current
              label="Unicron icons, tokens, and Figma library"
              tile={{ icon: "color-palette", swatch: 11 }}
              href="#unicron"
              status={[{ kind: "scheduled", label: "Runs Monday, 8:40 AM" }, { kind: "needs-you", label: "1 question for you" }, { kind: "working", label: "Working on a fix" }]}
              pulls={[{ state: "draft", label: "Pull request 208 is a draft" }, { state: "failed", label: "Pull request 204: 2 checks failed" }]}
            />
            <NavItem label="Synapse" tile={{ icon: "chart--relationship", swatch: 6 }} href="#synapse" status={[{ kind: "working" }, { kind: "new" }]} pulls={[{ state: "checks", label: "Pull request 331: 4 of 9 checks done" }]} />
            <NavItem label="Home server" tile={{ icon: "bare-metal-server", swatch: 2 }} href="#home" status={[{ kind: "paused" }]} />
          </NavSection>
          <NavSection title="Recents">
            <NavItem label="OPAQUE login" href="#opaque" status={[{ kind: "new" }]} />
            <NavItem label="Where the plan lives and who owns each step" href="#plan" pulls={[{ state: "merged", label: "Pull request 201 merged Tuesday" }]} />
          </NavSection>
          <SidebarFoot
            status={{ mark: <LeftRing percent={12} label={null} />, text: "Claude: 12% left until 3 PM", label: "Claude: 12% left until 3 PM, open Spending", onClick: () => {} }}
            account={{ name: "Mara Chen", initials: "MC", href: "#profile", meter: <LeftBars items={[{ id: "claude", name: "Claude plan", percent: 12 }, { id: "chatgpt", name: "ChatGPT plan", percent: 88 }, { id: "api", name: "Claude API", percent: 76 }]} />, meterTip: "What’s left" }}
            settings={{ onClick: () => {} }}
          />
        </div>
      </Specimen>
      <Specimen label="Left Ring and Left Bar · plenty, low, nearly out, used up; a stop mark at 10%">
        {[61, 18, 4, 0].map((percent) => (
          <span key={percent} className="flex w-40 items-center gap-2 type-ui">
            <LeftRing percent={percent} label={null} />
            <LeftBar percent={percent} stopAt={10} label={null} />
            {percent}%
          </span>
        ))}
      </Specimen>
      <Specimen label="Two-line tooltip · completes a cut-off name, then a little more">
        <Tooltip>
          <TooltipTrigger
            render={
              <FilterChip kind="trigger" keepCase mark={<BranchMark state="failed" label={null} />}>
                unicron
              </FilterChip>
            }
          />
          <TooltipContent side="bottom" align="start">
            <TooltipDetail title="mchen/unicron" detail="claude/settings-labels-dark-theme-contrast">
              Pull request 204: 2 checks failed
            </TooltipDetail>
          </TooltipContent>
        </Tooltip>
      </Specimen>
      <Specimen label="The dots’ tooltip">
        <span className="rounded bg-text-body px-2 py-1 type-caption text-surface-ground">
          <StatusStackLines items={statusDotOrder.map((kind) => ({ kind }))} pulls={[{ state: "checks" }, { state: "conflict" }, { state: "merged" }]} />
        </span>
      </Specimen>
      <Specimen label="Sortable List, with a Left Meter in each row">
        <Agents />
      </Specimen>
    </Page>
  )
}

const agents = [
  { id: "claude", name: "Claude", percent: 61, value: "61% left, stops at 10%", stopAt: 10, caption: "Resets Monday, 9:00 AM" },
  { id: "chatgpt", name: "ChatGPT", percent: 14, value: "14% left", caption: "Resets Thursday, 6:00 AM" },
  { id: "claude-api", name: "Claude API", percent: 76, value: "$3.80/$5", caption: "Resets Monday" },
]

function Agents() {
  const [order, setOrder] = useState(agents.map((it) => it.id))
  return (
    <SortableList aria-label="Agents" className="w-full max-w-2xl" items={order.map((id) => agents.find((it) => it.id === id)!)} onReorder={setOrder}>
      {({ name, value, percent, stopAt, caption }, { handle }) => (
        <ListRow leading={handle} title={name} status={<LeftMeter className="w-52" value={value} percent={percent} stopAt={stopAt} caption={caption} />} />
      )}
    </SortableList>
  )
}
