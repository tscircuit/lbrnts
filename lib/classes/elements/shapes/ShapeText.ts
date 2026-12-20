import type { XmlJsonElement } from "../../../xml-parsing/xml-parsing-types"
import { LightBurnBaseElement } from "../../LightBurnBaseElement"
import { str } from "../_coerce"
import { ShapeBase } from "./ShapeBase"
import { ShapePath } from "./ShapePath"

export class ShapeText extends ShapeBase {
  text?: string
  font?: string
  backupPath?: ShapePath

  constructor() {
    super()
    this.token = "Shape.Text"
  }

  override getXmlAttributes(): Record<
    string,
    string | number | boolean | undefined
  > {
    return {
      Type: "Text",
      ...this.getShapeXmlAttributes(),
      Text: this.text,
      Font: this.font,
    }
  }

  override getChildren(): LightBurnBaseElement[] {
    const children = super.getChildren()
    if (this.backupPath) {
      children.push(new BackupPathElement(this.backupPath))
    }
    return children
  }

  static override fromXmlJson(node: XmlJsonElement): ShapeText {
    const text = new ShapeText()
    const common = ShapeBase.readCommon(node)
    Object.assign(text, common)

    if (node.$) {
      text.text = str(node.$.Text, undefined)
      text.font = str(node.$.Font, undefined)
    }

    // Optionally parse BackupPath
    const backupPath = (node as any).BackupPath
    if (backupPath) {
      text.backupPath = ShapePath.fromXmlJson(backupPath)
    }

    return text
  }
}

LightBurnBaseElement.register("Shape.Text", ShapeText)

class BackupPathElement extends LightBurnBaseElement {
  private backupPath: ShapePath

  constructor(backupPath: ShapePath) {
    super()
    this.token = "BackupPath"
    this.backupPath = backupPath
  }

  override getXmlTag(): string {
    return "BackupPath"
  }

  override getXmlAttributes(): Record<
    string,
    string | number | boolean | undefined
  > {
    return this.backupPath.getXmlAttributes()
  }

  override getChildren(): LightBurnBaseElement[] {
    return this.backupPath.getChildren()
  }
}
