import { useRef, useState } from "react";
import styled from "styled-components";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AccountCard } from "@/components/account/AccountHeader";
import { UserAvatar } from "@/components/account/UserAvatar";
import { removeAvatar, uploadAvatar } from "@/services/accountService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";
import { confirmAction } from "@/utils/confirm";
import { squareImage } from "@/utils/resizeImage";

const MAX_INPUT_MB = 15; // la foto original; se sube achicada

/** Foto de perfil opcional: subir, cambiar o quitar (vuelve a la de Google o a las iniciales). */
export function AvatarCard() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const own = user.avatarSource === "upload";

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite elegir la misma foto otra vez
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Elige una imagen (JPG, PNG o WebP).", "danger");
    if (file.size > MAX_INPUT_MB * 1024 * 1024) return notify(`La foto es muy pesada (máx. ${MAX_INPUT_MB} MB).`, "danger");
    setBusy(true);
    try {
      const blob = await squareImage(file);
      if (!blob) throw new Error("No pudimos leer esa imagen. Prueba con otra.");
      setUser(await uploadAvatar(blob));
      notify("Foto actualizada");
    } catch (err) {
      notify(err.message || "No pudimos leer esa imagen. Prueba con otra.", "danger");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirmAction("¿Quitar tu foto de perfil?")) return;
    setBusy(true);
    try {
      setUser(await removeAvatar());
      notify("Foto quitada");
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setBusy(false);
    }
  };

  const hint = own
    ? "Solo la ves tú, en tu cuenta."
    : user.avatarSource === "google"
      ? "Usamos la foto de tu cuenta de Google. Puedes poner otra."
      : "Opcional. Si no subes una, mostramos tus iniciales.";

  return (
    <AccountCard>
      <Row>
        <UserAvatar user={user} size={4.5} />
        <div>
          <h2>Foto de perfil</h2>
          <Muted>{hint}</Muted>
          <Buttons>
            <Button size="sm" variant="outline" onClick={() => input.current?.click()} loading={busy}>
              <Camera size={16} aria-hidden="true" />
              {own || user.avatar ? "Cambiar foto" : "Subir foto"}
            </Button>
            {own && (
              <Button size="sm" variant="ghost" onClick={remove} disabled={busy}>
                <Trash2 size={16} aria-hidden="true" />Quitar
              </Button>
            )}
          </Buttons>
        </div>
      </Row>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden onChange={pick} />
    </AccountCard>
  );
}

const Row = styled.div`display: flex; align-items: center; gap: 1.25rem;`;
const Muted = styled.p`margin-top: 0.25rem; font-size: 0.9375rem; color: ${({ theme }) => theme.colors.textSecondary};`;
const Buttons = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem;`;
