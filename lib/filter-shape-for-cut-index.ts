import type { LightBurnBaseElement } from "./classes/LightBurnBaseElement"
import { ShapeBase } from "./classes/elements/shapes/ShapeBase"
import { ShapeGroup } from "./classes/elements/shapes/ShapeGroup"

export function filterShapeForCutIndex(
  element: LightBurnBaseElement,
  target: { cutIndex: number; inheritedCutIndex?: number },
): { shape?: LightBurnBaseElement; count: number } {
  if (element instanceof ShapeGroup) {
    const nextInheritedCutIndex = element.cutIndex ?? target.inheritedCutIndex
    const children: LightBurnBaseElement[] = []
    let count = 0

    for (const child of element.children) {
      const result = filterShapeForCutIndex(child, {
        cutIndex: target.cutIndex,
        inheritedCutIndex: nextInheritedCutIndex,
      })
      if (result.shape) children.push(result.shape)
      count += result.count
    }

    if (children.length === 0) return { count: 0 }
    const clone: ShapeGroup = Object.assign(
      Object.create(Object.getPrototypeOf(element)),
      element,
    )
    clone.children = children
    return { shape: clone, count }
  }

  if (!(element instanceof ShapeBase)) {
    return { count: 0 }
  }

  const effectiveCutIndex = element.cutIndex ?? target.inheritedCutIndex
  return effectiveCutIndex === target.cutIndex
    ? { shape: element, count: 1 }
    : { count: 0 }
}
