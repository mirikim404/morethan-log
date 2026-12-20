import styled from "@emotion/styled"
import Link from "next/link"

const Footer = () => {
  return (
    <StyledWrapper aria-label="게시글 이동">
      <Link href="/">← 목록으로</Link>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑ 맨 위로
      </button>
    </StyledWrapper>
  )
}

export default Footer

const StyledWrapper = styled.nav`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-block-start: 2rem;
  padding-block-start: 1rem;
  border-block-start: 1px solid ${({ theme }) => theme.colors.gray6};

  a,
  button {
    display: inline-flex;
    align-items: center;
    min-height: 2.5rem;
    padding-inline: 0.8rem;
    border: 1px solid ${({ theme }) => theme.colors.gray6};
    border-radius: 0.5rem;
    background: ${({ theme }) => theme.colors.gray2};
    color: ${({ theme }) => theme.colors.gray12};
    font-size: 0.875rem;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: ${({ theme }) => theme.colors.gray4};
    }

    &:focus-visible {
      outline: 2px solid ${({ theme }) => theme.colors.blue9};
      outline-offset: 2px;
    }
  }
`
