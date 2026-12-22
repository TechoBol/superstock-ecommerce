import styled from "styled-components";
import { Skeleton } from "@/components/ui/Feedback";

/** Rejilla de tarjetas: 4 columnas en escritorio, se adapta sola. */
export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(${({ $min = "15rem" }) => $min}, 100%), 1fr));
  gap: 2.5rem 1.5rem;
  ${({ theme }) => theme.media.mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.75rem 0.875rem;
  }
`;

/** Mientras carga: tarjetas grises con el mismo tamaño. */
export function ProductGridSkeleton({ count = 6, min }) {
  return (
    <ProductGrid $min={min} aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton $ratio="1 / 1" $radius="1.375rem" $h="auto" />
          <Skeleton $h="0.75rem" style={{ width: "40%", marginTop: "1rem" }} />
          <Skeleton $h="1.1rem" style={{ width: "85%", marginTop: "0.5rem" }} />
          <Skeleton $h="2.5rem" style={{ marginTop: "0.875rem" }} $radius="999px" />
        </div>
      ))}
    </ProductGrid>
  );
}
