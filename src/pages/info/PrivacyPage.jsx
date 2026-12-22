import { LegalPage } from "@/components/info/LegalPage";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PRIVACY } from "@/content/privacy";

export default function PrivacyPage() {
  useDocumentTitle("Política de privacidad");
  return <LegalPage title="Política de privacidad." content={PRIVACY} />;
}
