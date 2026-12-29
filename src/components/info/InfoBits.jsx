import styled from "styled-components";

/** Tarjetas con ícono (3 destacados de Envíos / Devoluciones). */
export function Highlights({ items }) {
  return (
    <Grid>
      {items.map(({ icon: Icon, title, text }) => (
        <div key={title}>
          <Icon size={24} aria-hidden="true" />
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </Grid>
  );
}

/** Pasos numerados ("Cómo pedir un cambio"). */
export function NumberedSteps({ items }) {
  return (
    <Steps>
      {items.map(({ title, text }, i) => (
        <li key={title}>
          <span aria-hidden="true">{i + 1}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </Steps>
  );
}

const Grid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 1rem; margin-top: 2rem;
  > div { padding: 1.5rem; border-radius: ${({ theme }) => theme.radii.xl}; background: ${({ theme }) => theme.colors.surface}; }
  svg { color: ${({ theme }) => theme.colors.primary}; }
  h3 { margin-top: 0.875rem; font-size: 1.125rem; font-weight: 700; letter-spacing: -0.015em; }
  p { margin-top: 0.375rem; font-size: 0.9375rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
const Steps = styled.ol`
  list-style: none; padding: 0; margin: 1.5rem 0 0;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr)); gap: 1rem;
  li { padding: 1.5rem; border-radius: ${({ theme }) => theme.radii.xl}; border: 1px solid ${({ theme }) => theme.colors.border}; }
  span { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 50%; background: ${({ theme }) => theme.colors.inkBg}; color: ${({ theme }) => theme.colors.onPrimary}; font-size: 0.875rem; font-weight: 700; }
  h3 { margin-top: 0.875rem; font-size: 1.0625rem; font-weight: 600; }
  p { margin-top: 0.375rem; font-size: 0.875rem; line-height: 1.55; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
