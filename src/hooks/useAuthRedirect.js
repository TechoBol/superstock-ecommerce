import { useAuthStore } from "@/stores/authStore";

/**
 * Guarda la sesión. La ruta de login está dentro de <GuestOnly>, que al ver la
 * sesión manda al cliente a location.state.from (o a Mi cuenta).
 */
export function useAuthRedirect() {
  const setSession = useAuthStore((s) => s.setSession);
  return (session, remember = true) => setSession(session, remember);
}
