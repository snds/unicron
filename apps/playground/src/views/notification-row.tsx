// Notification Row: one line of a notifications list, on the surface it opens on (Warpcore's tray). View: ?view=notification-row
import { useState, type ReactNode } from "react"
import { Button, Icon, NotificationRow } from "@unicron/ui"

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="type-overline">{label}</h3>
      <ul className="flex w-full max-w-105 flex-col divide-y divide-line-rule rounded-xl bg-surface-raised rule-box">{children}</ul>
    </section>
  )
}

const snooze = (
  <Button size="sm" variant="ghost">
    <Icon name="snooze" />
    Snooze
  </Button>
)

function Live() {
  const [unread, setUnread] = useState(true)
  return (
    <NotificationRow
      icon="plug"
      title="Linear signs out Friday"
      body="Then task status stops showing in Linear."
      time="9:00 AM"
      severity="concerning"
      unread={unread}
      onUnreadChange={setUnread}
      actions={
        <>
          <Button size="sm" variant="secondary">
            Reconnect
          </Button>
          {snooze}
        </>
      }
    />
  )
}

export default function NotificationRowView() {
  return (
    <div className="flex flex-col gap-10 p-6">
      <Specimen label="Unread, by severity · the mark flips read">
        <Live />
        <NotificationRow icon="plug" title="Linear signed out" body="Task status has stopped." time="3:00 PM" unread severity="urgent" onUnreadChange={() => {}} actions={<Button size="sm" variant="secondary">Reconnect</Button>} />
        <NotificationRow icon="download" title="An update is ready" body="Restarting takes a few seconds." time="Mon" unread onUnreadChange={() => {}} actions={<><Button size="sm" variant="secondary">Restart</Button>{snooze}</>} />
      </Specimen>
      <Specimen label="Running, then done in place">
        <NotificationRow icon="plug" title="Linear signs out Friday" body="Then task status stops showing in Linear." time="9:00 AM" unread severity="concerning" onUnreadChange={() => {}} busy="Finish in your browser" />
        <NotificationRow icon="plug" title="Linear is connected" body="Task status keeps showing in Linear." time="Now" onUnreadChange={() => {}} />
      </Specimen>
      <Specimen label="Read, opened from its title · snoozed, with no mark · a long title wraps">
        <NotificationRow icon="document--import" title="Import finished" body="It’s in your projects." time="Sun" onUnreadChange={() => {}} onOpen={() => {}} />
        <NotificationRow icon="download" title="An update is ready" time="Back Thu 9:00 AM" actions={<Button size="sm" variant="ghost">Bring back</Button>} />
        <NotificationRow icon="timer" title="The weekly dependency and license check across every repository didn’t run" body="The computer was asleep." time="7:02 AM" unread severity="concerning" onUnreadChange={() => {}} />
      </Specimen>
    </div>
  )
}
