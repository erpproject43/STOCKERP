import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <span className="not-found-icon"><SearchX size={28} /></span>
      <span className="eyebrow">404 · PAGE NOT FOUND</span>
      <h1>We couldn't find that page.</h1>
      <p>The link may be outdated, or the page may have moved.</p>
      <Link to="/" className="button button-primary"><ArrowLeft size={16} />Back to STOCKERP</Link>
    </main>
  );
}
