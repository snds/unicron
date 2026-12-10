import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AdaptiveMenuItem } from "../ui/adaptive"
import { CodeDisplay, CodeDisplayList, CodeDisplayMenuItem, groupCode, spellCode } from "./code-display"

const base = { issuer: "GitHub", account: "sean", code: "482917", next: "330558", period: 30, expiresAt: 1000 }
const at = (secondsLeft: number) => ({ ...base, now: 1000 - secondsLeft })
const root = () => document.querySelector('[data-slot="code-display"]') as HTMLElement
const live = () => document.querySelector('[data-slot="code-display-live"]') as HTMLElement

afterEach(() => {
  vi.useRealTimers()
})

describe("grouping and spelling", () => {
  it("groups 6 as 3+3, 8 as 4+4, Steam 5 as one group", () => {
    expect(groupCode("482917")).toEqual(["482", "917"])
    expect(groupCode("48291733")).toEqual(["4829", "1733"])
    expect(groupCode("BCDFG")).toEqual(["BCDFG"])
  })
  it("spells one character at a time with a comma at the group break", () => {
    expect(spellCode("482917")).toBe("4 8 2, 9 1 7")
    expect(spellCode("BCDFG")).toBe("B C D F G")
  })
})

describe("CodeDisplay thresholds (test 1)", () => {
  it("shows next at 10 s, expiring at 5 s, and rolls over at 0", () => {
    const { rerender } = render(<CodeDisplay {...at(11)} />)
    expect(document.querySelector('[data-slot="code-display-next"]')).toBeNull()
    expect(root()).toHaveAttribute("data-state", "default")

    rerender(<CodeDisplay {...at(10)} />)
    expect(document.querySelector('[data-slot="code-display-next"]')).toBeInTheDocument()
    expect(root()).toHaveAttribute("data-state", "default")

    rerender(<CodeDisplay {...at(5)} />)
    expect(root()).toHaveAttribute("data-state", "expiring")

    // Rollover: the host hands over the next code as the current one, with a fresh period.
    rerender(<CodeDisplay {...base} code="330558" next="771234" now={1000} expiresAt={1030} />)
    const groups = within(root()).getAllByText(/^(330|558)$/)
    expect(groups.map((g) => g.textContent)).toEqual(["330", "558"])
    expect(document.querySelector('[data-slot="code-display-next"]')).toBeNull()
    expect(root()).toHaveAttribute("data-state", "default")
  })

  it("calls onHaptic once when the code enters the expiring state", () => {
    const onHaptic = vi.fn()
    const { rerender } = render(<CodeDisplay {...at(6)} onHaptic={onHaptic} />)
    expect(onHaptic).not.toHaveBeenCalled()
    rerender(<CodeDisplay {...at(5)} onHaptic={onHaptic} />)
    rerender(<CodeDisplay {...at(4)} onHaptic={onHaptic} />)
    rerender(<CodeDisplay {...at(1)} onHaptic={onHaptic} />)
    expect(onHaptic).toHaveBeenCalledTimes(1)
  })
})

describe("copy (test 2)", () => {
  it("copies the current code at 4 s and the next code at 2 s, and says so", async () => {
    const onCopy = vi.fn()
    const { rerender } = render(<CodeDisplay {...at(4)} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }))
    })
    expect(onCopy).toHaveBeenLastCalledWith("482917", "code")
    expect(live()).toHaveTextContent("Copied. Clipboard clears in 30 seconds.")

    rerender(<CodeDisplay {...at(2)} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy the next code" }))
    })
    expect(onCopy).toHaveBeenLastCalledWith("330558", "next")
    expect(live()).toHaveTextContent("Copied the next code. Clipboard clears in 30 seconds.")
    expect(root()).toHaveAttribute("data-copied", "next")
  })

  it("Enter on the row copies; the countdown runs on the copy control and clears once", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn()
    const onClear = vi.fn()
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} onClipboardClear={onClear} />)
    await act(async () => {
      fireEvent.keyDown(root(), { key: "Enter" })
    })
    expect(onCopy).toHaveBeenCalledWith("482917", "code")
    const copyButton = screen.getByRole("button", { name: "Copy code" })
    expect(copyButton).toHaveTextContent("10")
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(onClear).toHaveBeenCalledTimes(1)
    act(() => {
      vi.advanceTimersByTime(3_000)
    })
    expect(onClear).toHaveBeenCalledTimes(1)
  })
})

describe("accessible label (test 3)", () => {
  it("spells each digit, never the contiguous code, and says the seconds left", () => {
    render(<CodeDisplay {...at(18)} />)
    const label = root().getAttribute("aria-label") ?? ""
    expect(label).toBe("Code for GitHub, sean: 4 8 2, 9 1 7. 18 seconds left.")
    expect(label).not.toContain("482917")
  })

  it("refreshes the label on rollover and at the expiring threshold, not every second", () => {
    const { rerender } = render(<CodeDisplay {...at(18)} />)
    rerender(<CodeDisplay {...at(17)} />)
    expect(root().getAttribute("aria-label")).toContain("18 seconds left")
    rerender(<CodeDisplay {...at(5)} />)
    expect(root().getAttribute("aria-label")).toContain("5 seconds left")
  })
})

describe("rollover announcements in a list (test 4)", () => {
  const list = (step: number) => (
    <CodeDisplayList>
      {Array.from({ length: 10 }, (_, i) => (
        <CodeDisplay key={i} issuer={`Issuer${i}`} code={String(100000 + step * 1000 + i)} next={String(200000 + i)} period={30} expiresAt={1000 + step * 30} now={990 + step * 30} />
      ))}
    </CodeDisplayList>
  )

  it("stays silent with none focused, and announces only the focused one", () => {
    const { rerender } = render(list(0))
    rerender(list(1))
    expect(live()).toHaveTextContent("")

    const third = document.querySelectorAll('[data-slot="code-display"]')[3] as HTMLElement
    act(() => third.focus())
    fireEvent.focus(third)
    rerender(list(2))
    expect(live()).toHaveTextContent("New code for Issuer3: 1 0 2, 0 0 3")
    expect(live().textContent).not.toContain("Issuer4")
    expect(document.querySelectorAll('[data-slot="code-display-live"]')).toHaveLength(1)
  })
})

describe("HOTP (test 5)", () => {
  it("draws no ring; Next code calls onAdvance once per activation and is disabled while pending", async () => {
    let resolve!: () => void
    const onAdvance = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<CodeDisplay variant="hotp" issuer="Router" counter={41} code="482917" onAdvance={onAdvance} />)
    expect(document.querySelector('[data-slot="code-display-timer"]')).toBeNull()
    expect(root().getAttribute("aria-label")).not.toContain("seconds left")
    const button = screen.getByRole("button", { name: "Next code" })
    await act(async () => {
      fireEvent.click(button)
    })
    expect(onAdvance).toHaveBeenCalledTimes(1)
    expect(button).toBeDisabled()
    await act(async () => {
      fireEvent.click(button)
    })
    expect(onAdvance).toHaveBeenCalledTimes(1)
    await act(async () => {
      resolve()
    })
    expect(button).not.toBeDisabled()
  })
})

describe("host contract: copy by id, HOTP advance", () => {
  it("a host that copies by id may ignore the value and act on which alone", async () => {
    const copiedById: string[] = []
    const onCopy = async (_value: string, which: "code" | "next") => {
      copiedById.push(which)
    }
    const { rerender } = render(<CodeDisplay {...at(20)} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }))
    })
    rerender(<CodeDisplay {...at(2)} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy the next code" }))
    })
    expect(copiedById).toEqual(["code", "next"])
    expect(root()).toHaveAttribute("data-copied", "next")
  })

  it("a rejected onCopy starts no countdown and says nothing", async () => {
    const onCopy = vi.fn(() => Promise.reject(new Error("clipboard busy")))
    render(<CodeDisplay {...at(20)} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }))
    })
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(root()).not.toHaveAttribute("data-copied")
    expect(live()).toHaveTextContent("")
  })

  it("HOTP: copy waits while an advance is pending, so the code copied is the code drawn", async () => {
    let resolve!: () => void
    const onAdvance = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    const onCopy = vi.fn()
    const { rerender } = render(<CodeDisplay variant="hotp" issuer="Router" counter={41} code="482917" onAdvance={onAdvance} onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Next code" }))
    })
    const copy = screen.getByRole("button", { name: "Copy code" })
    await act(async () => {
      fireEvent.click(copy)
    })
    await act(async () => {
      fireEvent.keyDown(root(), { key: "Enter" })
    })
    expect(onCopy).not.toHaveBeenCalled()
    rerender(<CodeDisplay variant="hotp" issuer="Router" counter={42} code="105263" onAdvance={onAdvance} onCopy={onCopy} />)
    await act(async () => {
      resolve()
    })
    await act(async () => {
      fireEvent.click(copy)
    })
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(onCopy).toHaveBeenCalledWith("105263", "code")
  })
})

describe("copy by reference: the hash, clipboardHolds, and an honest Cleared", () => {
  const copyButton = () => document.querySelector('[data-slot="code-display-copy"]') as HTMLElement
  const copyOnce = async () => {
    await act(async () => {
      fireEvent.click(copyButton())
    })
  }
  /** Run the countdown out and let the async end (clipboardHolds, then onClipboardClear) settle. */
  const runOut = async (ms: number) => {
    await act(async () => {
      vi.advanceTimersByTime(ms)
    })
    await act(async () => {})
  }

  it("a void onCopy still works: the countdown runs and onClipboardClear is called with nothing", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn(async () => {})
    const onClear = vi.fn()
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} onClipboardClear={onClear} />)
    await copyOnce()
    expect(copyButton()).toHaveTextContent("10")
    expect(live()).toHaveTextContent("Copied. Clipboard clears in 10 seconds.")
    await runOut(10_000)
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onClear).toHaveBeenCalledWith(undefined)
    // A void clear with nothing to confirm it: the host may have left the clipboard alone, so no "Cleared".
    expect(live()).not.toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).not.toHaveTextContent("Cleared")
  })

  it("the hash onCopy resolves with reaches clipboardHolds and onClipboardClear; a yes says Cleared", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn(async () => ({ hash: "copy-7" }))
    const clipboardHolds = vi.fn(async () => true)
    const onClear = vi.fn()
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} clipboardHolds={clipboardHolds} onClipboardClear={onClear} />)
    await copyOnce()
    expect(clipboardHolds).not.toHaveBeenCalled()
    await runOut(10_000)
    expect(clipboardHolds).toHaveBeenCalledTimes(1)
    expect(clipboardHolds).toHaveBeenCalledWith("copy-7")
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onClear).toHaveBeenCalledWith({ hash: "copy-7" })
    expect(live()).toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).toHaveTextContent("Cleared")
  })

  it("clipboardHolds answering no skips the clear and ends the countdown without Cleared", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn(async () => ({ hash: "copy-7" }))
    const clipboardHolds = vi.fn(async () => false)
    const onClear = vi.fn(async () => true)
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} clipboardHolds={clipboardHolds} onClipboardClear={onClear} />)
    await copyOnce()
    await runOut(10_000)
    expect(clipboardHolds).toHaveBeenCalledWith("copy-7")
    expect(onClear).not.toHaveBeenCalled()
    expect(live()).not.toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).not.toHaveTextContent("Cleared")
    expect(root()).not.toHaveAttribute("data-copied")
  })

  it("Cleared follows what onClipboardClear resolves: true says it, false does not", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn(async () => ({ hash: "copy-1" }))
    let ran = false
    const onClear = vi.fn(async () => ran)
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} onClipboardClear={onClear} />)
    await copyOnce()
    await runOut(10_000)
    expect(onClear).toHaveBeenLastCalledWith({ hash: "copy-1" })
    expect(live()).not.toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).not.toHaveTextContent("Cleared")

    ran = true
    await runOut(3_000)
    await copyOnce()
    await runOut(10_000)
    expect(onClear).toHaveBeenCalledTimes(2)
    expect(live()).toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).toHaveTextContent("Cleared")
  })

  it("a yes from clipboardHolds is overruled by a clear that resolves false or rejects", async () => {
    vi.useFakeTimers()
    const onCopy = vi.fn(async () => ({ hash: "copy-2" }))
    const clipboardHolds = vi.fn(async () => true)
    const onClear = vi.fn(async () => false)
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} clipboardHolds={clipboardHolds} onClipboardClear={onClear} />)
    await copyOnce()
    await runOut(10_000)
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(live()).not.toHaveTextContent("Clipboard cleared.")

    onClear.mockImplementation(() => Promise.reject(new Error("clipboard busy")))
    await copyOnce()
    await runOut(10_000)
    expect(onClear).toHaveBeenCalledTimes(2)
    expect(live()).not.toHaveTextContent("Clipboard cleared.")
    expect(copyButton()).not.toHaveTextContent("Cleared")
  })

  it("a second copy supersedes the first's countdown: one clear, for the second copy's reference", async () => {
    vi.useFakeTimers()
    let n = 0
    const onCopy = vi.fn(async () => ({ hash: `copy-${++n}` }))
    const clipboardHolds = vi.fn(async () => true)
    const onClear = vi.fn(async () => true)
    render(<CodeDisplay {...at(25)} clipboardTimer={10} onCopy={onCopy} clipboardHolds={clipboardHolds} onClipboardClear={onClear} />)
    await copyOnce()
    await runOut(6_000)
    expect(copyButton()).toHaveTextContent("4")
    await copyOnce()
    expect(copyButton()).toHaveTextContent("10")
    // Where the first copy's countdown would have ended: nothing.
    await runOut(4_000)
    expect(clipboardHolds).not.toHaveBeenCalled()
    expect(onClear).not.toHaveBeenCalled()
    await runOut(6_000)
    expect(clipboardHolds).toHaveBeenCalledTimes(1)
    expect(clipboardHolds).toHaveBeenCalledWith("copy-2")
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onClear).toHaveBeenCalledWith({ hash: "copy-2" })
    expect(live()).toHaveTextContent("Clipboard cleared.")
  })

  it("a copy made while the last one's clipboardHolds is pending is not cancelled or called Cleared by it", async () => {
    vi.useFakeTimers()
    let n = 0
    const onCopy = vi.fn(async () => ({ hash: `copy-${++n}` }))
    let answer!: (held: boolean) => void
    const clipboardHolds = vi.fn((_hash: string) => new Promise<boolean>((r) => (answer = r)))
    const onClear = vi.fn(async () => true)
    render(<CodeDisplay {...at(25)} clipboardTimer={10} onCopy={onCopy} clipboardHolds={clipboardHolds} onClipboardClear={onClear} />)
    await copyOnce()
    await runOut(10_000)
    expect(clipboardHolds).toHaveBeenLastCalledWith("copy-1")
    await copyOnce()
    await act(async () => answer(false))
    expect(copyButton()).toHaveTextContent("10")
    expect(onClear).not.toHaveBeenCalled()
    await runOut(10_000)
    expect(clipboardHolds).toHaveBeenLastCalledWith("copy-2")
    await act(async () => answer(true))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onClear).toHaveBeenCalledWith({ hash: "copy-2" })
    expect(live()).toHaveTextContent("Clipboard cleared.")
  })

  it("in a CodeDisplayList each row's reference reaches its own callbacks, through the one live region", async () => {
    vi.useFakeTimers()
    const holds = vi.fn(async (hash: string) => hash === "row-1") // row 1 copied last; row 0's text is gone
    const clears = [vi.fn(async () => true), vi.fn(async () => true)]
    render(
      <CodeDisplayList>
        {[0, 1].map((i) => (
          <CodeDisplay
            key={i}
            issuer={`Issuer${i}`}
            code={String(482910 + i)}
            period={30}
            expiresAt={1000}
            now={975}
            clipboardTimer={10}
            onCopy={async () => ({ hash: `row-${i}` })}
            clipboardHolds={holds}
            onClipboardClear={clears[i]}
          />
        ))}
      </CodeDisplayList>
    )
    const buttons = document.querySelectorAll('[data-slot="code-display-copy"]')
    await act(async () => {
      fireEvent.click(buttons[0] as HTMLElement)
    })
    await act(async () => {
      fireEvent.click(buttons[1] as HTMLElement)
    })
    await runOut(10_000)
    expect(holds).toHaveBeenCalledWith("row-0")
    expect(holds).toHaveBeenCalledWith("row-1")
    expect(clears[0]).not.toHaveBeenCalled()
    expect(clears[1]).toHaveBeenCalledWith({ hash: "row-1" })
    expect(document.querySelectorAll('[data-slot="code-display-live"]')).toHaveLength(1)
    expect(live()).toHaveTextContent("Clipboard cleared.")
    expect(buttons[0]).not.toHaveTextContent("Cleared")
    expect(buttons[1]).toHaveTextContent("Cleared")
  })
})

describe("states", () => {
  it("concealed shows dots and the first Enter reveals for this code", () => {
    render(<CodeDisplay {...at(20)} concealed />)
    expect(root()).toHaveAttribute("data-state", "concealed")
    expect(root().getAttribute("aria-label")).toContain("hidden")
    expect(within(root()).queryByText("482")).toBeNull()
    fireEvent.keyDown(root(), { key: "Enter" })
    expect(root()).toHaveAttribute("data-state", "default")
    expect(within(root()).getByText("482")).toBeInTheDocument()
  })

  it("shows the clock notice past ±15 s with Fix clock", () => {
    const onFixClock = vi.fn()
    const { rerender } = render(<CodeDisplay {...at(20)} skewSeconds={10} onFixClock={onFixClock} />)
    expect(document.querySelector('[data-slot="code-display-notice"]')).toBeNull()
    rerender(<CodeDisplay {...at(20)} skewSeconds={-42} onFixClock={onFixClock} />)
    expect(screen.getByText(/Clock is off by 42 s/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Fix clock" }))
    expect(onFixClock).toHaveBeenCalledTimes(1)
  })

  it("error draws no digits; loading draws skeletons", () => {
    const { rerender } = render(<CodeDisplay {...at(20)} error="unsupported algorithm" />)
    expect(root()).toHaveAttribute("data-state", "error")
    expect(screen.getByText(/Can't make a code: unsupported algorithm/)).toBeInTheDocument()
    expect(within(root()).queryByText("482")).toBeNull()
    rerender(<CodeDisplay {...at(20)} loading />)
    expect(root()).toHaveAttribute("data-state", "loading")
    expect(document.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0)
  })

  it("Steam renders five uppercase characters as one group; 8 digits as 4+4", () => {
    const { rerender } = render(<CodeDisplay variant="steam" code="bcdfg" period={30} expiresAt={1000} now={980} />)
    expect(within(root()).getByText("BCDFG")).toBeInTheDocument()
    rerender(<CodeDisplay digits={8} code="48291733" period={30} expiresAt={1000} now={980} />)
    expect(within(root()).getByText("4829")).toBeInTheDocument()
    expect(within(root()).getByText("1733")).toBeInTheDocument()
  })

  it("reduced motion skips the rollover crossfade", () => {
    const original = window.matchMedia
    window.matchMedia = ((q: string) => ({ ...original(q), matches: q.includes("reduced-motion") })) as typeof window.matchMedia
    try {
      const { rerender } = render(<CodeDisplay {...at(20)} />)
      rerender(<CodeDisplay {...base} code="330558" next="771234" now={1000} expiresAt={1030} />)
      expect(document.querySelector('[data-slot="code-display-code"]')).not.toHaveAttribute("data-rolling")
    } finally {
      window.matchMedia = original
    }
    const { rerender } = render(<CodeDisplay {...at(20)} issuer="Motion" />)
    rerender(<CodeDisplay {...base} issuer="Motion" code="330558" next="771234" now={1000} expiresAt={1030} />)
    const codes = document.querySelectorAll('[data-slot="code-display-code"]')
    expect(codes[codes.length - 1]).toHaveAttribute("data-rolling", "true")
  })
})

describe("CodeDisplay 1.0: layouts and the segmented countdown", () => {
  const cells = () => Array.from(document.querySelectorAll('[data-slot="progress-segment"]'))

  it("field is the default; density still maps (detail → field, list → row, compact → compact)", () => {
    const { rerender } = render(<CodeDisplay {...at(18)} />)
    expect(root()).toHaveAttribute("data-layout", "field")
    rerender(<CodeDisplay {...at(18)} density="list" />)
    expect(root()).toHaveAttribute("data-layout", "row")
    rerender(<CodeDisplay {...at(18)} density="compact" />)
    expect(root()).toHaveAttribute("data-layout", "compact")
    rerender(<CodeDisplay {...at(18)} density="list" layout="tile" />)
    expect(root()).toHaveAttribute("data-layout", "tile")
  })

  it("a solid bar in the live colour with the seconds in words; critical bar and seconds near expiry", () => {
    const bar = () => document.querySelector('[data-slot="progress"]')!
    const { rerender } = render(<CodeDisplay {...at(18)} />)
    expect(cells()).toHaveLength(0)
    expect(bar()).toHaveAttribute("data-variant", "bar")
    expect(bar()).toHaveAttribute("data-fill", "live")
    const seconds = document.querySelector('[data-slot="code-display-timer"]')!
    expect(seconds).toHaveTextContent("18s")
    expect(seconds).toHaveClass("type-overline", "text-secondary-live")
    rerender(<CodeDisplay {...at(4)} />)
    expect(bar()).toHaveAttribute("data-fill", "critical")
    expect(document.querySelector('[data-slot="code-display-timer"]')).toHaveClass("text-critical-text")
    // The countdown is drawn, not spoken: the group's label carries the seconds.
    expect(document.querySelector('[data-slot="progress"]')).toHaveAttribute("aria-hidden", "true")
  })

  it("each layout sets the code in its Figma role", () => {
    const code = () => document.querySelector('[data-slot="code-display-code"]')!
    const { rerender } = render(<CodeDisplay {...at(18)} layout="field" />)
    expect(code()).toHaveClass("type-number-count")
    rerender(<CodeDisplay {...at(18)} layout="row" />)
    expect(code()).toHaveClass("type-number-count")
    rerender(<CodeDisplay {...at(18)} layout="tile" />)
    expect(code()).toHaveClass("type-number-count")
    expect(root()).toHaveClass("bg-surface-raised", "rule-box")
  })

  it("the issuer sits over the account 10 apart in a tile and 4 in a row, as the Lockdown codes screens draw them; the compact row keeps them touching", () => {
    const who = () => document.querySelector('[data-slot="code-display-issuer"]')!.parentElement!
    const { rerender } = render(<CodeDisplay {...at(18)} layout="tile" issuer="GitHub" account="mira@studio.dev" />)
    expect(who()).toHaveClass("flex-col", "gap-2.5")
    rerender(<CodeDisplay {...at(18)} layout="row" issuer="GitHub" account="mira@studio.dev" />)
    expect(who()).toHaveClass("flex-col", "gap-1")
    rerender(<CodeDisplay {...at(18)} layout="compact" issuer="GitHub" account="mira@studio.dev" />)
    expect(who().className).not.toMatch(/(^|\s)gap-/)
  })

  it("the field layout is the code on an item (Lockdown Desktop / 01): no hairline above, the code centred after a label that hugs its words, the bar 10 under it", () => {
    const { rerender } = render(<CodeDisplay {...at(18)} layout="field" label="Steam Guard" />)
    expect(root()).toHaveAttribute("data-rule", "none")
    expect(root().className.split(" ")).not.toContain("rule-t")
    const label = document.querySelector('[data-slot="code-display-label"]') as HTMLElement
    // The label hugs its words: no fixed column, so the code is centred between it and the seconds.
    expect(label.className).not.toContain("w-(--c-field-row-label-width)")
    expect(label).toHaveClass("type-overline", "shrink-0")
    const codeArea = document.querySelector('[data-slot="code-display-copy"]')!.parentElement!
    expect(codeArea).toHaveClass("flex-1", "justify-center", "@max-lg/row:justify-start")
    // 10 under the code's line and 14 above the row's end: the stack's 8 and 12, and 2 on each
    // side of the bar from its own row, so the forms without a bar stay on the 4px grid.
    const stack = root().firstElementChild as HTMLElement
    expect(stack).toHaveClass("gap-2", "pb-3")
    expect(document.querySelector('[data-slot="code-display-bar-row"]')).toHaveClass("my-0.5")
    // A field that stands alone can ask for the hairline.
    rerender(<CodeDisplay {...at(18)} layout="field" label="Steam Guard" rule="top" />)
    expect(root().className.split(" ")).toContain("rule-t")
  })

  it("a row or a tile is one target: the copy button's hit area covers it, except while concealed", () => {
    const { rerender } = render(<CodeDisplay {...at(18)} layout="tile" />)
    expect(screen.getByRole("button", { name: "Copy code" }).className).toContain("after:inset-0")
    rerender(<CodeDisplay {...at(18)} layout="tile" concealed />)
    expect(screen.getByRole("button", { name: "Copy code" }).className).not.toContain("after:inset-0")
  })

  it("concealed: a Show action reveals the code for this period", () => {
    render(<CodeDisplay {...at(20)} concealed />)
    expect(within(root()).queryByText("482")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Show code" }))
    expect(within(root()).getByText("482")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Show code" })).toBeNull()
  })

  it("the counter kind: no cells, no seconds; Counter 14 and Next code", () => {
    render(<CodeDisplay variant="hotp" issuer="Router admin" counter={14} code="330918" onAdvance={() => {}} />)
    expect(cells()).toHaveLength(0)
    expect(document.querySelector('[data-slot="code-display-counter"]')).toHaveTextContent("Counter 14")
    expect(screen.getByRole("button", { name: "Next code" })).toHaveClass("type-overline")
  })

  it("the field layout's label: the label prop, else the issuer, else One-time code", () => {
    const label = () => document.querySelector('[data-slot="code-display-label"]')
    const { rerender } = render(<CodeDisplay {...at(18)} label="Steam Guard" />)
    expect(label()).toHaveTextContent("Steam Guard")
    rerender(<CodeDisplay {...at(18)} />)
    expect(label()).toHaveTextContent("GitHub")
    rerender(<CodeDisplay {...at(18)} issuer={undefined} />)
    expect(label()).toHaveTextContent("One-time code")
  })

  it("the copy countdown reads as words on the copy control, in the live colour", async () => {
    render(<CodeDisplay {...at(20)} clipboardTimer={12} onCopy={() => {}} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }))
    })
    const status = document.querySelector('[data-slot="code-display-copy-status"]')!
    expect(status).toHaveTextContent("Clears in 12 s")
    expect(status).toHaveClass("text-secondary-live")
    expect(screen.getByRole("button", { name: "Copy code" })).toContainElement(status as HTMLElement)
  })

  it("CodeDisplayList layout=grid lays tiles in as many columns as fit", () => {
    render(
      <CodeDisplayList layout="grid">
        <CodeDisplay {...at(18)} layout="tile" />
      </CodeDisplayList>
    )
    const list = document.querySelector('[data-slot="code-display-list"]')!
    expect(list).toHaveAttribute("data-layout", "grid")
    expect(list.className).toContain("grid-cols-[repeat(auto-fill,minmax(var(--c-code-tile-min-width),1fr))]")
  })
})

describe("CodeDisplay menu: the trailing ⋯ (contract 5.1c C18, Lockdown LA5)", () => {
  const menu = (onOpen?: () => void, onLarge?: () => void) => (
    <>
      <AdaptiveMenuItem icon="launch" onSelect={onOpen}>
        Open item
      </AdaptiveMenuItem>
      <AdaptiveMenuItem icon="text--scale" onSelect={onLarge}>
        Show large type
      </AdaptiveMenuItem>
      <CodeDisplayMenuItem action="reveal" />
      <CodeDisplayMenuItem action="copy" />
    </>
  )
  const more = (name = "More actions for GitHub") => screen.getByRole("button", { name })
  const openMenu = async (name?: string) => {
    await act(async () => {
      fireEvent.click(more(name))
    })
    return screen.findByRole("menu")
  }
  const items = (menuEl: HTMLElement) => within(menuEl).getAllByRole("menuitem").map((i) => i.textContent)

  it.each(["field", "row", "tile"] as const)("%s: a real button, always shown, named for the code, above the row's copy target", (layout) => {
    render(<CodeDisplay {...at(20)} layout={layout} menu={menu()} />)
    const button = more()
    expect(button.tagName).toBe("BUTTON")
    expect(button).toHaveAttribute("data-overflow-menu")
    // Above a row's or a tile's stretched copy target, so a press on it never copies.
    const wrap = root().querySelector('[data-slot="code-display-menu"]') as HTMLElement
    expect(wrap.className.split(" ")).toEqual(expect.arrayContaining(["relative", "z-10"]))
    expect(wrap).toContainElement(button)
  })

  it("compact draws no ⋯ (a popup's line has its own row menu)", () => {
    render(<CodeDisplay {...at(20)} layout="compact" menu={menu()} />)
    expect(screen.queryByRole("button", { name: /More actions/ })).toBeNull()
  })

  it("the field layout names it after its label", () => {
    render(<CodeDisplay {...at(20)} label="Steam Guard" menu={menu()} />)
    expect(more("More actions for Steam Guard")).toBeInTheDocument()
  })

  it("its copy row runs the code's own copy: onCopy, the countdown on the copy control, one clear", async () => {
    const onCopy = vi.fn()
    const onClear = vi.fn()
    render(<CodeDisplay {...at(20)} clipboardTimer={10} onCopy={onCopy} onClipboardClear={onClear} menu={menu()} />)
    const m = await openMenu()
    expect(items(m)).toEqual(["Open item", "Show large type", "Copy code"])
    vi.useFakeTimers()
    await act(async () => {
      fireEvent.click(within(m).getByRole("menuitem", { name: "Copy code" }))
    })
    expect(onCopy).toHaveBeenCalledWith("482917", "code")
    expect(live()).toHaveTextContent("Copied. Clipboard clears in 10 seconds.")
    expect(screen.getByRole("button", { name: "Copy code" })).toHaveTextContent("10")
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it("in the last seconds its copy row takes the next code, as the code itself does", async () => {
    const onCopy = vi.fn()
    render(<CodeDisplay {...at(2)} onCopy={onCopy} menu={menu()} />)
    const m = await openMenu()
    await act(async () => {
      fireEvent.click(within(m).getByRole("menuitem", { name: "Copy the next code" }))
    })
    expect(onCopy).toHaveBeenCalledWith("330558", "next")
  })

  it("inside a crown jewel its copy row asks for the use proof first", async () => {
    const onCopy = vi.fn()
    const requestProof = vi.fn(() => Promise.resolve(false))
    const { CrownJewelSurface } = await import("./crown-jewel")
    render(
      <CrownJewelSurface host="app" title="Steam Guard" requestProof={requestProof}>
        <CodeDisplay {...at(20)} onCopy={onCopy} menu={menu()} />
      </CrownJewelSurface>
    )
    const m = await openMenu()
    await act(async () => {
      fireEvent.click(within(m).getByRole("menuitem", { name: "Copy code" }))
    })
    expect(requestProof).toHaveBeenCalledWith("use")
    expect(onCopy).not.toHaveBeenCalled()
  })

  it("concealed: a Show code row reveals it for this period; a press anywhere else in the menu never does", async () => {
    const onOpen = vi.fn()
    render(<CodeDisplay {...at(20)} layout="row" concealed menu={menu(onOpen)} />)
    expect(root()).toHaveAttribute("data-state", "concealed")
    // The ⋯ itself does not reveal by reaching the row.
    let m = await openMenu()
    expect(root()).toHaveAttribute("data-state", "concealed")
    expect(items(m)).toEqual(["Open item", "Show large type", "Show code", "Copy code"])
    // An app's row, drawn in a portal, does not reveal it by bubbling to the row either.
    await act(async () => {
      fireEvent.click(within(m).getByRole("menuitem", { name: "Open item" }))
    })
    expect(onOpen).toHaveBeenCalledOnce()
    expect(root()).toHaveAttribute("data-state", "concealed")
    m = await openMenu()
    await act(async () => {
      fireEvent.click(within(m).getByRole("menuitem", { name: "Show code" }))
    })
    expect(root()).toHaveAttribute("data-state", "default")
    expect(within(root()).getByText("482")).toBeInTheDocument()
  })

  it("a CodeDisplayMenuItem outside a code's menu is a mistake, said at once", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<CodeDisplayMenuItem action="copy" />)).toThrow(/inside a CodeDisplay/)
    quiet.mockRestore()
  })
})

describe("CodeDisplay copy={false}: display only (Lockdown 27)", () => {
  it("compact with copy off draws the digits but no copy control; a click or Enter copies nothing", () => {
    const onCopy = vi.fn()
    render(<CodeDisplay {...at(20)} layout="compact" copy={false} onCopy={onCopy} />)
    expect(root()).toHaveAttribute("data-copy", "off")
    expect(screen.queryByRole("button", { name: /Copy/ })).toBeNull()
    expect(document.querySelector('[data-slot="code-display-copy"]')).toBeNull()
    const value = document.querySelector('[data-slot="code-display-value"]') as HTMLElement
    expect(within(value).getAllByText(/^(482|917)$/).map((g) => g.textContent)).toEqual(["482", "917"])
    fireEvent.click(value)
    fireEvent.click(root())
    fireEvent.keyDown(root(), { key: "Enter" })
    fireEvent.keyDown(root(), { key: " " })
    expect(onCopy).not.toHaveBeenCalled()
    expect(document.querySelector('[data-slot="code-display-copy-status"]')).toBeNull()
  })

  it("the code is still read out by its group's name, and is no Tab stop of its own", () => {
    render(<CodeDisplay {...at(20)} layout="compact" copy={false} />)
    expect(screen.getByRole("group", { name: /Code for GitHub, sean: 4 8 2, 9 1 7/ })).toBeInTheDocument()
    expect(root()).not.toHaveAttribute("tabindex")
    // Not an interactive row: no hover wash.
    expect(root().className).not.toContain("hover:bg-state-hover")
  })

  it("concealed, it still reveals on Enter: Show is not a copy", () => {
    render(<CodeDisplay {...at(20)} layout="compact" copy={false} concealed />)
    expect(root()).toHaveAttribute("tabindex", "0")
    fireEvent.keyDown(root(), { key: "Enter" })
    expect(root()).toHaveAttribute("data-state", "default")
    expect(screen.queryByRole("button", { name: /Copy/ })).toBeNull()
  })

  it("its menu's copy row is disabled too: the row's own button is the one copy", async () => {
    const onCopy = vi.fn()
    render(
      <CodeDisplay
        {...at(20)}
        layout="row"
        copy={false}
        onCopy={onCopy}
        menu={<CodeDisplayMenuItem action="copy">Copy code</CodeDisplayMenuItem>}
      />
    )
    fireEvent.click(screen.getByRole("button", { name: /More actions/ }))
    const item = await screen.findByRole("menuitem", { name: /Copy code/ })
    expect(item).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(item)
    expect(onCopy).not.toHaveBeenCalled()
  })

  it("copy is on by default: the digits are the copy control", () => {
    render(<CodeDisplay {...at(20)} layout="compact" />)
    expect(root()).not.toHaveAttribute("data-copy")
    expect(screen.getByRole("button", { name: "Copy code" })).toBeInTheDocument()
  })
})
