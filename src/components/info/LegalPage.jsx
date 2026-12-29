import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { Check } from "lucide-react";
import { Main } from "@/components/ui/Layout";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { PageTitle } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { Blocks, RichText } from "./RichText";

const DOCS = [
  { to: ROUTES.terms, label: "Términos y condiciones" },
  { to: ROUTES.privacy, label: "Privacidad" },
  { to: ROUTES.returns, label: "Devoluciones y garantías" },
];

/** Términos, privacidad y devoluciones: índice lateral, resumen y secciones numeradas. */
export function LegalPage({ title, content, before }) {
  const store = useStoreInfo();
  return (
    <Main>
      <Breadcrumbs items={[{ label: "Inicio", to: ROUTES.home }, { label: title.replace(/\.$/, "") }]} />
      <Title>{title}</Title>
      <Intro>{content.intro}</Intro>
      <Updated>Última actualización: {content.updated}</Updated>
      <Docs aria-label="Documentos legales">
        {DOCS.map((d) => <NavLink key={d.to} to={d.to}>{d.label}</NavLink>)}
      </Docs>
      {before}
      <Layout>
        <Toc aria-label="Contenido">
          <h2>En esta página</h2>
          <ol>{content.sections.map((s, i) => <li key={s.id}><a href={`#${s.id}`}>{i + 1}. {s.title}</a></li>)}</ol>
          <Help>
            <h2>¿Tienes dudas?</h2>
            <p>Te respondemos por WhatsApp{store.hours ? ` ${store.hours.toLowerCase()}` : ""}.</p>
            <Button size="sm" variant="outline" href={store.whatsappUrl}>Escríbenos</Button>
          </Help>
        </Toc>
        <Article>
          <Summary>
            <h2>En pocas palabras</h2>
            <ul>{content.summary.map((t) => <li key={t}><Check size={18} aria-hidden="true" /><span><RichText text={t} /></span></li>)}</ul>
          </Summary>
          {content.sections.map((s, i) => (
            <section key={s.id} id={s.id}>
              <h2>{i + 1}. {s.title}</h2>
              <Blocks blocks={s.blocks} />
            </section>
          ))}
        </Article>
      </Layout>
    </Main>
  );
}

const Title = styled(PageTitle)`margin-top: 1.25rem;`;
const Intro = styled.p`max-width: 45rem; margin-top: 1rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary};`;
const Updated = styled.p`margin-top: 0.75rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textMuted};`;
const Docs = styled.nav`
  display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.75rem 0 0;
  a {
    display: inline-flex; align-items: center; height: 2.5rem; padding: 0 1.125rem;
    border-radius: ${({ theme }) => theme.radii.pill}; border: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 0.875rem; font-weight: 500; color: ${({ theme }) => theme.colors.ink};
    &.active { background: ${({ theme }) => theme.colors.inkBg}; border-color: ${({ theme }) => theme.colors.inkBg}; color: ${({ theme }) => theme.colors.onPrimary}; }
  }
`;
const Layout = styled.div`
  display: grid; grid-template-columns: 17.5rem minmax(0, 1fr); gap: 3.5rem; align-items: start;
  margin-top: 3rem;
  ${({ theme }) => theme.media.tablet} { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
`;
const Toc = styled.aside`
  position: sticky; top: 6rem;
  h2 { font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: ${({ theme }) => theme.colors.textSecondary}; }
  ol { list-style: none; padding: 0; margin: 0.75rem 0 0; display: flex; flex-direction: column; gap: 0.25rem; }
  a { display: block; padding: 0.375rem 0; font-size: 0.875rem; line-height: 1.4; color: ${({ theme }) => theme.colors.ink}; }
  ${({ theme }) => theme.media.tablet} { position: static; ol { display: none; } > h2 { display: none; } }
`;
const Help = styled.div`
  margin-top: 2rem; padding: 1.25rem; border-radius: ${({ theme }) => theme.radii.xl}; background: ${({ theme }) => theme.colors.surfaceAlt};
  p { margin: 0.375rem 0 0.875rem; font-size: 0.875rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${({ theme }) => theme.media.tablet} { display: none; }
`;
const Summary = styled.div`
  padding: 1.75rem; border-radius: ${({ theme }) => theme.radii["2xl"]}; background: ${({ theme }) => theme.colors.surface};
  ul { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 0.875rem 1.5rem; }
  li { display: flex; gap: 0.625rem; font-size: 0.9375rem; line-height: 1.5; margin: 0 !important; }
  svg { flex-shrink: 0; margin-top: 0.1875rem; color: ${({ theme }) => theme.colors.primary}; }
`;
export const Article = styled.article`
  max-width: 47.5rem;
  min-width: 0;
  section { margin-top: 2.75rem; scroll-margin-top: 6rem; }
  h2 { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em; }
  p, li { font-size: 1rem; line-height: 1.7; color: ${({ theme }) => theme.colors.textSecondary}; }
  p { margin-top: 0.875rem; }
  ul, ol { margin: 0.875rem 0 0; padding-left: 1.25rem; }
  li + li { margin-top: 0.375rem; }
  a { font-weight: 600; }
  strong { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; }
  .table { margin-top: 1rem; overflow-x: auto; }
  table { width: 100%; min-width: 32rem; border-collapse: collapse; font-size: 0.9375rem; }
  th { padding: 0.75rem; text-align: left; font-size: 0.8125rem; font-weight: 600; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
  td { padding: 0.75rem; vertical-align: top; color: ${({ theme }) => theme.colors.textSecondary}; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; }
  td:first-child { color: ${({ theme }) => theme.colors.ink}; font-weight: 500; }

  /* Celular: cada fila es una tarjeta ("Costo  Bs. 15"), sin deslizar de costado.
     Las celdas llevan data-label con el título de su columna. */
  ${({ theme }) => theme.media.mobile} {
    table { min-width: 0; }
    thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    tbody { display: flex; flex-direction: column; gap: 0.625rem; }
    tr { display: block; padding: 0.375rem 1rem; border-radius: ${({ theme }) => theme.radii.lg}; background: ${({ theme }) => theme.colors.surfaceAlt}; }
    td { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; text-align: right; }
    td:last-child { border-bottom: 0; }
    td::before { content: attr(data-label); flex-shrink: 0; text-align: left; font-size: 0.8125rem; font-weight: 600; color: ${({ theme }) => theme.colors.textMuted}; }
    td:first-child { display: block; text-align: left; font-size: 1rem; font-weight: 700; }
    td:first-child::before { display: none; }
  }
`;
