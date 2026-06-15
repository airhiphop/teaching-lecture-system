import type { LectureAttachmentType, LectureBlockType } from './types'

export type LectureBlockThemePresetId = 'academicInk' | 'semanticContrast'
export type LectureBlockThemeRole = LectureBlockType | LectureAttachmentType

export interface LectureBlockThemeToken {
  label: string
  color: string
  soft: string
  border: string
  text?: string
}

export interface LectureBlockThemePreset {
  id: LectureBlockThemePresetId
  label: string
  description: string
  roles: Record<LectureBlockThemeRole, LectureBlockThemeToken>
}

const neutralText = '#182033'

export const lectureBlockThemePresets: Record<LectureBlockThemePresetId, LectureBlockThemePreset> = {
  academicInk: {
    id: 'academicInk',
    label: 'Academic Ink',
    description: '克制、学术、耐看的讲义色系，适合作为默认授课视觉。',
    roles: {
      text: { label: '正文', color: '#546171', soft: '#f6f7f8', border: '#e0e5e8', text: neutralText },
      definition: { label: '定义', color: '#21493f', soft: '#edf4f1', border: '#cfe0d9', text: neutralText },
      property: { label: '性质', color: '#3f6f62', soft: '#eef6f3', border: '#d3e4de', text: neutralText },
      theorem: { label: '定理', color: '#294f7a', soft: '#edf3fa', border: '#d1dced', text: neutralText },
      corollary: { label: '推论', color: '#5a4b8b', soft: '#f2eff8', border: '#ddd6ef', text: neutralText },
      example: { label: '例题', color: '#a7652a', soft: '#fff3e8', border: '#efd8bd', text: neutralText },
      practice: { label: '练习', color: '#8a6a21', soft: '#fbf6e8', border: '#eadfbd', text: neutralText },
      tip: { label: '提示', color: '#2f7d6b', soft: '#edf8f5', border: '#cce7df', text: neutralText },
      warning: { label: '警告', color: '#b84a42', soft: '#fff0ee', border: '#efc9c5', text: neutralText },
      note: { label: '注记', color: '#596579', soft: '#f3f5f8', border: '#dde2ea', text: neutralText },
      summary: { label: '小结', color: '#244f45', soft: '#eff5f2', border: '#d3e2dc', text: neutralText },
      proof: { label: '证明', color: '#546171', soft: '#f3f5f7', border: '#dde3e8', text: neutralText },
      answer: { label: '解答', color: '#386b8f', soft: '#eef6fb', border: '#cfe2ee', text: neutralText },
      explanation: { label: '说明', color: '#596579', soft: '#f3f5f8', border: '#dde2ea', text: neutralText },
      reference: { label: '拓展', color: '#5a4b8b', soft: '#f2eff8', border: '#ddd6ef', text: neutralText },
    },
  },
  semanticContrast: {
    id: 'semanticContrast',
    label: 'Semantic Contrast',
    description: '区分度更高的编辑识别色系，适合比较块类型和编辑器状态。',
    roles: {
      text: { label: '正文', color: '#596579', soft: '#f6f7f9', border: '#dfe4ea', text: neutralText },
      definition: { label: '定义', color: '#21493f', soft: '#edf4f1', border: '#cfe0d9', text: neutralText },
      property: { label: '性质', color: '#16706d', soft: '#eaf7f5', border: '#c4e5e1', text: neutralText },
      theorem: { label: '定理', color: '#2563a5', soft: '#edf5ff', border: '#cbdff5', text: neutralText },
      corollary: { label: '推论', color: '#7051a0', soft: '#f4effb', border: '#dfd2f1', text: neutralText },
      example: { label: '例题', color: '#b66a1f', soft: '#fff4e6', border: '#efd8b8', text: neutralText },
      practice: { label: '练习', color: '#c35435', soft: '#fff1ec', border: '#efc8bc', text: neutralText },
      tip: { label: '提示', color: '#25875f', soft: '#edf8f2', border: '#c9e7d9', text: neutralText },
      warning: { label: '警告', color: '#c43d3d', soft: '#fff0f0', border: '#efc4c4', text: neutralText },
      note: { label: '注记', color: '#64748b', soft: '#f3f6f9', border: '#dbe3eb', text: neutralText },
      summary: { label: '小结', color: '#0f766e', soft: '#ecf8f6', border: '#c6e6e1', text: neutralText },
      proof: { label: '证明', color: '#475569', soft: '#f2f5f8', border: '#d8e0e8', text: neutralText },
      answer: { label: '解答', color: '#1682a8', soft: '#edf8fc', border: '#c7e5ef', text: neutralText },
      explanation: { label: '说明', color: '#64748b', soft: '#f3f6f9', border: '#dbe3eb', text: neutralText },
      reference: { label: '拓展', color: '#7051a0', soft: '#f4effb', border: '#dfd2f1', text: neutralText },
    },
  },
}

export const defaultLectureBlockThemePresetId: LectureBlockThemePresetId = 'academicInk'

export function getLectureBlockThemeToken(
  role: LectureBlockThemeRole,
  presetId: LectureBlockThemePresetId = defaultLectureBlockThemePresetId,
) {
  const preset = lectureBlockThemePresets[presetId] ?? lectureBlockThemePresets[defaultLectureBlockThemePresetId]

  return preset.roles[role] ?? preset.roles.text
}
