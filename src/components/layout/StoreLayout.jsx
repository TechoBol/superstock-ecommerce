import { Outlet } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MiniCart } from "./MiniCart";
import { ZoneModal } from "@/components/zone/ZoneModal";

/** Layout de la tienda: barra de zona + encabezado + página + pie. */
export function StoreLayout() {
  return (
    <>
      <a href="#contenido" className="sr-only">Saltar al contenido</a>
      <TopBar />
      <Header />
      <div id="contenido">
        <Outlet />
      </div>
      <Footer />
      <MiniCart />
      <ZoneModal />
    </>
  );
}
