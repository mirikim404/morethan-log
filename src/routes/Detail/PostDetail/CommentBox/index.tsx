import { TPost } from "src/types"
import { CONFIG } from "site.config"
import dynamic from "next/dynamic"
import styled from "@emotion/styled"

const UtterancesComponent = dynamic(
  () => {
    return import("./Utterances")
  },
  { ssr: false }
)
const CusdisComponent = dynamic(
  () => {
    return import("./Cusdis")
  },
  { ssr: false }
)

const Remark42 = dynamic(() => import("./Remark42"), { ssr: false })

type Props = {
  data: TPost
}

const CommentBox: React.FC<Props> = ({ data }) => {
  const utterancesReady = CONFIG.utterances.enable && CONFIG.utterances.config.repo
  const remarkHost = CONFIG.remark42.host.trim().replace(/\/+$/, "")
  if (!remarkHost && !utterancesReady && !CONFIG.cusdis.enable) return null

  return (
    <CommentSection aria-labelledby="post-comments-title">
      <h2 id="post-comments-title">댓글</h2>
      {remarkHost ? (
        <Remark42
          host={remarkHost}
          url={new URL(data.slug, CONFIG.link).href}
          title={data.title}
        />
      ) : (
        <>
          {utterancesReady && <UtterancesComponent issueTerm={data.id} />}
          {CONFIG.cusdis.enable && (
            <CusdisComponent id={data.id} slug={data.slug} title={data.title} />
          )}
        </>
      )}
    </CommentSection>
  )
}

export default CommentBox

const CommentSection = styled.section`
  margin-block-start: 3rem;
  padding-block-start: 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.colors.gray6};

  h2 {
    margin: 0 0 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.5;
  }
`
