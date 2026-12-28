import styled from "styled-components";
import { ServerCrash, RotateCw, ShoppingBag, ShieldCheck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useStoreInfo } from "@/hooks/useStoreInfo";

/** Contenido de "Algo falló de nuestro lado" (lo usan la página /error y el error de rutas). */
export function ServerErrorContent({ code = 500, reference }) {
  const store = useStoreInfo();
  return (
    <Box>
      <Icon><ServerCrash size={36} strokeWidth={1.6} aria-hidden="true" /></Icon>
      <h1>Algo falló de nuestro lado.</h1>
      <p>No es tu culpa. Ya nos avisaron y lo estamos revisando. Intenta de nuevo en unos minutos.</p>
      <Ctas>
        <Button size="lg" onClick={() => window.location.reload()}><RotateCw size={18} aria-hidden="true" />Intentar de nuevo</Button>
        <Button size="lg" variant="outline" onClick={() => { window.location.href = ROUTES.home; }}>Ir al inicio</Button>
      </Ctas>
      <Cards>
        <div><ShoppingBag size={22} aria-hidden="true" /><h2>Tu carrito está a salvo</h2><p>No perdiste los productos que agregaste.</p></div>
        <div><ShieldCheck size={22} aria-hidden="true" /><h2>No se cobró nada</h2><p>Si estabas pagando, revisa Mis pedidos antes de pagar otra vez.</p></div>
        <div><MessageCircle size={22} aria-hidden="true" /><h2>¿Es urgente?</h2><p>Pide por WhatsApp al {store.whatsapp}.</p></div>
      </Cards>
      <Ref>Código de error: {code}{reference ? ` · ${reference}` : ""}</Ref>
    </Box>
  );
}

const Box = styled.section`
  max-width: 50rem; margin: 4rem auto 0; padding: 0 1.5rem; text-align: center;
  h1 { margin-top: 1.5rem; font-size: 3rem; font-weight: 700; letter-spacing: -0.045em; line-height: 1.06; }
  > p { margin-top: 1rem; font-size: 1.125rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${({ theme }) => theme.media.mobile} { h1 { font-size: 2.125rem; } }
`;
const Icon = styled.div`
  width: 5.5rem; height: 5.5rem; margin: 0 auto;
  display: grid; place-items: center; border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.primary};
`;
const Ctas = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin-top: 1.75rem;`;
const Cards = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(13.75rem, 1fr)); gap: 1rem;
  margin-top: 3rem; text-align: left;
  > div { padding: 1.375rem; border-radius: ${({ theme }) => theme.radii.xl}; background: ${({ theme }) => theme.colors.surfaceAlt}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
  h2 { margin-top: 0.75rem; font-size: 1rem; font-weight: 600; }
  p { margin-top: 0.25rem; font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Ref = styled.p`&& { margin-top: 2rem; font-size: 0.8125rem; color: ${({ theme }) => theme.colors.textMuted}; }`;
