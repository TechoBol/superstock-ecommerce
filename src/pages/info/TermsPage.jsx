import { LegalPage } from "@/components/info/LegalPage";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { TERMS } from "@/content/terms";

export default function TermsPage() {
  useDocumentTitle("Términos y condiciones");
  return <LegalPage title="Términos y condiciones." content={TERMS} />;
}
