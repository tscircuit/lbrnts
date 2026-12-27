import { expect, test } from "bun:test"
import { LightBurnProject } from "../../lib/classes/elements/LightBurnProject"
import { VariableText } from "../../lib/classes/elements/VariableText"

test("saving a project preserves the variable text counter and edits", () => {
  const project = LightBurnProject.parse(`<LightBurnProject>
    <VariableText>
      <Start Value="0"/><End Value="999"/><Current Value="20"/>
      <Increment Value="2"/><AutoAdvance Value="0"/>
    </VariableText>
  </LightBurnProject>`) as LightBurnProject

  const counter = project.children[0] as VariableText
  counter.current = 22
  const xml = project.getString()
  expect(xml).toContain('<AutoAdvance Value="0"/>')
  const saved = LightBurnProject.parse(xml) as LightBurnProject
  expect(saved.children[0]).toMatchObject({
    start: 0,
    end: 999,
    current: 22,
    increment: 2,
    autoAdvance: false,
  })
})

test("only defined variable text settings are written", () => {
  const counter = new VariableText()
  expect(counter.getString()).toBe("<VariableText/>")
  counter.current = 0
  counter.autoAdvance = true
  expect(counter.getString()).toBe(`<VariableText>
    <Current Value="0"/>
    <AutoAdvance Value="1"/>
</VariableText>`)
})
