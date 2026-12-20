import styled from "@emotion/styled"
import Link from "next/link"

const Footer = () => {
  return (
    <StyledWrapper aria-label="게시글 이동">
      <Link href="/">← Back</Link>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑ Top
      </button>
    </StyledWrapper>
  )
}

export default Footer

const StyledWrapper = styled.nav`
  display: flex;
  justify-content: space-between;
  margin-block-start: 0.5rem;
  color: ${({ theme }) => theme.colors.gray10};
  font-weight: 500;

  a,
  button {
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      color: ${({ theme }) => theme.colors.gray12};
    }
  }
`
