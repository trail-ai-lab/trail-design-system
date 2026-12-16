import { describe, expect, it } from "vitest"

import { splitAtNames, studentNamePattern } from "./student-names"

const bold = (text: string, names: string[]) =>
  splitAtNames(text, studentNamePattern(names))
    .filter((part) => part.isName)
    .map((part) => part.text)

describe("student names in text", () => {
  it("finds whole names, first names and possessives", () => {
    expect(
      bold("Rosa Diaz timed it. Rosa's run beat Sofía.", ["Rosa Diaz", "Sofía"])
    ).toEqual(["Rosa Diaz", "Rosa", "Sofía"])
  })

  it("leaves longer words and other capitals alone", () => {
    expect(
      bold("Anna, Ana-Maria and Anaïs will ask Ana.", ["Ana", "Will"])
    ).toEqual(["Ana"])
  })

  it("finds names in text written without spaces", () => {
    expect(bold("Rosa说球更快，李明同意。", ["Rosa", "李明"])).toEqual([
      "Rosa",
      "李明",
    ])
  })

  it("doesn't take a placeholder's first word for a name", () => {
    expect(bold("Student 1 helped a Student.", ["Student 1"])).toEqual([
      "Student 1",
    ])
  })

  it("keeps the text, also in pieces", () => {
    const text = "So Rosa Diaz agreed."
    const pattern = studentNamePattern(["Rosa Diaz"])
    expect(splitAtNames(text, pattern, 0, 8)).toEqual([
      { text: "So ", isName: false },
      { text: "Rosa ", isName: true },
    ])
    expect(splitAtNames(text, studentNamePattern([]))).toEqual([
      { text, isName: false },
    ])
  })
})
