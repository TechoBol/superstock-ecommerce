import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useIsLoggedIn } from "@/stores/authStore";
import { ROUTES } from "@/constants/routes";

/** Rutas de "Mi cuenta": sin sesión manda a iniciar sesión y luego vuelve aquí. */
export function RequireAuth() {
  const loggedIn = useIsLoggedIn();
  const location = useLocation();
  if (!loggedIn) return <Navigate to={ROUTES.login} replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

/** Login / registro: si ya hay sesión, vuelve a donde iba (o a la cuenta). */
export function GuestOnly() {
  const loggedIn = useIsLoggedIn();
  const location = useLocation();
  return loggedIn ? <Navigate to={location.state?.from ?? ROUTES.account} replace /> : <Outlet />;
}
