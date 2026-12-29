import { Decoration } from "notion-types"

// 공백을 뺀 줄 전체가 굵은 글씨인지 확인한다
export const isBoldLine = (title?: Decoration[]) =>
  !!title?.length &&
  title.every(
    ([text, formats]) =>
      !text.trim() || formats?.some(([format]) => format === "b")
  )
