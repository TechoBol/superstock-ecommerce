import styled from "styled-components";
import { formatBs } from "@/utils/format";

/** "Bs. 383  Bs. 450" (precio anterior tachado). size: md (20) | lg (40) */
export function Price({ price, oldPrice, size = "md" }) {
  return (
    <Wrap $size={size}>
      <Now>{formatBs(price)}</Now>
      {oldPrice > price && (
        <Old>
          <span className="sr-only">Antes </span>
          {formatBs(oldPrice)}
        </Old>
      )}
    </Wrap>
  );
}

const Wrap = styled.span`
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  font-size: ${({ $size }) => ($size === "lg" ? "2.5rem" : "1.25rem")};
  ${({ theme }) => theme.media.mobile} { font-size: ${({ $size }) => ($size === "lg" ? "2rem" : "1.125rem")}; }
`;
const Now = styled.span`
  white-space: nowrap;
  font-weight: 700;
  letter-spacing: -0.02em;
`;
const Old = styled.s`
  white-space: nowrap;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textMuted};
`;
