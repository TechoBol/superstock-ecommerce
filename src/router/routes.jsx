import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { CheckoutLayout } from "@/components/layout/CheckoutLayout";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { StoreBootstrap } from "@/components/branch/StoreBootstrap";
import { RequireAuth, GuestOnly } from "@/components/guards/RequireAuth";
import { RequireCart } from "@/components/guards/RequireCart";
// Estático: también lo usan RouteError y las páginas de catálogo
import NotFoundPage from "@/pages/errors/NotFoundPage";
import { PageLoader } from "@/components/ui/Feedback";
import { RouteError } from "@/pages/errors/RouteError";

/** Cada página se descarga recién cuando se visita (code splitting). */
const page = (loader) => {
  const Page = lazy(loader);
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
};

const Root = () => (
  <>
    <ScrollToTop />
    <StoreBootstrap />
    <Outlet />
  </>
);

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <StoreLayout />,
        children: [
          { index: true, element: page(() => import("@/pages/home/HomePage")) },
          { path: "c/:slug", element: page(() => import("@/pages/catalog/CategoryPage")) },
          { path: "ofertas", element: page(() => import("@/pages/catalog/OffersPage")) },
          { path: "p/:slug", element: page(() => import("@/pages/catalog/ProductPage")) },
          { path: "buscar", element: page(() => import("@/pages/catalog/SearchPage")) },
          { path: "favoritos", element: page(() => import("@/pages/favorites/FavoritesPage")) },
          { path: "carrito", element: page(() => import("@/pages/cart/CartPage")) },
          { path: "sucursal", element: page(() => import("@/pages/zone/ZonePage")) },
          { path: "zona-de-entrega", element: <Navigate to="/sucursal" replace /> },
          { path: "pedido/:code", element: page(() => import("@/pages/orders/OrderPage")) },

          { path: "terminos", element: page(() => import("@/pages/info/TermsPage")) },
          { path: "privacidad", element: page(() => import("@/pages/info/PrivacyPage")) },
          { path: "devoluciones", element: page(() => import("@/pages/info/ReturnsPage")) },
          { path: "envios", element: page(() => import("@/pages/info/ShippingPage")) },
          { path: "contacto", element: page(() => import("@/pages/info/ContactPage")) },
          { path: "error", element: page(() => import("@/pages/errors/ServerErrorPage")) },

          {
            path: "cuenta",
            element: <RequireAuth />,
            children: [
              {
                element: page(() => import("@/pages/account/AccountLayout")),
                children: [
                  { index: true, element: page(() => import("@/pages/account/AccountHomePage")) },
                  { path: "pedidos", element: page(() => import("@/pages/account/OrdersPage")) },
                  { path: "direcciones", element: page(() => import("@/pages/account/AddressesPage")) },
                  { path: "facturacion", element: page(() => import("@/pages/account/BillingProfilesPage")) },
                  { path: "datos", element: page(() => import("@/pages/account/ProfilePage")) },
                  { path: "seguridad", element: page(() => import("@/pages/account/SecurityPage")) },
                  { path: "notificaciones", element: page(() => import("@/pages/account/NotificationsPage")) },
                ],
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: "ingresar", element: page(() => import("@/pages/auth/LoginPage")) },
              { path: "crear-cuenta", element: page(() => import("@/pages/auth/RegisterPage")) },
            ],
          },
          { path: "recuperar", element: page(() => import("@/pages/auth/RecoverPage")) },
          { path: "recuperar/enviado", element: page(() => import("@/pages/auth/RecoverSentPage")) },
          { path: "recuperar/nueva", element: page(() => import("@/pages/auth/NewPasswordPage")) },
          { path: "verificar-correo", element: page(() => import("@/pages/auth/VerifyEmailPage")) },
          { path: "eliminar-cuenta", element: page(() => import("@/pages/auth/DeleteAccountPage")) },
        ],
      },
      {
        element: <CheckoutLayout />,
        children: [
          {
            path: "checkout",
            element: <RequireCart />,
            children: [
              { index: true, element: page(() => import("@/pages/checkout/CheckoutPage")) },
              // Antes eran 3 pasos: los enlaces guardados siguen funcionando
              { path: "entrega", element: <Navigate to="/checkout" replace /> },
              { path: "facturacion", element: <Navigate to="/checkout" replace /> },
              { path: "revisar", element: <Navigate to="/checkout" replace /> },
            ],
          },
          { path: "pago/:code", element: page(() => import("@/pages/payment/PaymentPage")) },
          { path: "pago/:code/confirmado", element: page(() => import("@/pages/payment/PaymentDonePage")) },
          { path: "pago/:code/no-completado", element: page(() => import("@/pages/payment/PaymentFailedPage")) },
        ],
      },
      { path: "mantenimiento", element: page(() => import("@/pages/errors/MaintenancePage")) },
      // Enlace del repartidor (WhatsApp, sin cuenta): confirmar la entrega con el PIN del cliente
      { path: "entrega/:code", element: page(() => import("@/pages/delivery/CourierPage")) },
    ],
  },
]);
