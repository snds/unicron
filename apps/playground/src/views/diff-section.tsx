// Diff Section: a list of changes read in one scroll, as Warpcore's changes panel. View: ?view=diff-section
import * as React from "react"
import { Button, DiffSection, diffLineKey, IconButton, parseUnifiedDiff } from "@unicron/ui"

const FILES = parseUnifiedDiff(`diff --git a/src/settings/settings-page.tsx b/src/settings/settings-page.tsx
--- a/src/settings/settings-page.tsx
+++ b/src/settings/settings-page.tsx
@@ -12,5 +12,5 @@
 export function SettingsPage({ page }: Props) {
   const rows = useRows(page);
-  const label = "text-faint";
+  const label = "text-secondary";
   return (
     <Page title={page.title}>
@@ -31,2 +31,4 @@
-      <p className={label}>{row.name}</p>
+      <FieldRow label={row.name}>
+        {row.control}
+      </FieldRow>
     ))}
diff --git a/src/settings/settings.css b/src/settings/settings.css
--- a/src/settings/settings.css
+++ b/src/settings/settings.css
@@ -8,4 +8,4 @@
 .settings-label {
-  color: var(--text-faint);
+  color: var(--text-secondary);
   font-size: var(--type-caption);
 }
@@ -24 +24 @@
-.settings-hint { opacity: 0.5; }
+.settings-hint { color: var(--text-secondary); }
diff --git a/src/settings/labels.test.tsx b/src/settings/labels.test.tsx
new file mode 100644
--- /dev/null
+++ b/src/settings/labels.test.tsx
@@ -0,0 +1,3 @@
+test("labels are easy to read in dark theme", () => {
+  expect(contrastOf(label)).toBeGreaterThan(4.5);
+});
`)

export default function DiffSectionView() {
  const [talking, setTalking] = React.useState<string | null>("new:24")
  const more = <IconButton icon="overflow-menu--horizontal" size="icon-sm" label="More" />
  return (
    <div className="flex flex-col gap-10 p-6">
      <div className="max-w-2xl rule-box">
        {FILES.map((file, i) => (
          <DiffSection
            key={file.path}
            path={file.path}
            state={file.state}
            lines={file.lines}
            defaultOpen={i !== 0}
            actions={more}
            onShowSame={() => {}}
            markedLine={i === 1 ? talking : null}
            lineActions={(line) => <IconButton icon="reply" size="icon-sm" label="Reply" onClick={() => setTalking(diffLineKey(line))} />}
            lineNote={(line) =>
              i === 1 && diffLineKey(line) === talking ? (
                <div className="flex items-center justify-between gap-4 rounded-lg bg-(--c-chat-bubble-fill) px-3 py-2 type-body">
                  Use the stronger gray here.
                  <Button size="sm" variant="ghost" onClick={() => setTalking(null)}>
                    Done
                  </Button>
                </div>
              ) : null
            }
          />
        ))}
      </div>
      <div className="rule-box">
        <DiffSection path={FILES[0].path} state={FILES[0].state} lines={FILES[0].lines} split actions={more} lineActions={() => <IconButton icon="reply" size="icon-sm" label="Reply" />} />
        <DiffSection path={FILES[1].path} state={FILES[1].state} lines={FILES[1].lines} split leftOut badge="Left out" actions={more} />
      </div>
    </div>
  )
}
