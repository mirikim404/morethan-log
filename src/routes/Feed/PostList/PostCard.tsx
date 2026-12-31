import Link from "next/link"
import { CONFIG } from "site.config"
import { formatDate } from "src/libs/utils"
import Tag from "../../../components/Tag"
import { TPost } from "../../../types"
import Image from "next/image"
import Category from "../../../components/Category"
import styled from "@emotion/styled"

type Props = {
  data: TPost
}

const PostCard: React.FC<Props> = ({ data }) => {
  const category = (data.category && data.category?.[0]) || undefined

  return (
    <StyledWrapper href={`/${data.slug}`}>
      <article>
        {data.thumbnail && (
          <div className="thumbnail">
            {/* 정사각형을 채우며 양옆이 잘리므로, 보이는 폭보다 큰 사진을 받는다 */}
            <Image
              src={data.thumbnail}
              sizes="(max-width: 767px) 192px, 320px"
              quality={90}
              fill
              alt={data.title}
              css={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div className="content">
          {category && (
            <div className="category">
              <Category>{category}</Category>
            </div>
          )}
          <h2>{data.title}</h2>
          <div className="date">
            {formatDate(
              data?.date?.start_date || data.createdTime,
              CONFIG.lang
            )}
          </div>
          {data.summary && <p className="summary">{data.summary}</p>}
          {data.tags && data.tags.length > 0 && (
            <div className="tags">
              {data.tags.map((tag: string, idx: number) => (
                <Tag key={idx}>{tag}</Tag>
              ))}
            </div>
          )}
        </div>
      </article>
    </StyledWrapper>
  )
}

export default PostCard

const StyledWrapper = styled(Link)`
  article {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    margin-bottom: 1rem;
    padding: 1rem;
    border-radius: 1rem;
    background-color: ${({ theme }) =>
      theme.scheme === "light" ? "white" : theme.colors.gray4};
    transition-property: box-shadow;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;

    @media (min-width: 768px) {
      gap: 1.25rem;
      margin-bottom: 1.25rem;
    }

    :hover {
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
        0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }

    > .thumbnail {
      position: relative;
      flex-shrink: 0;
      overflow: hidden;
      width: 96px;
      height: 96px;
      border-radius: 0.75rem;
      background-color: ${({ theme }) => theme.colors.gray2};

      @media (min-width: 768px) {
        width: 160px;
        height: 160px;
      }
    }

    > .content {
      flex: 1;
      min-width: 0;

      > .category {
        display: flex;
        margin-bottom: 0.5rem;
      }
      > h2 {
        margin-bottom: 0.25rem;
        font-size: 1rem;
        line-height: 1.5rem;
        font-weight: 500;
        cursor: pointer;

        @media (min-width: 768px) {
          font-size: 1.25rem;
          line-height: 1.75rem;
        }
      }
      > .date {
        font-size: 0.875rem;
        line-height: 1.25rem;
        color: ${({ theme }) => theme.colors.gray10};
      }
      > .summary {
        display: none;
        margin: 0.5rem 0 0;
        line-height: 1.625rem;
        color: ${({ theme }) => theme.colors.gray11};

        @media (min-width: 768px) {
          display: -webkit-box;
          overflow: hidden;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
        }
      }
      > .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 0.75rem;
      }
    }
  }
`
