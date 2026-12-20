import { describe, expect, test } from "bun:test"
import { LightBurnBaseElement } from "../lib/classes/LightBurnBaseElement"
import { LightBurnProject } from "../lib/classes/elements/LightBurnProject"
import { ShapeBitmap } from "../lib/classes/elements/shapes/ShapeBitmap"
import { ShapeEllipse } from "../lib/classes/elements/shapes/ShapeEllipse"
import { ShapePath } from "../lib/classes/elements/shapes/ShapePath"
import { ShapeText } from "../lib/classes/elements/shapes/ShapeText"

describe("ShapeEllipse, ShapeText, and ShapeBitmap XML roundtrip", () => {
  test("ShapeEllipse roundtrips Type, dimensions, cutIndex, locked, and xform", () => {
    const ellipse = new ShapeEllipse()
    ellipse.rx = 30
    ellipse.ry = 20
    ellipse.cutIndex = 2
    ellipse.locked = true
    ellipse.xform = [1, 0, 0, 1, 15, 25]

    const project = new LightBurnProject({
      appVersion: "1.7.03",
      formatVersion: "1",
      children: [ellipse],
    })

    const xml = project.getString()
    expect(xml).toContain('Type="Ellipse"')
    expect(xml).toContain('Rx="30"')
    expect(xml).toContain('Ry="20"')

    const parsed = LightBurnBaseElement.parse(xml)
    expect(parsed).toBeInstanceOf(LightBurnProject)
    if (parsed instanceof LightBurnProject) {
      expect(parsed.children).toHaveLength(1)
      const shape = parsed.children[0]
      expect(shape).toBeInstanceOf(ShapeEllipse)
      if (shape instanceof ShapeEllipse) {
        expect(shape.rx).toBe(30)
        expect(shape.ry).toBe(20)
        expect(shape.cutIndex).toBe(2)
        expect(shape.locked).toBe(true)
        expect(shape.xform).toEqual([1, 0, 0, 1, 15, 25])
      }
    }
  })

  test("ShapeText roundtrips Type, text, font, cutIndex, and BackupPath", () => {
    const text = new ShapeText()
    text.text = "GND"
    text.font = "Arial"
    text.cutIndex = 3
    text.locked = false
    text.xform = [1, 0, 0, 1, 10, 20]
    text.backupPath = new ShapePath({
      cutIndex: 3,
      verts: [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 5 },
      ],
      prims: [{ type: 0 }, { type: 0 }, { type: 0 }],
      isClosed: true,
    })

    const project = new LightBurnProject({
      appVersion: "1.7.03",
      formatVersion: "1",
      children: [text],
    })

    const xml = project.getString()
    expect(xml).toContain('Type="Text"')
    expect(xml).toContain('Text="GND"')
    expect(xml).toContain('Font="Arial"')
    expect(xml).toContain("<BackupPath ")

    const parsed = LightBurnBaseElement.parse(xml)
    expect(parsed).toBeInstanceOf(LightBurnProject)
    if (parsed instanceof LightBurnProject) {
      expect(parsed.children).toHaveLength(1)
      const shape = parsed.children[0]
      expect(shape).toBeInstanceOf(ShapeText)
      if (shape instanceof ShapeText) {
        expect(shape.text).toBe("GND")
        expect(shape.font).toBe("Arial")
        expect(shape.cutIndex).toBe(3)
        expect(shape.locked).toBe(false)
        expect(shape.xform).toEqual([1, 0, 0, 1, 10, 20])
        expect(shape.backupPath).toBeInstanceOf(ShapePath)
        expect(shape.backupPath?.verts).toEqual([
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 5, y: 5 },
        ])
      }
    }
  })

  test("ShapeBitmap roundtrips Type, dimensions, flags, data, and imaging settings", () => {
    const bitmap = new ShapeBitmap()
    bitmap.w = 64
    bitmap.h = 32
    bitmap.cutIndex = 1
    bitmap.grayscale = true
    bitmap.negative = false
    bitmap.dataBase64 = "AAECAw=="
    bitmap.dpi = 300
    bitmap.ditherMode = "jarvis"
    bitmap.halftone = true
    bitmap.brightnessAdjust = 5
    bitmap.contrastAdjust = -2
    bitmap.gammaAdjust = 1.2
    bitmap.xform = [1, 0, 0, 1, 4, 8]

    const project = new LightBurnProject({
      appVersion: "1.7.03",
      formatVersion: "1",
      children: [bitmap],
    })

    const xml = project.getString()
    expect(xml).toContain('Type="Bitmap"')
    expect(xml).toContain('W="64"')
    expect(xml).toContain('H="32"')
    expect(xml).toContain('Data="AAECAw=="')

    const parsed = LightBurnBaseElement.parse(xml)
    expect(parsed).toBeInstanceOf(LightBurnProject)
    if (parsed instanceof LightBurnProject) {
      expect(parsed.children).toHaveLength(1)
      const shape = parsed.children[0]
      expect(shape).toBeInstanceOf(ShapeBitmap)
      if (shape instanceof ShapeBitmap) {
        expect(shape.w).toBe(64)
        expect(shape.h).toBe(32)
        expect(shape.cutIndex).toBe(1)
        expect(shape.grayscale).toBe(true)
        expect(shape.negative).toBe(false)
        expect(shape.dataBase64).toBe("AAECAw==")
        expect(shape.dpi).toBe(300)
        expect(shape.ditherMode).toBe("jarvis")
        expect(shape.halftone).toBe(true)
        expect(shape.brightnessAdjust).toBe(5)
        expect(shape.contrastAdjust).toBe(-2)
        expect(shape.gammaAdjust).toBe(1.2)
        expect(shape.xform).toEqual([1, 0, 0, 1, 4, 8])
      }
    }
  })
})
