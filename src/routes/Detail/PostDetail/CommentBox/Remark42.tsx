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
      show_rss_subscription: boolean
    }): CommentWidget
  }
}

const Remark42 = ({ host, url, title }: Props) => {
  const node = useRef<HTMLDivElement>(null)
  const widget = useRef<CommentWidget>()
  const [scheme] = useScheme()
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
        show_rss_subscription: false,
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
