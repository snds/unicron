---
"@unicron/ui": patch
---

Adds the copy lint (`pnpm lint:copy`, part of `pnpm lint`): no ` // ` between the parts of a line and no zero-padded counts in the parts' or the playground's words. The playground's 805 strings that broke it now read ` · ` and plain numbers.
