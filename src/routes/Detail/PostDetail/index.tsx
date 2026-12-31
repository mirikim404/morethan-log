import React from "react"
import PostHeader from "./PostHeader"
import Footer from "./PostFooter"
import RelatedPosts from "./RelatedPosts"
import CommentBox from "./CommentBox"
import Category from "src/components/Category"
import styled from "@emotion/styled"
import NotionRenderer from "../components/NotionRenderer"
import usePostQuery from "src/hooks/usePostQuery"

type Props = {}

const PostDetail: React.FC<Props> = () => {
  const data = usePostQuery()

  if (!data) return null

  const category = (data.category && data.category?.[0]) || undefined

  return (
    <StyledWrapper>
      <article>
        {category && (
          <div css={{ marginBottom: "0.5rem" }}>
            <Category readOnly={data.status?.[0] === "PublicOnDetail"}>
              {category}
            </Category>
          </div>
        )}
        {data.type[0] === "Post" && <PostHeader data={data} />}
        <div>
          <NotionRenderer recordMap={data.recordMap} />
        </div>
        {data.type[0] === "Post" && (
          <>
            <Footer />
            <RelatedPosts data={data} />
            <CommentBox data={data} />
          </>
        )}
      </article>
    </StyledWrapper>
  )
}

export default PostDetail

const StyledWrapper = styled.div`
  padding-left: 1.5rem;
  padding-right: 1.5rem;
  padding-top: 3rem;
  padding-bottom: 3rem;
  border-radius: 1.5rem;
  max-width: 56rem;
  background-color: ${({ theme }) =>
    theme.scheme === "light" ? "white" : theme.colors.gray4};
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  margin: 0 auto;
  > article {
    margin: 0 auto;
    /* 노션 본문의 글자 영역과 같은 폭. 바꾸면 줄바꿈 위치가 노션과 달라진다 */
    max-width: 708px;
    .notion .notion-list {
      margin-block: 0;
      padding-block: 0;
    }
    .notion .notion-list > li {
      padding-block: 1px;
    }
    .notion .notion-text + .notion-list,
    .notion .notion-list + .notion-text {
      margin-block-start: 0.4em;
    }
    .notion .notion-text + .notion-text {
      margin-block-start: 1.15em;
    }
    .notion .notion-hash-link {
      display: none;
    }
    .notion-page > .notion-h {
      margin-block: 1.45em 0.35em;
    }
    .notion-page > :is(.notion-h-indent-1, .notion-h-indent-2) {
      margin-block: 1.8em 0.5em;
      font-weight: 700;
    }
    .notion-page > .notion-h4 {
      margin-block: 1.45em 0.35em;
      font-size: 1.1em;
      font-weight: 700;
    }
    .notion-page > .notion-h + .notion-h {
      margin-block-start: 0.65em;
    }
  }
`
