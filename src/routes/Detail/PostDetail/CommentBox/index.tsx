import { TPost } from "src/types"
import { CONFIG } from "site.config"
import dynamic from "next/dynamic"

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

type Props = {
  data: TPost
}

const CommentBox: React.FC<Props> = ({ data }) => {
  const utterancesReady = CONFIG.utterances.enable && CONFIG.utterances.config.repo
  if (!utterancesReady && !CONFIG.cusdis.enable) return null

  return (
    <section aria-label="댓글">
      <h2>댓글</h2>
      {utterancesReady && <UtterancesComponent issueTerm={data.id} />}
      {CONFIG.cusdis.enable && (
        <CusdisComponent id={data.id} slug={data.slug} title={data.title} />
      )}
    </section>
  )
}

export default CommentBox
