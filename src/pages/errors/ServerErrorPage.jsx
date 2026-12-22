import { useSearchParams } from "react-router-dom";
import { ServerErrorContent } from "./ServerErrorContent";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function ServerErrorPage() {
  useDocumentTitle("Error del servidor");
  const [params] = useSearchParams();
  return <ServerErrorContent code={params.get("code") ?? 500} reference={params.get("ref")} />;
}
