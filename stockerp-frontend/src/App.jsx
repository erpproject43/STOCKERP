import { lazy, Suspense } from "react";
import AppShell from "./layouts/AppShell.jsx";
import NotFound from "./pages/NotFound.jsx";
import { ERP_PAGES, MANAGER_PAGE_KEYS, PUBLIC_ROUTES } from "./routes/pageRegistry.js";
import { useAuth } from "./context/AuthContext.jsx";
import LoadingPage from "./components/LoadingPage.jsx";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

const PublicPages = lazy(() => import("./pages/PublicPages.jsx"));
const AcceptInvitationPage = lazy(() => import("./pages/AcceptInvitationPage.jsx"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage.jsx"));
const InvitationsPage = lazy(() => import("./pages/InvitationsPage.jsx"));
const DashboardPage = lazy(() => import("./modules/dashboard/DashboardPage.jsx"));
const InventoryPage = lazy(() => import("./modules/inventory/InventoryPage.jsx"));
const PurchasingPage = lazy(() => import("./modules/purchasing/PurchasingPage.jsx"));
const SalesPage = lazy(() => import("./modules/sales/SalesPage.jsx"));
const FinancePage = lazy(() => import("./modules/finance/FinancePage.jsx"));
const ReportsPage = lazy(() => import("./modules/reports/ReportsPage.jsx"));
const AdministrationPage = lazy(() => import("./modules/administration/AdministrationPage.jsx"));
const SuperAdminPage = lazy(() => import("./modules/superadmin/SuperAdminPage.jsx"));
function PrivateRoute({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "Admin" && !pathname.startsWith("/app/platform")) {
    return <Navigate to="/app/platform/overview" replace />;
  }
  if (user.role === "Manager" && !ERP_PAGES.some((page) => page.path === pathname && MANAGER_PAGE_KEYS.has(page.key))) {
    return <Navigate to="/app/dashboard" replace />;
  }
  return children;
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

const lazyPage = (element) => <Suspense fallback={<LoadingPage />}>{element}</Suspense>;

export default function App() {
  return (
    <Routes>
      <Route path="/invitation/:token" element={lazyPage(<AcceptInvitationPage />)} />
      <Route path="/reset-password" element={lazyPage(<ResetPasswordPage />)} />
      {PUBLIC_ROUTES.map((page) => (
        <Route key={page.key} path={page.path} element={lazyPage(<PublicPages page={page} />)} />
      ))}
      <Route
        path="/app"
        element={
          <PrivateRoute>
            <Navigate to="/app/dashboard" replace />
          </PrivateRoute>
        }
      />
      <Route
        path="/app/admin/invitations"
        element={
          <PrivateRoute>
            <AppShell>{lazyPage(<InvitationsPage />)}</AppShell>
          </PrivateRoute>
        }
      />
      <Route
  path="/app/platform/:section"
  element={
    <PrivateRoute>
      <AppShell>{lazyPage(<SuperAdminPage />)}</AppShell>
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