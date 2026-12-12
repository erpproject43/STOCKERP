import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./layouts/AppShell.jsx";
import NotFound from "./pages/NotFound.jsx";
import { ERP_PAGES, PUBLIC_ROUTES } from "./routes/pageRegistry.js";
import { useAuth } from "./context/AuthContext.jsx";
import LoadingPage from "./components/LoadingPage.jsx";

const PublicPages = lazy(() => import("./pages/PublicPages.jsx"));
const DashboardPage = lazy(() => import("./modules/dashboard/DashboardPage.jsx"));
const InventoryPage = lazy(() => import("./modules/inventory/InventoryPage.jsx"));
const PurchasingPage = lazy(() => import("./modules/purchasing/PurchasingPage.jsx"));
const SalesPage = lazy(() => import("./modules/sales/SalesPage.jsx"));
const FinancePage = lazy(() => import("./modules/finance/FinancePage.jsx"));
const ReportsPage = lazy(() => import("./modules/reports/ReportsPage.jsx"));
const AdministrationPage = lazy(() => import("./modules/administration/AdministrationPage.jsx"));

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function PageRenderer({ page }) {
  let Page = AdministrationPage;
  if (page.family === "dashboard") Page = DashboardPage;
  if (page.family === "inventory") Page = InventoryPage;
  if (page.family === "purchasing") Page = PurchasingPage;
  if (page.family === "sales") Page = SalesPage;
  if (page.family === "finance") Page = FinancePage;
  if (page.family === "reports") Page = ReportsPage;
  return <Suspense fallback={<LoadingPage />}><Page page={page} /></Suspense>;
}

export default function App() {
  return (
    <Routes>
      {PUBLIC_ROUTES.map((page) => (
        <Route
          key={page.key}
          path={page.path}
          element={<Suspense fallback={<LoadingPage />}><PublicPages page={page} /></Suspense>}
        />
      ))}
      <Route
        path="/app"
        element={
          <PrivateRoute>
            <Navigate to="/app/dashboard" replace />
          </PrivateRoute>
        }
      />
      {ERP_PAGES.map((page) => (
        <Route
          key={page.key}
          path={page.path}
          element={
            <PrivateRoute>
              <AppShell>
                <PageRenderer page={page} />
              </AppShell>
            </PrivateRoute>
          }
        />
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
