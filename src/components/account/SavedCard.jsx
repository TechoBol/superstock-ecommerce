import styled from "styled-components";
import { Badge } from "@/components/ui/Feedback";
import { LinkButton } from "@/components/ui/Button";

/** Tarjeta de algo guardado (dirección, NIT/CI) con Editar / Eliminar / Usar como principal. */
export function SavedCard({ icon: Icon, title, badge, children, onEdit, onRemove, onMain, mainLabel }) {
  return (
    <Card>
      <Icon size={22} aria-hidden="true" />
      <div>
        <Title>{title}{badge && <Badge $tone="soft">{badge}</Badge>}</Title>
        <Body>{children}</Body>
        <Actions>
          <LinkButton onClick={onEdit}>Editar</LinkButton>
          <LinkButton $danger onClick={onRemove}>Eliminar</LinkButton>
          {onMain && <LinkButton onClick={onMain}>{mainLabel}</LinkButton>}
        </Actions>
      </div>
    </Card>
  );
}

const Card = styled.article`
  display: flex; gap: 1rem;
  padding: 1.375rem 1.5rem; border-radius: ${({ theme }) => theme.radii.xl};
  border: 1px solid ${({ theme }) => theme.colors.border};
  > svg { flex-shrink: 0; margin-top: 0.125rem; color: ${({ theme }) => theme.colors.primary}; }
  > div { flex: 1; min-width: 0; }
  & + & { margin-top: 0.875rem; }
`;
const Title = styled.h2`
  display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;
  font-size: 1.0625rem; font-weight: 600;
`;
const Body = styled.p`margin-top: 0.375rem; font-size: 0.9375rem; line-height: 1.6; color: ${({ theme }) => theme.colors.textSecondary};`;
const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; margin-top: 0.75rem; font-size: 0.875rem;`;
