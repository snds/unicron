import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Icon } from "../components/icon"
import { SpokenWords, spokenName, spokenText } from "./spoken-name"

const Own = () => <>words nobody can see from here</>

describe("spokenText", () => {
  it("joins the words a node shows, and leaves out decoration", () => {
    expect(spokenText([<Icon key="i" name="add" />, "Shared with ", <b key="b">you</b>, <i key="h" aria-hidden="true">2</i>])).toBe("Shared with you")
  })

  it("is null when a part may draw words of its own", () => {
    expect(spokenText(["Tasks", <Own key="o" />])).toBeNull()
    expect(spokenText(<span aria-label="Ana">A</span>)).toBeNull()
  })
})

describe("spokenName", () => {
  it("puts the words after the label in one piece, or gives nothing to guess with", () => {
    expect(spokenName("Comments", "3")).toBe("Comments, 3")
    expect(spokenName(<Own />, "3")).toBeUndefined()
    expect(spokenName(<Icon name="add" />, "3")).toBeUndefined()
  })
})

describe("SpokenWords", () => {
  it("starts with a space and no comma", () => {
    const { container } = render(<SpokenWords>2 on</SpokenWords>)
    expect(container.textContent).toBe(" 2 on")
  })
})
