import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import styled, { keyframes, useTheme } from "styled-components";
import { Gift, Copy, Check, X, Ticket } from "lucide-react";
import { Modal, OverlayHeader, CloseButton } from "@/components/ui/Overlay";
import { Button } from "@/components/ui/Button";
import { ScratchCanvas } from "./ScratchCanvas";
import { getScratchCard, markScratchSeen, revealScratch } from "@/services/storeService";
import { validateCoupon } from "@/services/orderService";
import { useScratchStore } from "@/stores/scratchStore";
import { useCartStore } from "@/stores/cartStore";
import { notify } from "@/stores/uiStore";
import { itemsSubtotal } from "@/utils/orders";
import { ROUTES } from "@/constants/routes";

const AUTO_OPEN_MS = 3000; // espera antes de mostrarla la primera vez
const bs = (n) => `Bs. ${Number(n ?? 0).toLocaleString("es-BO", { maximumFractionDigits: 2 })}`;
const dateFmt = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long" });
const prizeText = (c) => (c?.percent ? `${c.percent}%` : c?.amount ? bs(c.amount) : "");
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Raspa y gana: el cupón marcado en el panel aparece una vez por navegador
 * como tarjeta para raspar. Si se cierra sin raspar queda un ticket flotante
 * "Tienes un cupón sin reclamar"; ya raspado, el ticket muestra el código
 * hasta que se use en el carrito.
 */
export function ScratchPromo() {
  const [card, setCard] = useState(null);
  const { cardId, status, coupon, open, ticketHidden, syncCard, clear, show, close, hideTicket } = useScratchStore();
  const cartCoupon = useCartStore((s) => s.coupon);

  // Campaña vigente (si cambió o terminó, se olvida la anterior)
  useEffect(() => {
    let alive = true;
    getScratchCard()
      .then((c) => {
        if (!alive) return;
        if (!c) {
          clear();
          return;
        }
        setCard(c);
        syncCard(c.id);
      })
      .catch(() => {}); // sin promo no pasa nada
    return () => {
      alive = false;
    };
  }, [clear, syncCard]);

  // Primera vez: se abre sola a los pocos segundos
  useEffect(() => {
    if (!card || cardId !== card.id || status !== "unseen") return undefined;
    const t = setTimeout(() => {
      show();
      markScratchSeen(card.id).catch(() => {});
    }, AUTO_OPEN_MS);
    return () => clearTimeout(t);
  }, [card, cardId, status, show]);

  if (!card || cardId !== card.id) return null;
  const used = coupon && cartCoupon?.code === coupon.code;
  const showTicket = !open && status !== "unseen" && !used && !(status === "revealed" && ticketHidden);

  return (
    <>
      {showTicket &&
        (status === "pending" ? (
          <TicketButton type="button" onClick={show} aria-label="Tienes un cupón sin reclamar. Abrir para raspar">
            <Pulse aria-hidden="true" />
            <Gift size={18} aria-hidden="true" />
            <span>Tienes un cupón sin reclamar</span>
          </TicketButton>
        ) : (
          <TicketBox>
            <button type="button" onClick={show} aria-label={`Tu cupón ${coupon?.code}. Ver detalle`}>
              <Ticket size={18} aria-hidden="true" />
              <span>Tu cupón: <b>{coupon?.code}</b></span>
            </button>
            <HideButton type="button" onClick={hideTicket} aria-label="Ocultar">
              <X size={14} aria-hidden="true" />
            </HideButton>
          </TicketBox>
        ))}

      <Modal open={open} onClose={close} label="Raspa y gana" width="26rem">
        <OverlayHeader>
          Raspa y gana
          <CloseButton onClick={close} />
        </OverlayHeader>
        <ScratchBody card={card} />
      </Modal>
    </>
  );
}

function ScratchBody({ card }) {
  const navigate = useNavigate();
  const { status, coupon, reveal, close } = useScratchStore();
  const { items, setCoupon } = useCartStore();
  const [uncovered, setUncovered] = useState(status === "revealed");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [party, setParty] = useState(false);

  // Pide el código al empezar a raspar (no va en la página antes)
  const fetchCode = async () => {
    if (coupon || loading) return coupon;
    setLoading(true);
    try {
      const c = await revealScratch(card.id, status === "revealed");
      reveal(c);
      return c;
    } catch (err) {
      notify(err.message, "danger");
      close();
      return null;
    } finally {
      setLoading(false);
    }
  };

  const complete = async () => {
    const c = await fetchCode();
    if (!c) return;
    setUncovered(true);
    if (!reducedMotion()) setParty(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify(`Tu código es ${coupon.code}`);
    }
  };

  const useIt = async () => {
    const subtotal = itemsSubtotal(items);
    close();
    if (!items.length) {
      notify("Guardamos tu cupón: lo verás en el carrito cuando agregues productos.");
      return;
    }
    try {
      setCoupon(await validateCoupon(coupon.code, subtotal));
      notify("Cupón aplicado a tu carrito");
    } catch (err) {
      notify(err.message);
    }
    navigate(ROUTES.cart);
  };

  return (
    <Body>
      <p>
        {uncovered
          ? "¡Ganaste! Úsalo en tu próxima compra en la tienda online."
          : "Raspa la tarjeta para descubrir tu descuento."}
      </p>

      <ScratchCanvas revealed={uncovered} onStart={fetchCode} onComplete={complete}>
        <Prize>
          <small>Tu premio</small>
          <strong>{prizeText(coupon ?? card)}</strong>
          <span>{(coupon ?? card).label}</span>
          <Code aria-live="polite">{coupon?.code ?? (loading ? "…" : "••••••")}</Code>
        </Prize>
      </ScratchCanvas>
      {party && <Confetti />}

      {uncovered ? (
        <>
          <Terms>
            {card.minSubtotal > 0 ? `Compra mínima ${bs(card.minSubtotal)} · ` : ""}
            Válido hasta el {dateFmt.format(new Date(card.endsAt))}.
          </Terms>
          <Actions>
            <Button variant="outline" onClick={copy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copiado" : "Copiar código"}
            </Button>
            <Button onClick={useIt}>Usar en mi carrito</Button>
          </Actions>
        </>
      ) : (
        <RevealLink type="button" onClick={complete} disabled={loading}>
          Revelar sin raspar
        </RevealLink>
      )}
    </Body>
  );
}

/** Confeti liviano con piezas DOM (se desactiva con "reducir movimiento"). */
function Confetti() {
  const theme = useTheme();
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        // pseudoaleatorio fijo por pieza (puro: el mismo en cada render)
        const r = (k) => {
          const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          left: r(1) * 100,
          delay: r(2) * 0.25,
          drift: (r(3) - 0.5) * 160,
          spin: r(4) * 720 - 360,
          color: theme.scratch.confetti[i % theme.scratch.confetti.length],
          size: 6 + r(5) * 6,
        };
      }),
    [theme],
  );
  return (
    <ConfettiLayer aria-hidden="true">
      {pieces.map((p, i) => (
        <Piece
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            animationDelay: `${p.delay}s`,
            "--drift": `${p.drift}px`,
            "--spin": `${p.spin}deg`,
          }}
        />
      ))}
    </ConfettiLayer>
  );
}

// ─── Estilos ────────────────────────────────────────────────────────────────

const Body = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem 1.5rem 1.5rem;
  > p { font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

const Prize = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 1.75rem 1rem;
  min-height: 12rem;
  justify-content: center;
  text-align: center;
  background: ${({ theme }) => theme.scratch.prizeBg};
  border: 2px dashed ${({ theme }) => theme.scratch.prizeBorder};
  border-radius: ${({ theme }) => theme.radii.xl};
  small { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: ${({ theme }) => theme.colors.textMuted}; }
  strong { font-size: 3rem; font-weight: 800; line-height: 1.05; letter-spacing: -0.04em; color: ${({ theme }) => theme.scratch.prize}; }
  span { font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary}; }
`;

const Code = styled.code`
  margin-top: 0.75rem;
  padding: 0.375rem 0.875rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.colors.ink};
`;

const Terms = styled.p`
  font-size: 0.8125rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.625rem;
  ${({ theme }) => theme.media.mobile} { grid-template-columns: 1fr; }
`;

const RevealLink = styled.button`
  align-self: center;
  border: 0;
  background: none;
  padding: 0.25rem;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: underline;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  &:hover { color: ${({ theme }) => theme.colors.primary}; }
`;

const fall = keyframes`
  from { transform: translate3d(0, -1rem, 0) rotate(0); opacity: 1; }
  to { transform: translate3d(var(--drift), 22rem, 0) rotate(var(--spin)); opacity: 0; }
`;

const ConfettiLayer = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
`;

const Piece = styled.i`
  position: absolute;
  top: 0;
  border-radius: 2px;
  animation: ${fall} 1.6s cubic-bezier(0.2, 0.6, 0.4, 1) forwards;
`;

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 var(--pulse); }
  70% { box-shadow: 0 0 0 0.5rem var(--pulse-clear); }
  100% { box-shadow: 0 0 0 0 var(--pulse-clear); }
`;

const ticketBase = ({ theme }) => `
  position: fixed;
  left: 1.25rem;
  bottom: 1.25rem;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: ${theme.radii.pill};
  background: ${theme.colors.white};
  border: 1.5px solid ${theme.scratch.prize};
  box-shadow: ${theme.shadows.popover};
  color: ${theme.colors.ink};
  font-size: 0.875rem;
  font-weight: 600;
  ${theme.media.mobile} { left: 0.75rem; bottom: 0.75rem; }
`;

const TicketButton = styled.button`
  ${ticketBase}
  padding: 0.75rem 1.125rem 0.75rem 0.875rem;
  cursor: pointer;
  font-family: inherit;
  svg { color: ${({ theme }) => theme.scratch.prize}; }
  &:hover { background: ${({ theme }) => theme.scratch.prizeBg}; }
`;

const Pulse = styled.span`
  --pulse: ${({ theme }) => theme.scratch.pulse};
  --pulse-clear: ${({ theme }) => theme.scratch.pulseClear};
  position: absolute;
  top: -0.1875rem;
  right: -0.1875rem;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  background: var(--pulse);
  border: 2px solid ${({ theme }) => theme.colors.white};
  animation: ${pulse} 1.8s ease-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const TicketBox = styled.div`
  ${ticketBase}
  padding: 0.25rem 0.375rem 0.25rem 0.875rem;
  > button:first-child {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.25rem 0.5rem 0;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
    svg { color: ${({ theme }) => theme.scratch.prize}; }
    b { letter-spacing: 0.06em; }
  }
`;

const HideButton = styled.button`
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border: 0;
  border-radius: 50%;
  background: none;
  color: ${({ theme }) => theme.colors.textMuted};
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.colors.surface}; color: ${({ theme }) => theme.colors.ink}; }
`;
