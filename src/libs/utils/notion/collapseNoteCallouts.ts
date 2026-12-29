import { Block, Decoration, ExtendedRecordMap } from "notion-types"
import { getBlockValue } from "notion-utils"

const NOTE_COLOR = "yellow_background"

const isBoldLine = (title?: Decoration[]) =>
  !!title?.length &&
  title.every(
    ([text, formats]) =>
      !text.trim() || formats?.some(([format]) => format === "b")
  )

// 노란 콜아웃(참고)의 내용을 토글 블록으로 한 번 감싸서 접고 펼칠 수 있게 한다.
// 첫 줄 전체가 굵은 글씨면 제목으로 보고 접힌 상태에서도 보여준다.
// recordMap은 react-query 캐시에 있는 값이라 직접 바꾸지 않고 복사본을 만든다.
export const collapseNoteCallouts = (
  recordMap: ExtendedRecordMap
): ExtendedRecordMap => {
  const added: Record<string, { role: "reader"; value: Block }> = {}

  const addBlock = (
    source: Block,
    suffix: string,
    fields: { type: string; properties?: object; content?: string[] }
  ) => {
    const id = `${source.id}-${suffix}`
    added[id] = {
      role: "reader",
      value: {
        ...source,
        format: undefined,
        properties: undefined,
        content: undefined,
        parent_id: source.id,
        parent_table: "block",
        ...fields,
        id,
      } as unknown as Block,
    }
    return id
  }

  Object.values(recordMap.block).forEach((entry) => {
    const block = getBlockValue(entry) as Block | undefined
    if (block?.type !== "callout") return
    if (block.format?.block_color !== NOTE_COLOR) return

    let title: Decoration[] | undefined = block.properties?.title
    let content = block.content ?? []
    if (!title?.length && !content.length) return

    if (title?.length) {
      // 콜아웃 자체에 글이 있는 형태
      if (!isBoldLine(title) || !content.length) {
        const text = addBlock(block, "note-text", {
          type: "text",
          properties: { title },
        })
        content = [text, ...content]
        title = undefined
      }
    } else {
      // 콜아웃 안에 블록만 있는 형태
      const first = getBlockValue(recordMap.block[content[0]]) as
        | Block
        | undefined
      const firstTitle = first?.properties?.title
      if (
        first?.type === "text" &&
        !first.content?.length &&
        content.length > 1 &&
        isBoldLine(firstTitle)
      ) {
        title = firstTitle
        content = content.slice(1)
      }
    }

    const toggle = addBlock(block, "note-toggle", {
      type: "toggle",
      properties: title ? { title } : undefined,
      content,
    })
    added[block.id] = {
      role: "reader",
      value: {
        ...block,
        properties: undefined,
        content: [toggle],
      } as unknown as Block,
    }
  })

  return {
    ...recordMap,
    block: { ...recordMap.block, ...added } as ExtendedRecordMap["block"],
  }
}
