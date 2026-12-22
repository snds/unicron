// RadioGroup and RadioRow (contract 5.1b #23). View: ?view=radio-group
import { Badge, Field, FieldLabel, IconTile, RadioGroup, RadioGroupItem, RadioRow } from "@unicron/ui"

import { Column, Page, Specimen } from "./_primitives"

export default function RadioGroupView() {
  return (
    <Page>
      <Specimen label="RadioRow · a choice that needs a sentence (Vale, Remote images)">
        <Column wide>
          <RadioGroup aria-label="Remote images" defaultValue="ask">
            <RadioRow value="ask" label="Ask" description="Blocked until you load them, message by message. Images can tell a sender you opened their mail, and when." />
            <RadioRow value="contacts" label="From contacts" description="Loaded for people in your contacts; asked for everyone else." />
            <RadioRow value="always" label="Always" description="Every message loads its images. Senders can see when you open their mail." />
            <RadioRow value="relay" label="Through your relay" description="Needs a relay. Set one in Server." disabled />
          </RadioGroup>
        </Column>
      </Specimen>
      <Specimen label="RadioRow card · one choice per box, with a tile and a badge (Warpcore setup)">
        <Column wide>
          <RadioGroup aria-label="Your workspace" defaultValue="found">
            <RadioRow variant="card" value="found" label="Documents › workspace" description="14 projects · 9 skills" leading={<IconTile icon="folder" size="m" />} trailing={<Badge>Best match</Badge>} />
            <RadioRow variant="card" value="new" label="Start a new workspace" description="An empty folder, set up for you" leading={<IconTile icon="folder--add" size="m" />} />
          </RadioGroup>
        </Column>
      </Specimen>
      <Specimen label="RadioGroup · round radios, the one round control, beside their labels (Lockdown, Keep which?; Unicron 41)">
        <Column>
          <RadioGroup aria-label="Keep which?" defaultValue="mine">
            <Field orientation="horizontal">
              <RadioGroupItem value="mine" id="view-radio-mine" />
              <FieldLabel htmlFor="view-radio-mine">Mine (edited 09:14)</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="disk" id="view-radio-disk" />
              <FieldLabel htmlFor="view-radio-disk">The disk's (edited 08:02)</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="both" id="view-radio-both" aria-invalid />
              <FieldLabel htmlFor="view-radio-both">Both, as two items</FieldLabel>
            </Field>
          </RadioGroup>
        </Column>
      </Specimen>
    </Page>
  )
}
