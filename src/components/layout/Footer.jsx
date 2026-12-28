import styled from "styled-components";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { Container } from "@/components/ui/Layout";

const COLUMNS = [
  {
    title: "Tienda",
    links: [
      { to: ROUTES.search(""), label: "Todos los productos" },
      { to: ROUTES.offers, label: "Ofertas" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { to: ROUTES.shipping, label: "Envíos y zonas" },
      { to: `${ROUTES.shipping}#pago`, label: "Pago con QR" },
      { to: ROUTES.returns, label: "Garantías y cambios" },
      { to: ROUTES.accountOrders, label: "Mis pedidos" },
    ],
  },
];

/** Pie completo de la tienda. */
export function Footer() {
  const store = useStoreInfo();
  return (
    <Foot>
      <Container>
        <Grid>
          <div>
            <Brand>Super<span>Stock</span></Brand>
            <Tagline>Herramientas y equipos para construir, cultivar y equipar tu hogar.</Tagline>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <ColTitle>{col.title}</ColTitle>
              <Links>
                {col.links.map((l) => <Link key={l.label} to={l.to}>{l.label}</Link>)}
              </Links>
            </div>
          ))}
          <div>
            <ColTitle>Contacto</ColTitle>
            <Links as="div">
              {store.whatsapp && <a href={store.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp {store.whatsapp}</a>}
              {store.hours && <span>{store.hours}</span>}
              {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
              <Strong to={ROUTES.contact}>Contacto y tienda ›</Strong>
            </Links>
          </div>
        </Grid>
        <Bottom>
          <span>© {new Date().getFullYear()} {store.name}. Todos los derechos reservados.</span>
          <BottomLinks>
            <Link to={ROUTES.terms}>Términos y condiciones</Link>
            <Link to={ROUTES.privacy}>Privacidad</Link>
            <Link to={ROUTES.returns}>Devoluciones y garantías</Link>
            <span>{store.city}</span>
          </BottomLinks>
        </Bottom>
      </Container>
    </Foot>
  );
}

const Foot = styled.footer`
  margin-top: 7rem;
  padding: 3.5rem 0 2rem;
  background: ${({ theme }) => theme.colors.surface};
  ${({ theme }) => theme.media.mobile} { margin-top: 4.5rem; }
`;
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr));
  gap: 2rem;
`;
const Brand = styled.div`
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.04em;
  span { font-weight: 500; color: ${({ theme }) => theme.colors.primary}; }
`;
const Tagline = styled.p`
  margin-top: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const ColTitle = styled.div`font-size: 0.8125rem; font-weight: 600;`;
const Links = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  margin-top: 0.875rem;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
  a:hover { color: ${({ theme }) => theme.colors.ink}; }
`;
const Strong = styled(Link)`
  && { color: ${({ theme }) => theme.colors.ink}; font-weight: 600; }
`;
const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 3rem;
  padding-top: 1.25rem;
  border-top: 1px solid ${({ theme }) => theme.colors.sage};
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
const BottomLinks = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem 1.125rem;
  a { color: ${({ theme }) => theme.colors.textSecondary}; }
`;

/** Pie corto (login, checkout y pago). */
export function SlimFooter({ variant = "auth" }) {
  const store = useStoreInfo();
  return (
    <SlimFoot $spaced={variant === "checkout"}>
      <Container>
        <SlimRow>
          <span>© {new Date().getFullYear()} {store.name} · {(variant === "checkout" && store.city) || "Bolivia"}</span>
          <BottomLinks>
            {variant === "checkout" && store.whatsapp && <span>¿Dudas? WhatsApp {store.whatsapp}</span>}
            <Link to={ROUTES.terms}>Términos y condiciones</Link>
            {variant === "checkout" ? <Link to={ROUTES.returns}>Política de devoluciones</Link> : <Link to={ROUTES.privacy}>Política de privacidad</Link>}
            {variant !== "checkout" && <Link to={ROUTES.contact}>Ayuda</Link>}
          </BottomLinks>
        </SlimRow>
      </Container>
    </SlimFoot>
  );
}

const SlimFoot = styled.footer`
  margin-top: ${({ $spaced }) => ($spaced ? "5rem" : "auto")};
  border-top: 1px solid ${({ theme }) => theme.colors.borderSoft};
`;
const SlimRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1.25rem 0;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;
