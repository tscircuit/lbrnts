import { LightBurnBaseElement } from "./classes/LightBurnBaseElement"
import { CutSetting } from "./classes/elements/CutSetting"
import { LightBurnProject } from "./classes/elements/LightBurnProject"
import { ShapeBase } from "./classes/elements/shapes/ShapeBase"
import { filterShapeForCutIndex } from "./filter-shape-for-cut-index"

export interface SplitLightBurnProjectFile {
  fileName: string
  content: string
  cutIndex: number
  cutSettingName: string
  shapeCount: number
}

export function splitLightBurnProjectByCutSetting(
  input: string | LightBurnProject,
  originalFileName?: string,
): SplitLightBurnProjectFile[] {
  let project: LightBurnProject
  if (input instanceof LightBurnProject) {
    project = input
  } else {
    const parsed = LightBurnBaseElement.parse(input)
    if (!(parsed instanceof LightBurnProject)) {
      throw new Error("Expected a LightBurnProject XML document")
    }
    project = parsed
  }

  let folderName: string | undefined
  if (originalFileName) {
    const rawLeaf = originalFileName.split(/[\\/]/).pop() ?? originalFileName
    folderName =
      rawLeaf
        .replace(/\.lbrn2?$/i, "")
        .trim()
        .toLowerCase()
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "cut-index-0"
  }

  const usedFileNames = new Set<string>()
  const files: SplitLightBurnProjectFile[] = []

  for (const cutSetting of project.children) {
    if (!(cutSetting instanceof CutSetting) || cutSetting.index === undefined) {
      continue
    }

    const cutIndex = cutSetting.index
    const cutSettingName = cutSetting.name ?? `CutIndex ${cutIndex}`
    const children: LightBurnBaseElement[] = []
    let shapeCount = 0

    for (const child of project.children) {
      if (child instanceof CutSetting) {
        if (child === cutSetting) children.push(child)
        continue
      }
      if (child instanceof ShapeBase) {
        const result = filterShapeForCutIndex(child, { cutIndex })
        if (result.shape) children.push(result.shape)
        shapeCount += result.count
        continue
      }
      children.push(child)
    }

    const splitProject = new LightBurnProject({
      appVersion: project.appVersion,
      formatVersion: project.formatVersion,
      materialHeight: project.materialHeight,
      mirrorX: project.mirrorX,
      mirrorY: project.mirrorY,
      children,
    })

    const baseName =
      cutSettingName
        .trim()
        .toLowerCase()
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || `cut-index-${cutIndex}`

    let fileName = `${baseName}.lbrn2`
    let suffix = 2
    while (usedFileNames.has(fileName)) {
      fileName = `${baseName}-${suffix}.lbrn2`
      suffix += 1
    }
    usedFileNames.add(fileName)

    files.push({
      fileName: folderName ? `${folderName}/${fileName}` : fileName,
      content: splitProject.getString(),
      cutIndex,
      cutSettingName,
      shapeCount,
    })
  }

  return files
}
