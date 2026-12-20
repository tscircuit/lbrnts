import type { XmlJsonElement } from "../../../xml-parsing/xml-parsing-types"
import { LightBurnBaseElement } from "../../LightBurnBaseElement"
import { num } from "../_coerce"
import { ShapeBase } from "./ShapeBase"

export class ShapeEllipse extends ShapeBase {
  rx?: number
  ry?: number

  constructor() {
    super()
    this.token = "Shape.Ellipse"
  }

  override getXmlAttributes(): Record<
    string,
    string | number | boolean | undefined
  > {
    return {
      Type: "Ellipse",
      ...this.getShapeXmlAttributes(),
      Rx: this.rx,
      Ry: this.ry,
    }
  }

  static override fromXmlJson(node: XmlJsonElement): ShapeEllipse {
    const ellipse = new ShapeEllipse()
    const common = ShapeBase.readCommon(node)
    Object.assign(ellipse, common)

    if (node.$) {
      ellipse.rx = num(node.$.Rx, undefined)
      ellipse.ry = num(node.$.Ry, undefined)
    }

    return ellipse
  }
}

LightBurnBaseElement.register("Shape.Ellipse", ShapeEllipse)
