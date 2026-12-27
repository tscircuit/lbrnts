import type { XmlJsonElement } from "../../xml-parsing/xml-parsing-types"
import { LightBurnBaseElement } from "../LightBurnBaseElement"
import { boolish, num } from "./_coerce"

class VariableTextSetting extends LightBurnBaseElement {
  constructor(
    tag: string,
    private value: number,
  ) {
    super()
    this.token = tag
  }

  override getXmlAttributes() {
    return { Value: this.value }
  }
}

export class VariableText extends LightBurnBaseElement {
  start?: number
  end?: number
  current?: number
  increment?: number
  autoAdvance?: boolean

  constructor() {
    super()
    this.token = "VariableText"
  }

  override getChildren(): LightBurnBaseElement[] {
    const settings: [string, number | undefined][] = [
      ["Start", this.start],
      ["End", this.end],
      ["Current", this.current],
      ["Increment", this.increment],
      [
        "AutoAdvance",
        this.autoAdvance === undefined ? undefined : Number(this.autoAdvance),
      ],
    ]
    return settings.flatMap(([tag, value]) =>
      value === undefined ? [] : [new VariableTextSetting(tag, value)],
    )
  }

  static override fromXmlJson(node: XmlJsonElement): VariableText {
    const vt = new VariableText()

    // Parse child elements like <Start Value="..."/>
    if ((node as any).Start?.$) {
      vt.start = num((node as any).Start.$.Value, undefined)
    }
    if ((node as any).End?.$) {
      vt.end = num((node as any).End.$.Value, undefined)
    }
    if ((node as any).Current?.$) {
      vt.current = num((node as any).Current.$.Value, undefined)
    }
    if ((node as any).Increment?.$) {
      vt.increment = num((node as any).Increment.$.Value, undefined)
    }
    if ((node as any).AutoAdvance?.$) {
      vt.autoAdvance = boolish((node as any).AutoAdvance.$.Value, undefined)
    }

    return vt
  }
}

LightBurnBaseElement.register("VariableText", VariableText)
