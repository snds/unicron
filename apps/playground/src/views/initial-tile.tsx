// Initial Tile (Figma 32:121) and Avatar. View: ?view=initial-tile
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, FloatButton, InitialTile } from "@unicron/ui"

import { Page, Specimen } from "./_primitives"

const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path fill="teal" d="M0 0h40v40H0z"/><circle cx="20" cy="16" r="7" fill="white"/><path fill="white" d="M6 40a14 14 0 0 1 28 0z"/></svg>')}`

export default function InitialTileView() {
  return (
    <Page>
      <Specimen label="Initial Tile · S 24, M 40, L 64">
        <div className="flex items-end gap-4">
          <InitialTile initials="MC" size="s" />
          <InitialTile initials="MC" />
          <InitialTile initials="MC" size="l" />
        </div>
      </Specimen>
      <Specimen label="Initial Tile · named on its own; in a row of people">
        <InitialTile initials="TP" name="Theo Park" />
        <div className="flex items-center gap-1">
          <InitialTile initials="MC" size="s" />
          <InitialTile initials="TP" size="s" />
          <InitialTile initials="SB" size="s" />
        </div>
      </Specimen>
      <Specimen label="Avatar · sm 24, default 32, lg 40; a badge in the ink, or live for presence">
        <div className="flex items-end gap-4">
          <Avatar size="sm">
            <AvatarFallback>MC</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>MC</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>MC</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>TP</AvatarFallback>
            <AvatarBadge tone="live" />
          </Avatar>
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>MC</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>TP</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+3</AvatarGroupCount>
          </AvatarGroup>
        </div>
      </Specimen>
      <Specimen label="In a Float Button · the photo or initials fill it; beside one with a glyph; with a mark; current">
        <div className="flex items-center gap-2">
          <FloatButton size="l" icon="add" label="New chat" />
          <FloatButton size="l" label="Settings" avatar={{ initials: "MC", src: PHOTO }} />
          <FloatButton size="l" label="Settings, marked" avatar={{ initials: "MC", src: PHOTO }} mark={{ square: true, label: "update ready" }} />
          <FloatButton size="l" label="Settings, open" avatar={{ initials: "MC" }} current="page" />
        </div>
      </Specimen>
    </Page>
  )
}
