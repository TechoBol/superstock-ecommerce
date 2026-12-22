import styled from "styled-components";

/** Título de cada sección de la cuenta con acciones a la derecha. */
export function AccountHeader({ title, subtitle, actions }) {
  return (
    <Head>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <Actions>{actions}</Actions>}
    </Head>
  );
}

const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1rem;
  margin-bottom: 2rem;
  h1 { font-size: 2.5rem; font-weight: 700; letter-spacing: -0.04em; line-height: 1.08; }
  p { margin-top: 0.5rem; font-size: 1rem; color: ${({ theme }) => theme.colors.textSecondary}; }
  ${({ theme }) => theme.media.mobile} { h1 { font-size: 2rem; } }
`;
const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem;`;

export const AccountCard = styled.section`
  padding: 1.75rem;
  border-radius: ${({ theme }) => theme.radii["2xl"]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  h2 { font-size: 1.375rem; font-weight: 700; letter-spacing: -0.02em; }
  & + & { margin-top: 1.25rem; }
  ${({ theme }) => theme.media.mobile} { padding: 1.25rem; }
`;
