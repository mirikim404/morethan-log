import Script from "next/script"
import { useEffect, useRef, useState } from "react"
import useScheme from "src/hooks/useScheme"
import { SchemeType } from "src/types"

type Props = {
  host: string
  url: string
  title: string
}

type CommentWidget = {
  destroy(): void
  changeTheme(theme: SchemeType): void
}

const siteId = "morethan-log"

// Notion's text, background, and blue tones. The widget reads colors as "r, g, b".
// Its iframe blocks web fonts, so only fonts installed on the reader's device apply.
const customProperties = {
  "--font-family":
    'Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Segoe UI", sans-serif',
  "--primary-color": "35, 131, 226",
  "--primary-brighter-color": "0, 119, 212",
  "--link-color": "35, 131, 226",
  "--link-hover-color": "0, 119, 212",
  "--primary-text-color": "55, 53, 47",
  "--secondary-text-color": "120, 119, 116",
  "--lighter-text-color": "120, 119, 116",
  "--primary-background-color": "255, 255, 255",
  "--secondary-background-color": "241, 241, 239",
  "--highlight-color": "247, 247, 245",
  "--line-color": "233, 233, 231",
  "--line-brighter-color": "211, 209, 203",
}

const customPropertiesDark = {
  "--primary-color": "35, 131, 226",
  "--primary-brighter-color": "72, 153, 233",
  "--link-color": "94, 167, 235",
  "--link-hover-color": "133, 189, 241",
  "--primary-text-color": "225, 225, 225",
  "--secondary-text-color": "155, 155, 155",
  "--lighter-text-color": "155, 155, 155",
  "--primary-background-color": "40, 40, 40",
  "--secondary-background-color": "52, 52, 52",
  "--highlight-color": "47, 47, 47",
  "--line-color": "62, 62, 62",
  "--line-brighter-color": "85, 85, 85",
}

type RemarkWindow = Window & {
  remark_config?: { host: string; site_id: string }
  REMARK42?: {
    createInstance(config: {
      node: HTMLElement
      host: string
      site_id: string
      url: string
      page_title: string
      locale: "ko"
      theme: SchemeType
      show_rss_subscription: boolean
      simple_view: boolean
      no_footer: boolean
      custom_properties: Record<string, string>
      custom_properties_dark: Record<string, string>
    }): CommentWidget
  }
}

const Remark42 = ({ host, url, title }: Props) => {
  const node = useRef<HTMLDivElement>(null)
  const widget = useRef<CommentWidget>()
  const [scheme] = useScheme()
  const schemeRef = useRef(scheme)
  schemeRef.current = scheme
  const [configured, setConfigured] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    // The embed module reads this before exposing the SPA API.
    const remarkWindow = window as RemarkWindow
    remarkWindow.remark_config = { host, site_id: siteId }
    setConfigured(true)
  }, [host])

  useEffect(() => {
    if (!ready || !node.current) return
    const api = (window as RemarkWindow).REMARK42
    if (!api) {
      setFailed(true)
      return
    }

    try {
      const instance = api.createInstance({
        node: node.current,
        host,
        site_id: siteId,
        url,
        page_title: title,
        locale: "ko",
        theme: schemeRef.current,
        show_rss_subscription: false,
        simple_view: true,
        no_footer: true,
        custom_properties: customProperties,
        custom_properties_dark: customPropertiesDark,
      })
      widget.current = instance
      setFailed(false)

      return () => {
        instance.destroy()
        widget.current = undefined
      }
    } catch {
      setFailed(true)
    }
  }, [ready, host, url, title])

  useEffect(() => {
    widget.current?.changeTheme(scheme)
  }, [ready, host, url, title, scheme])

  return (
    <>
      {configured && (
        <Script
          src={host + "/web/embed.mjs"}
          type="module"
          onReady={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      )}
      <div ref={node} />
      {failed && (
        <p role="status">댓글을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>
      )}
    </>
  )
}

export default Remark42
