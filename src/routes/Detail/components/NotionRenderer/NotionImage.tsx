import Image from "next/image"
import { FC, ReactEventHandler, useState } from "react"

// 본문 사진이 보이는 최대 폭(px)
export const CONTENT_IMAGE_WIDTH = 540

// next.config.js의 deviceSizes에 있는 값만 쓸 수 있다
const CONTENT_IMAGE_WIDTHS = [540, 675, 810, 1080, 1920]
// 기본값(75)은 그림 속 글자 주변이 뭉개져서 높인다
const CONTENT_IMAGE_QUALITY = 95

type Props = Omit<JSX.IntrinsicElements["img"], "src" | "width" | "height"> & {
  src: string
  width?: number
  height?: number | string
  fill?: boolean
  priority?: boolean
  unoptimized?: boolean
  onLoad?: ReactEventHandler<HTMLImageElement>
}

const isSvg = (src: string) => /\.svg(\?|$)/i.test(src)

const getOptimizedUrl = (src: string, width: number) =>
  `/_next/image?url=${encodeURIComponent(
    src
  )}&w=${width}&q=${CONTENT_IMAGE_QUALITY}`

// 큰 원본을 브라우저가 한 번에 줄이면 글자와 선이 흐려진다.
// 화면에 보이는 폭에 맞춰 미리 줄인 사진을 보여주고, 눌러서 키울 때만 원본을 쓴다
const ContentImage: FC<{
  src: string
  alt?: string
  style?: React.CSSProperties
  onLoad?: ReactEventHandler<HTMLImageElement>
}> = ({ src, alt, style, onLoad }) => {
  const [failed, setFailed] = useState(false)
  const optimizable =
    !failed && src.startsWith("https://www.notion.so/") && !isSvg(src)

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...(optimizable && {
        sizes: `(max-width: ${CONTENT_IMAGE_WIDTH}px) 100vw, ${CONTENT_IMAGE_WIDTH}px`,
        srcSet: CONTENT_IMAGE_WIDTHS.map(
          (width) => `${getOptimizedUrl(src, width)} ${width}w`
        ).join(", "),
        "data-zoom-src": src,
        onError: () => setFailed(true),
      })}
      src={src}
      alt={alt}
      style={style}
      loading="lazy"
      decoding="async"
      onLoad={onLoad}
    />
  )
}

// react-notion-x의 이미지 자리에 들어간다. 커버처럼 칸을 채우는 사진은 next/image로,
// 아이콘(className이 있다)은 그대로, 본문 사진은 ContentImage로 그린다
const NotionImage: FC<Props> = ({
  src,
  alt = "",
  className,
  style,
  sizes,
  fill,
  priority,
  onLoad,
}) => {
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        style={style}
        sizes={sizes}
        fill
        priority={priority}
        unoptimized={isSvg(src)}
        onLoad={onLoad}
      />
    )
  }
  if (className) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        loading="lazy"
        decoding="async"
        onLoad={onLoad}
      />
    )
  }
  return <ContentImage src={src} alt={alt} style={style} onLoad={onLoad} />
}

export default NotionImage
