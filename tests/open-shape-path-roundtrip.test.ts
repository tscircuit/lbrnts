import { expect, test } from "bun:test"
import {
  CutSetting,
  LightBurnProject,
  ShapePath,
  generateLightBurnSvg,
} from "../lib"

test("serializes and round-trips open 2-vertex and 3-vertex ShapePath without corrupting PrimList", () => {
  const project = new LightBurnProject({
    appVersion: "1.7.03",
    formatVersion: "1",
    children: [
      new CutSetting({ index: 0, name: "Cut", type: "Cut" }),
      // 2-vertex open line segment (N verts, N-1 prims)
      new ShapePath({
        cutIndex: 0,
        isClosed: false,
        verts: [
          { x: 0, y: 0 },
          { x: 10, y: 0 },
        ],
        prims: [{ type: 0 }],
      }),
      // 3-vertex open L-shaped polyline (N verts, N-1 prims)
      new ShapePath({
        cutIndex: 0,
        isClosed: false,
        verts: [
          { x: 0, y: 5 },
          { x: 10, y: 5 },
          { x: 10, y: 15 },
        ],
        prims: [{ type: 0 }, { type: 0 }],
      }),
    ],
  })

  const xml = project.getString()
  expect(xml).toContain("<PrimList>L0 1</PrimList>")
  expect(xml).toContain("<PrimList>L0 1L1 2</PrimList>")
  expect(xml).not.toContain("<PrimList>L0 0</PrimList>")
  expect(xml).not.toContain("<PrimList>L0 1L1 0</PrimList>")

  const parsed = LightBurnProject.parse(xml)
  expect(parsed).toBeInstanceOf(LightBurnProject)
  if (!(parsed instanceof LightBurnProject)) {
    throw new Error("Expected LightBurnProject")
  }
  const paths = parsed.children.filter(
    (c): c is ShapePath => c instanceof ShapePath,
  )
  expect(paths).toHaveLength(2)
  expect(paths[0]!.isClosed).toBe(false)
  expect(paths[0]!.prims).toHaveLength(1)
  expect(paths[1]!.isClosed).toBe(false)
  expect(paths[1]!.prims).toHaveLength(2)

  const svg = generateLightBurnSvg(parsed)
  // Neither open path should be closed with Z or draw a closing line back to start
  expect(svg).toContain("M 0 0 L 10 0")
  expect(svg).toContain("M 0 5 L 10 5 L 10 15")
  expect(svg).not.toContain("M 0 5 L 10 5 L 10 15 L 0 5")
  expect(svg).not.toContain(" Z")
})

test("open ShapePath with prims.length === verts.length does not wrap back to vertex 0", () => {
  const project = new LightBurnProject({
    appVersion: "1.7.03",
    formatVersion: "1",
    children: [
      new CutSetting({ index: 0, name: "Cut", type: "Cut" }),
      new ShapePath({
        cutIndex: 0,
        isClosed: false,
        verts: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 5, y: 5 },
        ],
        prims: [{ type: 0 }, { type: 0 }, { type: 0 }],
      }),
    ],
  })

  const xml = project.getString()
  expect(xml).toContain("<PrimList>L0 1L1 2</PrimList>")

  const svg = generateLightBurnSvg(project)
  expect(svg).toContain("M 0 0 L 5 0 L 5 5")
  expect(svg).not.toContain("L 5 5 L 0 0")
})
