import { RecordDetailsPage } from "../../components/ResourcePage.jsx";
import ResourcePage from "../../components/ResourcePage.jsx";

export default function SalesPage({ page }) {
  if (page.detailType === "customer") return <RecordDetailsPage page={page} />;
  return <ResourcePage page={page} />;
}
