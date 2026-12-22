import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Al cambiar de página vuelve arriba (o al #ancla si la URL trae una). */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
