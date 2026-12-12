import { Link } from "react-router-dom";
import { ArrowRight, ChartColumn, CircleDollarSign, Package, TrendingUp } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import ResourcePage from "../../components/ResourcePage.jsx";
import { DataTable, StatCard } from "../../components/ui.jsx";
import { useMockResource } from "../../hooks/useMockResource.js";
import { formatTnd } from "../../utils/format.js";

const reportLinks = [
  { title: "Sales performance", description: "Top customers, orders and products", path: "/app/reports/sales", icon: TrendingUp, tone: "blue" },
  { title: "Inventory valuation", description: "On-hand units, reservations and stock value", path: "/app/reports/inventory", icon: Package, tone: "teal" },
  { title: "Purchases & suppliers", description: "Supplier spend and lead times", path: "/app/reports/purchases", icon: ChartColumn, tone: "purple" },
  { title: "Financial aging", description: "Receivable balances by aging band", path: "/app/reports/aging", icon: CircleDollarSign, tone: "orange" },
];

function ReportsHub({ page }) {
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

export default function ReportsPage({ page }) {
  if (page.reportType === "hub") return <ReportsHub page={page} />;
  return <div className="module-page"><div className="page-heading-row"><div><div className="eyebrow">INSIGHTS / REPORTING</div><h1>{page.title}</h1><p>{page.description}</p></div><button className="button button-secondary" onClick={() => window.print()}>Export report</button></div><ReportChart page={page} /><ResourcePage page={page} compact /></div>;
}
