import styled from "styled-components";
import { Switch } from "@/components/ui/Form";
import { PageLoader } from "@/components/ui/Feedback";
import { AccountHeader, AccountCard } from "@/components/account/AccountHeader";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getNotificationPrefs, setNotificationPref } from "@/services/accountService";
import { notify } from "@/stores/uiStore";

export default function NotificationsPage() {
  useDocumentTitle("Notificaciones");
  const { data: groups, setData } = useAsync(getNotificationPrefs, []);
  if (!groups) return <PageLoader />;

  const toggle = async (id, on) => {
    // Cambio optimista: se ve al instante y se revierte si falla
    const prev = groups;
    setData(groups.map((g) => ({ ...g, items: g.items.map((i) => (i.id === id ? { ...i, on } : i)) })));
    try {
      await setNotificationPref(id, on);
    } catch (err) {
      setData(prev);
      notify(err.message, "danger");
    }
  };

  return (
    <>
      <AccountHeader title="Notificaciones." subtitle="Elige qué avisos recibir y por dónde." />
      {groups.map((g) => (
        <AccountCard key={g.group}>
          <h2>{g.group}</h2>
          <List>
            {g.items.map((i) => (
              <li key={i.id}>
                <div><b id={`n-${i.id}`}>{i.title}</b><span>{i.text}</span></div>
                <Switch checked={i.on} disabled={i.locked} label={i.title} onChange={(on) => toggle(i.id, on)} />
              </li>
            ))}
          </List>
        </AccountCard>
      ))}
    </>
  );
}

const List = styled.ul`
  list-style: none; padding: 0; margin: 0.75rem 0 0;
  li { display: flex; align-items: center; gap: 1.25rem; padding: 1rem 0; border-bottom: 1px solid ${({ theme }) => theme.colors.borderSoft}; }
  li:last-child { border-bottom: 0; padding-bottom: 0; }
  li > div { flex: 1; min-width: 0; }
  b { display: block; font-size: 0.9375rem; font-weight: 600; }
  span { display: block; margin-top: 0.125rem; font-size: 0.875rem; line-height: 1.5; color: ${({ theme }) => theme.colors.textSecondary}; }
`;
