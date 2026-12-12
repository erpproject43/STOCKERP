import { RecordDetailsPage } from "../../components/ResourcePage.jsx";
import ResourcePage from "../../components/ResourcePage.jsx";

export default function PurchasingPage({ page }) {
  if (page.detailType === "supplier") return <RecordDetailsPage page={page} />;
  return <ResourcePage page={page} />;
}
