import { useState } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServerErrorContent } from "./ServerErrorContent";
import NotFoundPage from "./NotFoundPage";

/** Si una página revienta (error de código o del API), se muestra esto en vez de una pantalla blanca. */
export function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) ? error.status === 404 : error?.status === 404;
  if (import.meta.env.DEV) console.error(error);
  const [reference] = useState(() => `REF-${Date.now().toString(36).slice(-5).toUpperCase()}`);
  return (
    <>
      <TopBar />
      <Header />
      {notFound ? <NotFoundPage /> : <ServerErrorContent code={error?.status || 500} reference={reference} />}
      <Footer />
    </>
  );
}
