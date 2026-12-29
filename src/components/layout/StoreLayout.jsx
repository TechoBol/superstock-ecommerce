import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MiniCart } from "./MiniCart";
import { BranchModal } from "@/components/branch/BranchModal";
import { ScratchPromo } from "@/components/promo/ScratchPromo";
import { useBranchStore } from "@/stores/branchStore";
import { useStoreInfo } from "@/hooks/useStoreInfo";
import { useSessionSync } from "@/hooks/useSessionSync";
import { ROUTES } from "@/constants/routes";

/** Layout de la tienda: barra de sucursal + encabezado + página + pie. */
export function StoreLayout() {
  // Al cambiar de sucursal la página se vuelve a montar y pide su stock
  const branchId = useBranchStore((s) => s.branchId);
  useSessionSync();
  // Mantenimiento activado desde el panel: toda la tienda muestra el aviso
  const { maintenanceUntil } = useStoreInfo();
  const [now] = useState(() => Date.now());
  if (maintenanceUntil && new Date(maintenanceUntil).getTime() > now) return <Navigate to={ROUTES.maintenance} replace />;
  return (
    <>
      <a href="#contenido" className="sr-only">Saltar al contenido</a>
      <TopBar />
      <Header />
      <div id="contenido" key={branchId ?? "none"}>
        <Outlet />
      </div>
      <Footer />
      <MiniCart />
      <BranchModal />
      <ScratchPromo />
    </>
  );
}
