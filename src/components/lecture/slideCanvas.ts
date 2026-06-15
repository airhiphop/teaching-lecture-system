export interface SlideCanvasSize {
  width: number
  height: number
}

export const lectureSlideCanvas = {
  width: 1600,
  height: 1000,
  previewMaxWidth: 1180,
  minScale: 0.1,
} as const

export const lectureSlideAspectRatio = lectureSlideCanvas.width / lectureSlideCanvas.height

export function fitSlideCanvas(available: SlideCanvasSize): SlideCanvasSize {
  if (available.width <= 0 || available.height <= 0) {
    return {
      width: lectureSlideCanvas.previewMaxWidth,
      height: lectureSlideCanvas.previewMaxWidth / lectureSlideAspectRatio,
    }
  }

  let width = available.width
  let height = width / lectureSlideAspectRatio

  if (height > available.height) {
    height = available.height
    width = height * lectureSlideAspectRatio
  }

  return {
    width: Math.floor(width),
    height: Math.floor(height),
  }
}

export function resolveSlideCanvasScale(available: SlideCanvasSize, teaching: boolean): number {
  const fitted = fitSlideCanvas(available)
  const targetWidth = teaching
    ? fitted.width
    : Math.min(fitted.width, lectureSlideCanvas.previewMaxWidth)

  return Math.max(lectureSlideCanvas.minScale, targetWidth / lectureSlideCanvas.width)
}

export function renderedSlideCanvasSize(scale: number): SlideCanvasSize {
  return {
    width: lectureSlideCanvas.width * scale,
    height: lectureSlideCanvas.height * scale,
  }
}
