import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { requestStockAlert } from "@/services/catalogService";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/stores/uiStore";

/** "Avisarme cuando vuelva" para productos agotados. */
export function StockAlertButton({ slug, size = "xl", variant = "primary" }) {
  const email = useAuthStore((s) => s.user?.email);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    let to = email;
    if (!to) {
      to = window.prompt("¿A qué correo te avisamos?")?.trim();
      if (!to) return;
    }
    setLoading(true);
    try {
      await requestStockAlert(slug, to);
      setDone(true);
      notify(`Te avisaremos a ${to}`);
    } catch (err) {
      notify(err.message, "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size={size} variant={variant} grow="1 1 12.5rem" onClick={onClick} loading={loading} disabled={done}>
      <Bell size={18} aria-hidden="true" />
      {done ? "Te avisaremos" : "Avisarme cuando vuelva"}
    </Button>
  );
}
