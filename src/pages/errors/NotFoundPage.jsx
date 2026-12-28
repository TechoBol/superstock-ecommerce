import { useState } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { SectionTitle } from "@/components/ui/Typography";
import { Button, TextLink } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getHome } from "@/services/catalogService";
import { useCategories } from "@/hooks/useCategories";
import { ROUTES } from "@/constants/routes";

export default function NotFoundPage() {
  const categories = useCategories();
  useDocumentTitle("Página no encontrada");
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { data } = useAsync(getHome, []);

  return (
    <Main>
      <Hero>
        <Code>404</Code>
        <h1>Esta página no existe.</h1>
        <p>Puede que el enlace esté mal escrito o que el producto ya no esté en catálogo. Busca lo que necesitas o empieza por una categoría.</p>
        <SearchForm role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) navigate(ROUTES.search(q.trim())); }}>
          <Search size={18} aria-hidden="true" />
          <label htmlFor="nf-q" className="sr-only">Buscar productos</label>
          <input id="nf-q" type="search" placeholder="Busca un producto, marca o código…" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button type="submit">Buscar</Button>
        </SearchForm>
        <Links>
          <TextLink to={ROUTES.home}>Ir al inicio ›</TextLink>
          <TextLink to={ROUTES.contact}>¿Necesitas ayuda? ›</TextLink>
        </Links>
      </Hero>

      <Block>
        <SectionTitle>Explora por categoría.</SectionTitle>
        <Cats>
          {(categories ?? []).slice(0, 8).map((c) => <Cat key={c.slug} to={ROUTES.category(c.slug)}><b>{c.longName ?? c.name}</b><span>Ver productos ›</span></Cat>)}
          <Cat to={ROUTES.offers}><b>Ofertas</b><span>Hasta 25% menos</span></Cat>
        </Cats>
      </Block>

      {data && (
        <Block>
          <SectionTitle>Lo más vendido.</SectionTitle>
          <ProductGrid>{data.bestSellers.map((p) => <ProductCard key={p.slug} product={p} />)}</ProductGrid>
        </Block>
      )}
    </Main>
  );
}

const Hero = styled.section`
  max-width: 45rem; margin: 3rem auto 0; text-align: center;
  h1 { margin-top: 0.75rem; font-size: 3.5rem; font-weight: 700; letter-spacing: -0.045em; line-height: 1.05; }
  > p { margin-top: 1rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${({ theme }) => theme.media.mobile} { h1 { font-size: 2.25rem; } }
`;
const Code = styled.p`
  font-size: 1rem; font-weight: 700; letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.primary};
`;
const SearchForm = styled.form`
  display: flex; align-items: center; gap: 0.625rem;
  max-width: 35rem; margin: 2rem auto 0;
  padding: 0.375rem 0.375rem 0.375rem 1.125rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  > svg { color: ${({ theme }) => theme.colors.primary}; flex-shrink: 0; }
  input { flex: 1; min-width: 0; border: 0; background: transparent; outline: none; font-size: 1rem; }
`;
const Links = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem 1.5rem; margin-top: 1.25rem;`;
const Block = styled.section`margin-top: 5rem; > h2 { margin-bottom: 2rem; }`;
const Cats = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(11.25rem, 1fr)); gap: 1rem;`;
const Cat = styled(Link)`
  display: flex; flex-direction: column; gap: 0.25rem;
  padding: 1.5rem 1.375rem;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.ink};
  b { font-size: 1rem; font-weight: 600; }
  span { font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  &:hover { background: ${({ theme }) => theme.colors.border}; color: ${({ theme }) => theme.colors.ink}; }
`;
