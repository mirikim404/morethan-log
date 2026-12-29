import { Block, ExtendedRecordMap } from "notion-types"
import { getBlockValue } from "notion-utils"
import { TPost } from "src/types"

// 노션 블록 링크는 주소 끝에 "#블록ID(32자리)"가 붙는다.
// 그 블록이 이 글 안에 있을 때만 ID를 돌려준다.
export const getBlockIdInPost = (
  url: string | undefined,
  recordMap: ExtendedRecordMap
) => {
  const hash = url?.match(/#([0-9a-f]{32})$/i)?.[1].toLowerCase()
  if (!hash) return
  const id = hash.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-")
  return recordMap.block[id] ? id : undefined
}

export const toBlockHash = (blockId: string) => `#${blockId.replace(/-/g, "")}`

// 블로그에 공개된 다른 글을 가리키는 노션 주소면 블로그 주소로 바꾼다.
// 블록 링크면 "#블록ID"도 그대로 붙인다. 공개된 글이 아니면 undefined를 돌려준다.
export const getPostPath = (
  url: string | undefined,
  posts: Pick<TPost, "id" | "slug">[]
) => {
  let parsed: URL
  try {
    parsed = new URL(url ?? "", "https://www.notion.so")
  } catch {
    return
  }
  if (!/(^|\.)notion\.(so|com|site)$/.test(parsed.hostname)) return
  const pageId = parsed.pathname
    .replace(/-/g, "")
    .match(/([0-9a-f]{32})\/?$/i)?.[1]
    .toLowerCase()
  const post = posts.find(({ id }) => id.replace(/-/g, "") === pageId)
  if (!post) return
  const blockHash = parsed.hash.match(/^#[0-9a-f]{32}$/i)?.[0] ?? ""
  return `/${post.slug}${blockHash.toLowerCase()}`
}

// 화면에 따로 그려지지 않는 블록(콜아웃 제목으로 옮긴 첫 줄 등)이면 가장 가까운 부모를 찾는다
const findBlockElement = (
  root: ParentNode,
  blockId: string,
  recordMap: ExtendedRecordMap
) => {
  let id: string | undefined = blockId
  while (id) {
    const block: Block | undefined = getBlockValue(recordMap.block[id])
    if (!block || block.type === "page") return null
    const element = root.querySelector<HTMLElement>(
      `.notion-block-${id.replace(/-/g, "")}`
    )
    if (element) return element
    id = block.parent_id
  }
  return null
}

// 블록이 접힌 토글이나 참고 콜아웃이면(또는 그 안에 있으면) 펼친 뒤 그 자리로 스크롤한다
export const scrollToBlock = (
  root: ParentNode,
  blockId: string,
  recordMap: ExtendedRecordMap,
  behavior: ScrollBehavior
) => {
  const element = findBlockElement(root, blockId, recordMap)
  if (!element) return false

  const ownToggle = element.querySelector<HTMLDetailsElement>(
    ":scope > .notion-callout-text > details.notion-toggle"
  )
  let toggle = ownToggle ?? element.closest("details")
  while (toggle) {
    toggle.open = true
    toggle = toggle.parentElement?.closest("details") ?? null
  }

  element.scrollIntoView({ behavior, block: "start" })
  return true
}
