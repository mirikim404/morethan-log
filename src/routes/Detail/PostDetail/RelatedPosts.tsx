import { CONFIG } from "site.config"
import Image from "next/image"
import Link from "next/link"
import React from "react"
import styled from "@emotion/styled"
import usePostsQuery from "src/hooks/usePostsQuery"
import { formatDate } from "src/libs/utils"
import { TPost } from "src/types"

const MAX_POSTS = 3

type Props = {
  data: TPost
}

const RelatedPosts: React.FC<Props> = ({ data }) => {
  const posts = usePostsQuery()
  const category = data.category?.[0]
  if (!category) return null

  const related = posts.filter(
    (post) => post.id !== data.id && post.category?.includes(category)
  )
  if (!related.length) return null

  return (
    <StyledWrapper aria-labelledby="related-posts-title">
      <header>
        <h2 id="related-posts-title">{category} 카테고리의 다른 글</h2>
        {related.length > MAX_POSTS && (
          <Link href={{ pathname: "/", query: { category } }}>전체 보기</Link>
        )}
      </header>
      <ul>
        {related.slice(0, MAX_POSTS).map((post) => (
          <li key={post.id}>
            <Link href={`/${post.slug}`}>
              <div className="thumbnail">
                {post.thumbnail && (
                  <Image
                    src={post.thumbnail}
                    sizes="224px"
                    fill
                    alt=""
                    css={{ objectFit: "cover" }}
                  />
                )}
              </div>
              <h3>{post.title}</h3>
              <time>
                {formatDate(
                  post.date?.start_date || post.createdTime,
                  CONFIG.lang
                )}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </StyledWrapper>
  )
}

export default RelatedPosts

const StyledWrapper = styled.section`
  margin-block-start: 3rem;
  padding-block-start: 1.5rem;
  border-top: 1px solid ${({ theme }) => theme.colors.gray6};

  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem;
    margin-block-end: 0.75rem;

    a {
      flex-shrink: 0;
      font-size: 0.875rem;
      color: ${({ theme }) => theme.colors.gray10};

      &:hover,
      &:focus-visible {
        color: ${({ theme }) => theme.colors.gray12};
      }
    }
  }

  h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.5;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(${MAX_POSTS}, minmax(0, 1fr));
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;

    /* Keep a single row on phones by scrolling sideways. */
    @media (max-width: 640px) {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: 11rem;
      overflow-x: auto;
      padding-block-end: 0.5rem;
    }
  }

  li a {
    display: block;

    &:hover h3,
    &:focus-visible h3 {
      text-decoration: underline;
    }
  }

  .thumbnail {
    overflow: hidden;
    position: relative;
    border-radius: 0.5rem;
    aspect-ratio: 16 / 9;
    background-color: ${({ theme }) => theme.colors.gray5};
  }

  h3 {
    display: -webkit-box;
    overflow: hidden;
    margin: 0.5rem 0 0.25rem;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.4;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  time {
    font-size: 0.75rem;
    color: ${({ theme }) => theme.colors.gray10};
  }
`
