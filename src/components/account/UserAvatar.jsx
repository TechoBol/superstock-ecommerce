import { useState } from "react";
import styled from "styled-components";
import { API_URL } from "@/api/config";

/** "/store/avatars/…" (foto subida) → dirección completa del backend */
export const avatarSrc = (avatar) => (avatar?.startsWith("/") ? `${API_URL}${avatar}` : avatar ?? null);

/**
 * Foto del cliente (la de su cuenta de Google) o sus iniciales si no tiene
 * o si la foto no carga. size en rem.
 */
export function UserAvatar({ user, size = 3.25, className }) {
  const [failed, setFailed] = useState(null);
  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "?";
  const src = user?.avatar && failed !== user.avatar ? avatarSrc(user.avatar) : null;
  return (
    <Circle $size={size} className={className} aria-hidden="true">
      {src ? (
        // no-referrer: Google a veces rechaza la foto si se pide desde otra página
        <img src={src} alt="" referrerPolicy="no-referrer" loading="lazy" onError={() => setFailed(user.avatar)} />
      ) : (
        initials
      )}
    </Circle>
  );
}

const Circle = styled.span`
  && {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: ${({ $size }) => $size}rem;
  height: ${({ $size }) => $size}rem;
  border-radius: 50%;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.inkBg};
  color: ${({ theme }) => theme.colors.onPrimary};
  font-size: ${({ $size }) => $size * 0.33}rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  }
  && img { display: block; width: 100%; height: 100%; object-fit: cover; }
`;
