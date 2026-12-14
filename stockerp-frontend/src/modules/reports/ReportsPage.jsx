import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChartColumn, CircleDollarSign, Package, TrendingUp } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import ResourcePage from "../../components/ResourcePage.jsx";
import { DataTable, StatCard } from "../../components/ui.jsx";
import { useMockResource } from "../../hooks/useMockResource.js";
import { useERPResource } from "../../hooks/useERPResource.js";
import { formatTnd } from "../../utils/format.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { managerService } from "../../services/managerService.js";

const reportLinks = [
  { title: "Sales performance", description: "Invoice totals, customers and sold units", path: "/app/reports/sales", icon: TrendingUp, tone: "blue" },
  { title: "Inventory valuation", description: "On-hand units, reservations and stock value", path: "/app/reports/inventory", icon: Package, tone: "teal" },
  { title: "Purchases & suppliers", description: "Purchase orders, supplier and order totals", path: "/app/reports/purchases", icon: ChartColumn, tone: "purple" },
  { title: "Financial aging", description: "Open invoice balances and due dates", path: "/app/reports/aging", icon: CircleDollarSign, tone: "orange" },
];

function ReportsHub({ page }) {
  const { user } = useAuth();
  return user?.role === "Manager" ? <ManagerReportsHub page={page} /> : <MockReportsHub page={page} />;
}

function MockReportsHub({ page }) {
  const { records } = useMockResource("reports");
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">INSIGHTS</div><h1>{page.title}</h1><p>{page.description}</p></div><button className="button button-secondary" onClick={() => window.print()}>Export report list</button></div>
      <div className="report-card-grid">{reportLinks.map((item) => { const Icon = item.icon; return <Link key={item.path} to={item.path} className="report-link-card"><span className={`stat-icon stat-${item.tone}`}><Icon size={19} /></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ArrowRight size={16} /></Link>; })}</div>
      <div className="stat-grid">
        <StatCard label="Reports available" value="12" change="Across 4 business areas" icon={ChartColumn} tone="blue" />
        <StatCard label="Last generated" value="Today" change="Monthly sales summary" icon={TrendingUp} tone="teal" />
        <StatCard label="Data coverage" value="6 months" change="From July to December" icon={Package} tone="navy" />
      </div>
      <section className="content-card"><div className="card-toolbar"><div><h2>Recent report snapshots</h2><span>Saved reports from your workspace</span></div><button className="button button-secondary button-sm" onClick={() => window.print()}>Export list</button></div><DataTable columns={[["name", "Report name"], ["module", "Module"], ["period", "Period"], ["generated", "Generated on", "date"], ["status", "Status", "status"]]} rows={records} rowActions={(row) => <button className="text-action" onClick={() => window.print()}>Export <ArrowRight size={13} /></button>} /></section>
    </div>
  );
}

function ReportChart({ page }) {
  const { user } = useAuth();
  return user?.role === "Manager" ? <ManagerReportChart page={page} /> : <MockReportChart page={page} />;
}

function MockReportChart({ page }) {
  const { records } = useMockResource(page.dataKey);
  if (!records.length || ["financialAging", "salesReports"].includes(page.key)) return null;
  const key = page.key === "purchasesReports" ? "spend" : "stockValue";
  const data = records.map((record) => ({ name: record.supplier || record.category, value: Number(record[key] || 0) }));
  return (
    <section className="content-card report-chart-card">
      <div className="card-toolbar"><div><h2>{page.key === "purchasesReports" ? "Spend by supplier" : "Stock value by category"}</h2><span>Current reporting period · TND</span></div></div>
      <div className="chart-area report-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ left: 0, right: 10, top: 8, bottom: 0 }}><CartesianGrid stroke="#eef1f5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000)}k`} /><Tooltip formatter={(value) => formatTnd(value)} /><Bar dataKey="value" name="TND" radius={[5, 5, 0, 0]}>{data.map((item, index) => <Cell key={`${item.name}-${index}`} fill={index % 2 ? "#0d9488" : "#1e40af"} />)}</Bar></BarChart></ResponsiveContainer></div>
    </section>
  );
}

function ManagerReportsHub({ page }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useToast();
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setDashboard(await managerService.dashboard({}));
    } catch (requestError) {
      const message = requestError.message || "Impossible de charger les indicateurs des rapports.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let active = true;
    managerService.dashboard({})
      .then((result) => { if (active) setDashboard(result); })
      .catch((requestError) => {
        if (!active) return;
        const message = requestError.message || "Impossible de charger les indicateurs des rapports.";
        setError(message);
        notify(message, "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">INSIGHTS</div><h1>{page.title}</h1><p>{page.description}</p></div><button className="button button-secondary" onClick={() => window.print()}>Print report list</button></div>
      <div className="report-card-grid">{reportLinks.map((item) => { const Icon = item.icon; return <Link key={item.path} to={item.path} className="report-link-card"><span className={`stat-icon stat-${item.tone}`}><Icon size={19} /></span><span><strong>{item.title}</strong><small>{item.description}</small></span><ArrowRight size={16} /></Link>; })}</div>
      {loading
        ? <div className="loading-page"><span className="loading-spinner" />Loading live report indicators…</div>
        : error
          ? <div className="empty-state"><strong>Report indicators unavailable</strong><span>{error}</span><button className="button button-secondary button-sm" onClick={load}>Retry</button></div>
          : <div className="stat-grid">
            <StatCard label="Recorded sales" value={formatTnd(Number(dashboard?.sales?.totalMillis || 0) / 1000)} change={`${dashboard?.sales?.count || 0} invoices`} icon={TrendingUp} tone="blue" />
            <StatCard label="Recorded purchases" value={formatTnd(Number(dashboard?.purchases?.totalMillis || 0) / 1000)} change={`${dashboard?.purchases?.count || 0} purchase orders`} icon={ChartColumn} tone="teal" />
            <StatCard label="Outstanding receivables" value={formatTnd(Number(dashboard?.unpaid?.totalMillis || 0) / 1000)} change={`${dashboard?.unpaid?.count || 0} invoices`} icon={CircleDollarSign} tone="navy" />
          </div>}
      <section className="content-card"><div className="card-toolbar"><div><h2>Available live reports</h2><span>Generated from current company records</span></div></div><DataTable columns={[["title", "Report"], ["description", "Coverage"], ["path", "Open"]]} rows={reportLinks.map((item) => ({ _id: item.path, title: item.title, description: item.description, path: item.path }))} rowActions={(row) => <Link className="text-action" to={row.path}>Open <ArrowRight size={13} /></Link>} /></section>
    </div>
  );
}

function ManagerReportChart({ page }) {
  const { records, loading, error, refresh } = useERPResource(page.dataKey, { page: 1, limit: 7 });
  if (loading) return <div className="loading-page"><span className="loading-spinner" />Loading report data…</div>;
  if (error) return <div className="empty-state"><strong>Report chart unavailable</strong><span>{error}</span><button className="button button-secondary button-sm" onClick={refresh}>Retry</button></div>;
  if (!records.length || ["financialAging", "salesReports"].includes(page.key)) return null;
  const valueKey = page.key === "purchasesReports" ? "total" : "stockValue";
  const grouped = new Map();
  for (const record of records) {
    const name = record.supplier || record.product || record.category || record.reference;
    grouped.set(name, (grouped.get(name) || 0) + Number(record[valueKey] || 0));
  }
  const data = [...grouped].map(([name, value]) => ({ name, value }));
  return (
    <section className="content-card report-chart-card">
      <div className="card-toolbar"><div><h2>{page.key === "purchasesReports" ? "Purchase value by supplier" : "Stock value by product"}</h2><span>Current page · TND</span></div></div>
      <div className="chart-area report-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ left: 0, right: 10, top: 8, bottom: 0 }}><CartesianGrid stroke="#eef1f5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000)}k`} /><Tooltip formatter={(value) => formatTnd(value)} /><Bar dataKey="value" name="TND" radius={[5, 5, 0, 0]}>{data.map((item, index) => <Cell key={`${item.name}-${index}`} fill={index % 2 ? "#0d9488" : "#1e40af"} />)}</Bar></BarChart></ResponsiveContainer></div>
    </section>
  );
}

function ReportExportButton({ page }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const exportType = {
    salesReports: "sales",
    purchasesReports: "purchases",
    financialAging: "unpaid",
  }[page.key];
  const exportReport = async () => {
    if (user?.role !== "Manager" || !exportType) {
      window.print();
      return;
    }
    try {
      const blob = await managerService.exportReport(exportType);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${exportType}.csv`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (requestError) {
      notify(requestError.message || "L'export n'a pas pu être téléchargé.", "error");
    }
  };
  return <button className="button button-secondary" onClick={exportReport}>{user?.role === "Manager" && exportType ? "Export CSV" : "Print report"}</button>;
}

export default function ReportsPage({ page }) {
  if (page.reportType === "hub") return <ReportsHub page={page} />;
  return <div className="module-page"><div className="page-heading-row"><div><div className="eyebrow">INSIGHTS / REPORTING</div><h1>{page.title}</h1><p>{page.description}</p></div><ReportExportButton page={page} /></div><ReportChart page={page} /><ResourcePage page={page} compact /></div>;
}
