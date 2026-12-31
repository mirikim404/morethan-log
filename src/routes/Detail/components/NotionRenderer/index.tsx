import dynamic from "next/dynamic"
import Link from "next/link"
import { Block, ExtendedRecordMap } from "notion-types"
import { defaultMapImageUrl } from "notion-utils"
import usePostsQuery from "src/hooks/usePostsQuery"
import useScheme from "src/hooks/useScheme"
import {
  getBlockIdInPost,
  getPostPath,
  scrollToBlock,
  toBlockHash,
} from "src/libs/utils/notion/blockAnchor"
import { collapseNoteCallouts } from "src/libs/utils/notion/collapseNoteCallouts"
import { TPost } from "src/types"
import { getBoldListNumberCss } from "src/libs/utils/notion/getBoldListNumberCss"

// core styles shared by all of react-notion-x (required)
import "react-notion-x/src/styles.css"

// used for code syntax highlighting (optional)
import "prismjs/themes/prism-tomorrow.css"

// used for rendering equations (optional)

import "katex/dist/katex.min.css"
import { ComponentProps, FC, useEffect, useMemo, useRef, useState } from "react"
import { FiCheck, FiCopy } from "react-icons/fi"
import styled from "@emotion/styled"
import InteractiveCheckbox from "./InteractiveCheckbox"
import NotionImage, { CONTENT_IMAGE_WIDTH } from "./NotionImage"

const _NotionRenderer = dynamic(
  () => import("react-notion-x").then((m) => m.NotionRenderer),
  { ssr: false }
)

const Code = dynamic(() =>
  import("react-notion-x/build/third-party/code").then(async (m) => {
    // 대부분의 언어는 RootLayout에서 등록한다. 거기 없는 언어만 여기서 추가로 등록한다
    await Promise.allSettled([
      import("prismjs/components/prism-hcl.js"),
      import("prismjs/components/prism-toml.js"),
      import("prismjs/components/prism-ini.js"),
      import("prismjs/components/prism-properties.js"),
      import("prismjs/components/prism-groovy.js"),
    ])
    return m.Code
  })
)


const languageLabels: Record<string, string> = {
  bash: "Bash",
  c: "C",
  "c++": "C++",
  cpp: "C++",
  "c#": "C#",
  csharp: "C#",
  css: "CSS",
  hcl: "HCL",
  html: "HTML",
  javascript: "JavaScript",
  js: "JavaScript",
  json: "JSON",
  jsx: "JSX",
  markdown: "Markdown",
  "plain text": "Plain text",
  plaintext: "Plain text",
  sql: "SQL",
  toml: "TOML",
  typescript: "TypeScript",
  ts: "TypeScript",
  tsx: "TSX",
  xml: "XML",
  yaml: "YAML",
}

const CodeWithToolbar: FC<ComponentProps<typeof Code>> = (props) => {
  const wrapper = useRef<HTMLDivElement>(null)
  const timeout = useRef<number>()
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle")
  const language =
    props.block.properties?.language?.[0]?.[0] ||
    props.defaultLanguage ||
    "typescript"
  const label =
    languageLabels[language.toLowerCase()] ||
    language.charAt(0).toUpperCase() + language.slice(1)

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  const copyCode = async () => {
    const code = wrapper.current?.querySelector("pre.notion-code code")
    if (!code) return
    const content = code.textContent ?? ""

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content)
      } else {
        const input = document.createElement("textarea")
        const previousFocus = document.activeElement as HTMLElement | null
        input.value = content
        input.style.position = "fixed"
        input.style.opacity = "0"
        document.body.appendChild(input)
        try {
          input.select()
          if (!document.execCommand("copy")) throw new Error("Copy failed")
        } finally {
          input.remove()
          previousFocus?.focus()
        }
      }
      setCopyStatus("copied")
    } catch {
      setCopyStatus("error")
    }

    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setCopyStatus("idle"), 1800)
  }

  return (
    <div className="blog-code-block" ref={wrapper}>
      <Code {...props} />
      <div className="blog-code-toolbar">
        <span className="blog-code-language">{label}</span>
        <button
          type="button"
          onClick={copyCode}
          aria-label={copyStatus === "copied" ? "코드 복사 완료" : "코드 복사"}
          title={copyStatus === "copied" ? "복사 완료" : "코드 복사"}
        >
          {copyStatus === "copied" ? (
            <FiCheck aria-hidden="true" />
          ) : (
            <FiCopy aria-hidden="true" />
          )}
        </button>
        <span className="blog-code-status" role="status">
          {copyStatus === "copied"
            ? "복사 완료"
            : copyStatus === "error"
            ? "복사 실패"
            : ""}
        </span>
      </div>
    </div>
  )
}

const Collection = dynamic(() =>
  import("react-notion-x/build/third-party/collection").then(
    (m) => m.Collection
  )
)
const Equation = dynamic(() =>
  import("react-notion-x/build/third-party/equation").then((m) => m.Equation)
)
const Pdf = dynamic(
  () => import("react-notion-x/build/third-party/pdf").then((m) => m.Pdf),
  {
    ssr: false,
  }
)
const Modal = dynamic(
  () => import("react-notion-x/build/third-party/modal").then((m) => m.Modal),
  {
    ssr: false,
  }
)

const mapPageUrl = (id: string) => {
  return "https://www.notion.so/" + id.replace(/-/g, "")
}

// notion-utils는 app.notion.com 주소를 만들지만, 이미지 최적화는 www.notion.so만 처리한다
const mapImageUrl = (url: string | undefined, block: Block) =>
  defaultMapImageUrl(url, block)?.replace(
    /^https:\/\/app\.notion\.com\/image/,
    "https://www.notion.so/image"
  )

// 같은 글의 블록을 가리키는 링크는 노션을 새 탭으로 여는 대신 그 자리로 이동하고,
// 블로그의 다른 글을 가리키는 링크는 그 글로 이동한다
const createNotionLink = (recordMap: ExtendedRecordMap, posts: TPost[]) => {
  const NotionLink: FC<ComponentProps<"a">> = ({ children, ...props }) => {
    const blockId = getBlockIdInPost(props.href, recordMap)
    if (!blockId) {
      const postPath = getPostPath(props.href, posts)
      if (postPath) {
        return (
          <Link className={props.className} href={postPath}>
            {children}
          </Link>
        )
      }
      return (
        <a target="_blank" rel="noopener noreferrer" {...props}>
          {children}
        </a>
      )
    }

    return (
      <a
        {...props}
        href={toBlockHash(blockId)}
        onClick={(event) => {
          // 새 탭으로 열기(Ctrl/⌘ 클릭 등)는 브라우저에 맡긴다
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return
          // Next의 스크롤 복원은 같은 글 안의 이동(#)을 다루지 않는다.
          // 뒤로 가면 읽던 자리로 돌아오도록 이 이동은 브라우저에 맡긴다
          window.history.scrollRestoration = "auto"
          const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches
          scrollToBlock(
            document,
            blockId,
            recordMap,
            reduceMotion ? "auto" : "smooth"
          )
        }}
      >
        {children}
      </a>
    )
  }
  return NotionLink
}

type Props = {
  recordMap: ExtendedRecordMap
}

const NotionRenderer: FC<Props> = ({ recordMap }) => {
  const [scheme] = useScheme()
  const posts = usePostsQuery()
  const collapsibleRecordMap = useMemo(
    () => collapseNoteCallouts(recordMap),
    [recordMap]
  )
  const boldListNumberCss = useMemo(
    () => getBoldListNumberCss(recordMap),
    [recordMap]
  )
  const NotionLink = useMemo(
    () => createNotionLink(recordMap, posts),
    [recordMap, posts]
  )
  const wrapper = useRef<HTMLDivElement>(null)

  // 블록 주소(#블록ID)로 바로 들어오면 본문이 그려지는 대로 그 자리로 이동한다
  useEffect(() => {
    const root = wrapper.current
    const blockId = getBlockIdInPost(window.location.hash, recordMap)
    if (!root || !blockId) return
    if (scrollToBlock(root, blockId, recordMap, "auto")) return

    const observer = new MutationObserver(() => {
      if (scrollToBlock(root, blockId, recordMap, "auto")) observer.disconnect()
    })
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [recordMap])

  return (
    <StyledWrapper ref={wrapper}>
      {boldListNumberCss && (
        <style dangerouslySetInnerHTML={{ __html: boldListNumberCss }} />
      )}
      <_NotionRenderer
        darkMode={scheme === "dark"}
        recordMap={collapsibleRecordMap}
        components={{
          Code: CodeWithToolbar,
          Checkbox: InteractiveCheckbox,
          Collection,
          Equation,
          Modal,
          Pdf,
          Image: NotionImage,
          nextLink: Link,
          Link: NotionLink,
        }}
        mapPageUrl={mapPageUrl}
        mapImageUrl={mapImageUrl}
        forceCustomImages
      />
    </StyledWrapper>
  )
}

export default NotionRenderer

const StyledWrapper = styled.div`
  /* // TODO: why render? */
  .notion-collection-page-properties {
    display: none !important;
  }
  .notion-page {
    padding: 0;
  }
  .notion-list {
    width: 100%;
  }
  /* 블록 링크로 이동했을 때 상단 고정 헤더(3rem)에 가려지지 않게 한다 */
  [class*="notion-block-"] {
    scroll-margin-top: 4.5rem;
  }

  /* 불렛 간격: 기본 6px 위아래 여백을 노션처럼 좁게 */
  .notion .notion-list li {
    padding: 3px 0;
  }

  /* 번호 목록: 1. 2. 대신 ① ②로 표시한다. 안쪽 단계(a. i.)는 그대로 둔다.
     react-notion-x가 단계별 모양을 인라인 스타일로 넣어서 !important가 필요하다 (circled-number는 Global에서 정의) */
  .notion .notion-list-numbered[style*="decimal"] {
    list-style-type: circled-number !important;
    padding-inline-start: 1.75em;
  }

  /* 목록 항목 아래의 글은 항목 첫 글자와 같은 위치에서 시작한다.
     react-notion-x가 하위 블록을 목록으로 한 번 더 감싸서 생기는 여백을 없애고, 하위 목록에만 다시 준다 */
  .notion .notion-list-numbered > .notion-list-numbered,
  .notion .notion-list-disc > .notion-list-disc {
    padding-inline-start: 0;
  }
  .notion .notion-list-numbered > .notion-list-numbered > li,
  .notion .notion-list-numbered > .notion-list-numbered > .notion-list-numbered,
  .notion .notion-list-disc > .notion-list-disc > li,
  .notion .notion-list-disc > .notion-list-disc > .notion-list-disc {
    width: auto;
    margin-inline-start: 1.7em;
  }
  .notion .notion-list > .notion-list > .notion-text {
    padding-inline: 0;
  }

  /* 글꼴 순서는 노션과 같게 둔다(줄바꿈 위치가 같아진다).
     이모지: Windows 기본 이모지 대신 Noto Color Emoji를 먼저 쓴다 (_document.tsx에서 로드) */
  .notion {
    --notion-font: ui-sans-serif, -apple-system, BlinkMacSystemFont,
      "Segoe UI Variable Display", "Segoe UI", Helvetica, Arial,
      "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", sans-serif;
  }
  .notion .notion-page-icon {
    font-family: "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji",
      sans-serif;
  }

  /* 인용구: 기본 1.2em은 너무 커서 본문과 같은 크기로 */
  .notion .notion-quote {
    font-size: 1em;
    padding: 0.2em 0.9em;
  }

  /* 코드 패널에는 일반 본문과 별도의 Prism 색상과 여백을 사용한다. */
  .notion .blog-code-block {
    position: relative;
    width: 100%;
    min-width: 0;
    margin-block: 1rem 1.15rem;
  }
  .notion pre.notion-code,
  .notion pre.notion-code[class*="language-"] {
    background: #011627;
    color: #d6deeb;
    border: 0;
    border-radius: 10px;
    padding: 1.25rem;
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    text-shadow: none;
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #606060 transparent;
  }
  .notion pre.notion-code,
  .notion pre.notion-code * {
    text-decoration: none;
  }
  .notion pre.notion-code code,
  .notion pre.notion-code code[class*="language-"] {
    font-family: "JetBrains Mono", D2Coding, Consolas, "Liberation Mono", Menlo,
      monospace;
    font-size: inherit;
    line-height: inherit;
    color: inherit;
    background: none;
    text-shadow: none;
    white-space: pre;
  }
  .notion pre.notion-code .token.comment,
  .notion pre.notion-code .token.prolog,
  .notion pre.notion-code .token.doctype,
  .notion pre.notion-code .token.cdata {
    color: #83a96e;
    font-style: normal;
  }
  .notion pre.notion-code .token.keyword,
  .notion pre.notion-code .token.boolean {
    color: #569cd6;
  }
  .notion pre.notion-code .token.atrule,
  .notion pre.notion-code .token.important {
    color: #c586c0;
  }
  .notion pre.notion-code .token.string,
  .notion pre.notion-code .token.char,
  .notion pre.notion-code .token.attr-value,
  .notion pre.notion-code .token.regex {
    color: #ce9178;
  }
  .notion pre.notion-code .token.number,
  .notion pre.notion-code .token.constant {
    color: #b5cea8;
  }
  .notion pre.notion-code .token.function {
    color: #dcdcaa;
  }
  .notion pre.notion-code .token.class-name,
  .notion pre.notion-code .token.builtin,
  .notion pre.notion-code .token.namespace {
    color: #4ec9b0;
  }
  .notion pre.notion-code .token.property,
  .notion pre.notion-code .token.key,
  .notion pre.notion-code .token.attr-name,
  .notion pre.notion-code .token.variable,
  .notion pre.notion-code .token.parameter {
    color: #9cdcfe;
  }
  .notion pre.notion-code .token.tag,
  .notion pre.notion-code .token.selector {
    color: #569cd6;
  }
  .notion pre.notion-code .token.inserted {
    color: #b5cea8;
  }
  .notion pre.notion-code .token.deleted {
    color: #f48771;
  }
  .notion pre.notion-code .token.punctuation,
  .notion pre.notion-code .token.operator {
    color: #d4d4d4;
  }

  /* 툴바는 가로 스크롤 영역과 분리해 긴 코드에서도 항상 우측 상단에 둔다. */
  .notion .blog-code-block .notion-code-copy {
    display: none;
  }
  .notion .blog-code-toolbar {
    position: absolute;
    top: 9px;
    right: 10px;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border: 1px solid #29465b;
    border-radius: 8px;
    background: #0b273b;
    color: #d6deeb;
    box-shadow: 0 2px 6px rgba(1, 22, 39, 0.35);
    font-size: 12px;
    line-height: 1;
    opacity: 0;
    pointer-events: none;
    transition: opacity 150ms ease;
  }
  .notion .blog-code-block:hover .blog-code-toolbar,
  .notion .blog-code-block:focus-within .blog-code-toolbar {
    opacity: 1;
    pointer-events: auto;
  }
  .notion .blog-code-language {
    padding-inline: 0.5rem;
    color: #b4c7d9;
    font-weight: 600;
    white-space: nowrap;
  }
  .notion .blog-code-toolbar button {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 5px;
    color: inherit;
    cursor: pointer;
  }
  .notion .blog-code-toolbar button:hover,
  .notion .blog-code-toolbar button:focus-visible {
    background: #1d3c54;
    color: #fff;
  }
  .notion .blog-code-toolbar button:focus-visible {
    outline: 2px solid #9cdcfe;
    outline-offset: 2px;
  }
  .notion .blog-code-toolbar button svg {
    width: 15px;
    height: 15px;
  }
  .notion .blog-code-status {
    position: absolute;
    top: 50%;
    right: calc(100% + 6px);
    transform: translateY(-50%);
    padding: 6px 8px;
    border-radius: 4px;
    background: #0b273b;
    color: #d6deeb;
    white-space: nowrap;
  }
  .notion .blog-code-status:empty {
    padding: 0;
  }
  @media (hover: none), (pointer: coarse), (max-width: 600px) {
    .notion .blog-code-toolbar {
      position: relative;
      inset: auto;
      width: fit-content;
      margin-block-start: 0.3rem;
      margin-inline-start: auto;
      opacity: 1;
      pointer-events: auto;
    }
  }
  @media (max-width: 600px) {
    .notion pre.notion-code[class*="language-"] {
      padding-left: 1rem;
      padding-right: 1rem;
    }
  }
  .notion pre.notion-code::-webkit-scrollbar {
    height: 7px;
  }
  .notion pre.notion-code::-webkit-scrollbar-track {
    background: transparent;
  }
  .notion pre.notion-code::-webkit-scrollbar-thumb {
    background: #606060;
    border-radius: 999px;
  }

  .notion details.notion-toggle[open] > summary + div {
    padding-block-start: 0.75rem;
  }

  .notion .notion-to-do-item {
    align-items: flex-start;
  }
  .notion .notion-to-do-item > .notion-interactive-checkbox {
    flex-shrink: 0;
    margin-block-start: calc((1.8em - 16px) / 2);
    cursor: pointer;
  }
  .notion .notion-to-do-body {
    min-width: 0;
  }
  .notion .notion-to-do-body.notion-to-do-checked {
    text-decoration: none;
    opacity: 1;
  }
  .notion .notion-to-do-item:has(.notion-property-checkbox-checked) .notion-to-do-body {
    text-decoration: line-through;
    opacity: 0.55;
  }

  /* 줄 간격: 인라인 코드 배경이 윗줄·아랫줄과 붙어 보이지 않게 넉넉히 */
  .notion .notion-text,
  .notion .notion-list li,
  .notion .notion-quote,
  .notion .notion-callout-text,
  .notion .notion-to-do-body {
    line-height: 1.8;
  }

  /* JetBrains Mono 합자(ligature) 끄기: ==, ->, != 가 한 글자처럼 붙어 보이지 않게 */
  .notion .notion-inline-code,
  .notion pre.notion-code,
  .notion pre.notion-code code {
    font-variant-ligatures: none;
    font-feature-settings: "liga" 0, "calt" 0;
  }

  /* 인라인 코드는 본문보다 진한 회색 글자와 옅은 회색 배경을 사용한다.
     JetBrains Mono는 노션의 코드 글꼴보다 넓어서, 줄바꿈이 노션과 같아지도록 0.8em으로 쓴다 */
  .notion .notion-inline-code {
    font-family: "JetBrains Mono", D2Coding, Consolas, "Liberation Mono", Menlo,
      monospace;
    font-size: 0.8em;
    padding: 0.1em 0.4em;
    border-radius: 3px;
    color: #3f3e3b;
    background: rgba(127, 127, 127, 0.12);
    text-decoration: none;
  }
  .notion.dark-mode .notion-inline-code {
    color: #9a9a9a;
  }

  /* 콜아웃 유형에 따라 배경색과 라벨을 지정한다. */
  .notion .notion-callout {
    border: 1px solid rgba(55, 53, 47, 0.12);
    border-left-width: 3px;
    border-radius: 8px;
    padding: 14px 16px 14px 12px;
  }
  .notion .notion-callout.notion-gray_background_co {
    background: rgba(55, 53, 47, 0.04);
  }
  .notion .notion-callout.notion-red_background_co {
    background: rgba(224, 108, 117, 0.08);
    border-color: rgba(224, 108, 117, 0.25);
    border-left-color: #e06c75;
  }
  .notion .notion-callout.notion-yellow_background_co {
    background: rgba(202, 138, 4, 0.08);
    border-color: rgba(202, 138, 4, 0.28);
    border-left-color: #ca8a04;
  }
  .notion.dark-mode .notion-callout {
    border-color: rgba(255, 255, 255, 0.1);
  }
  .notion.dark-mode .notion-callout.notion-gray_background_co {
    background: rgba(255, 255, 255, 0.04);
  }
  .notion.dark-mode .notion-callout.notion-red_background_co {
    background: rgba(255, 123, 114, 0.07);
    border-color: rgba(255, 123, 114, 0.22);
    border-left-color: #ff7b72;
  }
  .notion.dark-mode .notion-callout.notion-yellow_background_co {
    background: rgba(250, 204, 21, 0.06);
    border-color: rgba(250, 204, 21, 0.2);
    border-left-color: #facc15;
  }
  /* 콜아웃 이모지는 블로그에서 숨기고, 색에 맞는 라벨을 붙인다 (빨강=핵심, 노랑=참고) */
  .notion .notion-callout > .notion-page-icon-inline,
  .notion .notion-callout > .notion-page-icon {
    display: none;
  }
  .notion .notion-callout {
    padding-left: 16px;
  }
  .notion .notion-callout .notion-callout-text {
    margin-left: 0;
  }
  .notion .notion-callout.notion-red_background_co .notion-callout-text::before,
  .notion .notion-callout.notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::before {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .notion .notion-callout.notion-red_background_co .notion-callout-text::before {
    content: "핵심";
    color: #e06c75;
  }
  .notion .notion-callout.notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::before {
    content: "참고";
    color: #ca8a04;
  }
  .notion.dark-mode .notion-callout.notion-red_background_co .notion-callout-text::before {
    color: #ff7b72;
  }
  .notion.dark-mode .notion-callout.notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::before {
    color: #facc15;
  }

  /* 참고 콜아웃은 접힌 채로 보이고, 라벨이나 제목을 누르면 내용이 펼쳐진다 (collapseNoteCallouts) */
  .notion .notion-callout.notion-yellow_background_co {
    padding: 0;
  }
  .notion .notion-callout.notion-yellow_background_co .notion-callout-text {
    min-width: 0;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle {
    padding: 0;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary {
    position: relative;
    padding: 14px 44px 14px 16px;
    border-radius: 8px;
    list-style: none;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::-webkit-details-marker {
    display: none;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary:empty::before {
    margin-bottom: 0;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary:focus-visible {
    outline: 2px solid #ca8a04;
    outline-offset: -2px;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 20px;
    width: 8px;
    height: 8px;
    border-right: 2px solid #ca8a04;
    border-bottom: 2px solid #ca8a04;
    transform: translateY(-70%) rotate(45deg);
    transition: transform 150ms ease;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle[open] > summary::after {
    transform: translateY(-20%) rotate(225deg);
  }
  .notion.dark-mode .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary::after {
    border-color: #facc15;
  }
  .notion .notion-yellow_background_co .notion-callout-text > .notion-toggle > summary + div {
    margin-left: 0;
    padding: 0 16px 14px;
  }

  /* 본문 사진: 본문 폭을 꽉 채우지 않고 조금 작게 가운데에 둔다. 누르면 원본으로 커진다 */
  .notion .notion-asset-wrapper-image {
    min-width: 0;
    width: 100%;
    max-width: ${CONTENT_IMAGE_WIDTH}px;
    margin-left: auto;
    margin-right: auto;
  }

  .notion .notion-yellow_background_co .notion-asset-wrapper-image {
    min-width: 0;
    max-width: 27rem !important;
    margin: 0.75rem auto 0;
  }

  .notion .notion-yellow_background_co .notion-asset-caption {
    margin-top: 0.25rem;
    padding: 0;
    text-align: center;
    line-height: 1.5;
  }

  /* 표와 콜아웃은 본문과 문단이 나뉜 만큼 띄운다 (코드블록과 같은 간격) */
  .notion .notion-simple-table,
  .notion .notion-callout {
    margin-block: 1rem 1.15rem;
  }
  .notion .notion-h + .notion-simple-table,
  .notion .notion-h + .notion-callout {
    margin-block-start: 4px;
  }
  /* 상자끼리 이어질 때는 간격이 두 번 더해지지 않게 한다 */
  .notion :is(.notion-simple-table, .notion-callout, .blog-code-block)
    + :is(.notion-simple-table, .notion-callout),
  .notion :is(.notion-simple-table, .notion-callout) + .blog-code-block {
    margin-block-start: 0;
  }

  /* 표: 노션처럼 연한 테두리와 헤더 배경 */
  .notion .notion-simple-table,
  .notion .notion-simple-table td {
    border-color: rgba(55, 53, 47, 0.16);
  }
  .notion .notion-simple-table {
    /* 노션 열 너비를 비율로 살리면서 본문 폭에 맞춰 늘린다 */
    width: 100%;
    font-size: 13px;
    line-height: 1.5;
  }
  .notion .notion-simple-table td {
    padding: 5px 8px;
  }
  .notion .notion-simple-table-header-row td,
  .notion .notion-simple-table-header-cell {
    font-weight: 600;
  }
  .notion .notion-simple-table-header-row td,
  .notion .notion-simple-table-header-cell {
    background: rgb(247, 246, 243);
  }
  .notion.dark-mode .notion-simple-table,
  .notion.dark-mode .notion-simple-table td {
    border-color: rgba(255, 255, 255, 0.13);
  }
  .notion.dark-mode .notion-simple-table-header-row td,
  .notion.dark-mode .notion-simple-table-header-cell {
    background: rgba(255, 255, 255, 0.04);
  }
`
