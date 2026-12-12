import { Link } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Banknote, CircleDollarSign,
  ReceiptText, Wallet,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip,
  XAxis, YAxis,
} from "recharts";
import { InvoicePreviewPage } from "../../components/ResourcePage.jsx";
import ResourcePage from "../../components/ResourcePage.jsx";
import { StatCard } from "../../components/ui.jsx";
import { dashboardSales } from "../../mocks/seedData.js";
import { getMockRecords } from "../../mocks/mockRepository.js";
import { formatTnd } from "../../utils/format.js";

function FinancialOverview() {
  const invoices = getMockRecords("invoices");
  const customerPayments = getMockRecords("customerPayments");
  const supplierPayments = getMockRecords("supplierPayments");
  const receivables = invoices.reduce((sum, item) => sum + Number(item.balance || 0), 0);
  const collected = customerPayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const payables = supplierPayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">FINANCE</div><h1>Financial Overview</h1><p>Keep a clear view of receivables, payments and operating cash flow.</p></div><Link to="/app/reports/aging" className="button button-secondary">Aging report <ArrowRight size={15} /></Link></div>
      <div className="stat-grid">
        <StatCard label="Open receivables" value={formatTnd(receivables)} change={<><ArrowUpRight size={13} />Across {invoices.filter((invoice) => invoice.balance > 0).length} invoices</>} icon={CircleDollarSign} tone="blue" />
        <StatCard label="Collected this month" value={formatTnd(collected)} change={<><ArrowUpRight size={13} />Customer payments</>} icon={Wallet} tone="teal" />
        <StatCard label="Supplier outflow" value={formatTnd(payables)} change={<><ArrowDownRight size={13} />{supplierPayments.length} recorded payments</>} icon={Banknote} tone="orange" />
        <StatCard label="Issued invoices" value={invoices.length} change="Customer billing" icon={ReceiptText} tone="purple" />
      </div>
      <section className="content-card chart-card finance-chart">
        <div className="card-toolbar"><div><h2>Monthly cash inflow vs. supplier outflow</h2><span>Amounts shown in thousands of TND</span></div><select className="select-control"><option>Last 6 months</option><option>This year</option></select></div>
        <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={dashboardSales} barGap={5} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><CartesianGrid stroke="#eef1f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} tickFormatter={(value) => `${value}k`} /><Tooltip formatter={(value) => [`${value}k TND`]} /><Legend /><Bar dataKey="sales" name="Customer inflow" fill="#1e40af" radius={[4, 4, 0, 0]} /><Bar dataKey="purchases" name="Supplier outflow" fill="#0d9488" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </section>
      <div className="quick-links"><Link to="/app/finance/invoices"><ReceiptText size={16} />Manage invoices <ArrowRight size={14} /></Link><Link to="/app/finance/customer-payments"><Wallet size={16} />Record customer payment <ArrowRight size={14} /></Link><Link to="/app/finance/supplier-payments"><Banknote size={16} />Record supplier payment <ArrowRight size={14} /></Link></div>
    </div>
  );
}

export default function FinancePage({ page }) {
  if (page.detailType === "invoice") return <InvoicePreviewPage page={page} />;
  if (page.reportType === "cashflow") return <FinancialOverview />;
  return <ResourcePage page={page} />;
}
