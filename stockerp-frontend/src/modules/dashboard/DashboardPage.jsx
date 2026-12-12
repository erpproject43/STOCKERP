import { Link } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, CircleDollarSign,
  ClipboardList, Package, ShoppingCart, Truck, Wallet,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { dashboardCategories, dashboardSales } from "../../mocks/seedData.js";
import { getMockRecords } from "../../mocks/mockRepository.js";
import { DataTable, StatCard, StatusBadge } from "../../components/ui.jsx";
import { formatTnd } from "../../utils/format.js";

const COLORS = ["#1e40af", "#0d9488", "#80a5dc", "#b8c8e8"];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <span key={item.dataKey}><i style={{ background: item.color }} />{item.name}: {item.value}k TND</span>)}</div>;
}

export default function DashboardPage() {
  const products = getMockRecords("products");
  const orders = getMockRecords("customerOrders");
  const invoices = getMockRecords("invoices");
  const movements = getMockRecords("stockMovements");
  const lowStock = products.filter((item) => Number(item.stock) <= Number(item.minimum));
  const unpaid = invoices.reduce((sum, item) => sum + Number(item.balance || 0), 0);

  return (
    <div className="module-page dashboard-page">
      <div className="page-heading-row dashboard-heading">
        <div><div className="eyebrow">OVERVIEW / DECEMBER 2026</div><h1>Executive Operations Dashboard</h1><p>Here is what is happening across your business today.</p></div>
        <div className="heading-actions"><select className="select-control" aria-label="Dashboard time range"><option>This month</option><option>Last month</option><option>This quarter</option></select><Link to="/app/reports" className="button button-secondary">View reports <ArrowRight size={15} /></Link></div>
      </div>
      <div className="stat-grid dashboard-stats">
        <StatCard label="Total sales" value={formatTnd(148520)} change={<><ArrowUpRight size={13} /> 12.8% vs last month</>} icon={CircleDollarSign} tone="blue" />
        <StatCard label="Open customer orders" value={orders.length + 16} change={<><ArrowUpRight size={13} /> 8 ready to ship</>} icon={ClipboardList} tone="teal" />
        <StatCard label="Products in stock" value={products.reduce((sum, item) => sum + Number(item.stock || 0), 0).toLocaleString()} change={<><ArrowDownRight size={13} /> {lowStock.length} need attention</>} icon={Boxes} tone="purple" />
        <StatCard label="Outstanding invoices" value={formatTnd(unpaid)} change={<><ArrowUpRight size={13} /> 6 due this week</>} icon={Wallet} tone="orange" />
      </div>

      <div className="dashboard-chart-grid">
        <section className="content-card chart-card">
          <div className="card-toolbar"><div><h2>Monthly sales & purchases</h2><span>Revenue and purchasing volume, thousands of TND</span></div><button className="select-control">Last 6 months</button></div>
          <div className="chart-legend"><span><i className="legend-blue" />Sales</span><span><i className="legend-teal" />Purchases</span></div>
          <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={dashboardSales} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1e40af" stopOpacity={0.14} /><stop offset="95%" stopColor="#1e40af" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef1f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} tickFormatter={(value) => `${value}k`} /><Tooltip content={<ChartTooltip />} /><Area type="monotone" dataKey="sales" name="Sales" stroke="#1e40af" strokeWidth={2.5} fill="url(#salesFill)" /><Area type="monotone" dataKey="purchases" name="Purchases" stroke="#0d9488" strokeWidth={2.5} fill="none" /></AreaChart></ResponsiveContainer></div>
        </section>
        <section className="content-card category-chart-card">
          <div className="card-toolbar"><div><h2>Sales by category</h2><span>Share of this month's sales</span></div><button className="toolbar-icon" aria-label="More chart options">···</button></div>
          <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={dashboardCategories} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="88%" paddingAngle={3} stroke="none">{dashboardCategories.map((entry, index) => <Cell key={entry.name} fill={COLORS[index]} />)}</Pie><Tooltip formatter={(value) => `${value}%`} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>100%</strong><span>Sales mix</span></div></div>
          <div className="category-legend">{dashboardCategories.map((item, index) => <div key={item.name}><span><i style={{ background: COLORS[index] }} />{item.name}</span><strong>{item.value}%</strong></div>)}</div>
        </section>
      </div>

      <div className="dashboard-lower-grid">
        <section className="content-card">
          <div className="card-toolbar"><div><h2>Recent customer orders</h2><span>Latest activity from your customers</span></div><Link className="inline-link" to="/app/sales/orders">View all <ArrowRight size={14} /></Link></div>
          <DataTable columns={[["id", "Order"], ["customer", "Customer"], ["total", "Total", "currency"], ["status", "Status", "status"]]} rows={orders.slice(0, 4)} />
        </section>
        <section className="content-card">
          <div className="card-toolbar"><div><h2>Low stock alerts</h2><span>Items below their minimum level</span></div><Link className="inline-link" to="/app/inventory/products">Inventory <ArrowRight size={14} /></Link></div>
          <div className="alert-list">{(lowStock.length ? lowStock : products.slice(0, 2)).map((product) => <div className="alert-row" key={product.id}><span className="alert-product-icon"><Package size={17} /></span><span className="alert-product"><strong>{product.name}</strong><small>{product.sku} · Minimum {product.minimum}</small></span><span className="stock-count">{product.stock} left</span><StatusBadge value={Number(product.stock) <= Number(product.minimum) ? "Low stock" : "In stock"} /></div>)}</div>
        </section>
      </div>
      <section className="content-card dashboard-movement-card">
        <div className="card-toolbar"><div><h2>Recent stock movements</h2><span>Latest goods receipts, deliveries and transfers</span></div><Link className="inline-link" to="/app/inventory/movements">Movement history <ArrowRight size={14} /></Link></div>
        <DataTable columns={[["id", "Reference"], ["type", "Type", "status"], ["product", "Product"], ["quantity", "Quantity"], ["warehouse", "Warehouse"], ["date", "Date", "date"]]} rows={movements.slice(0, 4)} />
      </section>
      <div className="quick-links"><Link to="/app/purchasing/orders"><ShoppingCart size={16} />Create purchase order <ArrowRight size={14} /></Link><Link to="/app/sales/quotations"><FileIcon />New customer quotation <ArrowRight size={14} /></Link><Link to="/app/sales/deliveries"><Truck size={16} />Prepare delivery <ArrowRight size={14} /></Link></div>
    </div>
  );
}

function FileIcon() {
  return <ClipboardList size={16} />;
}
