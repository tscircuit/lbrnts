import type { INode } from "svgson"
import { ShapePath } from "../../classes/elements/shapes/ShapePath"
import {
  addPts,
  apply,
  arrayToMatrix,
  type BBox,
  emptyBox,
  identity,
  matToSvg,
} from "../_math"
import { g, leaf } from "../node-helpers"
import { colorForCutIndex } from "../palette"
import type { ShapeRenderer } from "./index"

export const pathRenderer: ShapeRenderer<ShapePath> = {
  match: (s): s is ShapePath => s instanceof ShapePath,

  bbox: (p): BBox => {
    const xform = p.xform ? arrayToMatrix(p.xform) : identity()
    const pts = p.verts.map((v) => apply(xform, { x: v.x, y: v.y }))
    return addPts(emptyBox(), pts)
  },

  toSvg: (p, options): INode => {
    const xform = p.xform ? arrayToMatrix(p.xform) : identity()
    const transform = matToSvg(xform)
    const stroke = colorForCutIndex(p.cutIndex)

    // Build the path data string
    let d = ""
    const segmentCount = p.isClosed
      ? p.prims.length
      : Math.min(p.prims.length, Math.max(0, p.verts.length - 1))
    for (let i = 0; i < segmentCount; i++) {
      const prim = p.prims[i]!
      const startV = p.verts[i]!
      const endV = p.verts[(i + 1) % p.verts.length]!

      if (i === 0) {
        // First vertex - move to start
        d += `M ${startV.x} ${startV.y}`
      }

      if (prim.type === 0) {
        // LineTo - straight line to next vertex
        d += ` L ${endV.x} ${endV.y}`
      } else if (prim.type === 1) {
        // BezierTo - curved line to next vertex using control points
        // Control points: c0 from start vertex (outgoing), c1 from end vertex (incoming)
        const c0x = startV.c0x ?? startV.x
        const c0y = startV.c0y ?? startV.y
        const c1x = endV.c1x ?? endV.x
        const c1y = endV.c1y ?? endV.y

        // Use cubic bezier for two control points
        d += ` C ${c0x} ${c0y} ${c1x} ${c1y} ${endV.x} ${endV.y}`
      }
    }

    // Close the path only if it's a closed path
    if (d.length > 0 && p.isClosed) {
      d += " Z"
    }

    return g({ transform }, [
      leaf("path", {
        d,
        fill: "none",
        stroke,
        "stroke-width": String(options.strokeWidth),
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }),
    ])
  },
}
