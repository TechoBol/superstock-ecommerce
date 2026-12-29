import { LegalPage } from "@/components/info/LegalPage";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useLegalContent } from "@/hooks/useLegalContent";
import { PageLoader } from "@/components/ui/Feedback";
import { PRIVACY } from "@/content/privacy";

export default function PrivacyPage() {
  useDocumentTitle("Política de privacidad");
  const { content, loading } = useLegalContent("privacy", PRIVACY);
  if (loading) return <PageLoader />;
  return <LegalPage title="Política de privacidad." content={content} />;
}
