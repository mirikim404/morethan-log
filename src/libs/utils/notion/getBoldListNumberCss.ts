import { Block, ExtendedRecordMap } from "notion-types"
import { getBlockValue, uuidToId } from "notion-utils"
import { isBoldLine } from "./isBoldLine"

// 항목 전체가 굵은 글씨인 번호 목록은 원 숫자(① ②)도 굵게 만든다.
// "일부만 굵은 항목"은 CSS만으로 구분할 수 없어서 블록별로 스타일을 만든다.
// 안쪽 단계(a. i.) 목록에도 부모와 같은 블록 클래스가 붙으므로 decimal로 바깥 단계만 고른다.
export const getBoldListNumberCss = (recordMap: ExtendedRecordMap): string => {
  const selectors: string[] = []
  Object.values(recordMap.block).forEach((entry) => {
    const block = getBlockValue(entry) as Block | undefined
    if (block?.type !== "numbered_list") return
    if (!isBoldLine(block.properties?.title)) return
    selectors.push(
      `.notion .notion-block-${uuidToId(
        block.id
      )}[style*="decimal"] > li::marker`
    )
  })
  return selectors.length ? `${selectors.join(",")}{font-weight:600}` : ""
}
