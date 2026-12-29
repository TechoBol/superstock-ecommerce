import { LegalPage } from "@/components/info/LegalPage";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useLegalContent } from "@/hooks/useLegalContent";
import { PageLoader } from "@/components/ui/Feedback";
import { TERMS } from "@/content/terms";

export default function TermsPage() {
  useDocumentTitle("Términos y condiciones");
  const { content, loading } = useLegalContent("terms", TERMS);
  if (loading) return <PageLoader />;
  return <LegalPage title="Términos y condiciones." content={content} />;
}
