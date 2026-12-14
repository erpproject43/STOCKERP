import { useEffect, useMemo, useState } from "react";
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
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { managerService } from "../../services/managerService.js";
import { WarehouseDashboard } from "../../components/WarehouseResourcePage.jsx";

const COLORS = ["#1e40af", "#0d9488", "#80a5dc", "#b8c8e8"];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <span key={item.dataKey}><i style={{ background: item.color }} />{item.name}: {item.value}k TND</span>)}</div>;
}


export default function DashboardPage() {
  const { user } = useAuth();
  if (user?.role === "Manager") return <ManagerDashboard />;
  if (user?.role === "Warehouse") return <WarehouseDashboard />;
  return <MockDashboard />;
}

function MockDashboard() {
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

function dateRange(period) {
  const now = new Date();
  const firstDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  if (period === "last-month") {
    const lastMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
    return { from: lastMonth.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) };
  }
  if (period === "quarter") {
    const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
    return {
      from: new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1)).toISOString().slice(0, 10),
      to: now.toISOString().slice(0, 10),
    };
  }
  return { from: firstDay.toISOString().slice(0, 10), to: now.toISOString().slice(0, 10) };
}

function ManagerDashboard() {
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [stockAlerts, setStockAlerts] = useState({ outOfStock: [], lowStock: [] });
  const [orders, setOrders] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useToast();
  const range = useMemo(() => dateRange(period), [period]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [dashboard, alerts, orderPage, movementPage] = await Promise.all([
        managerService.dashboard(range),
        managerService.stockAlerts(),
        managerService.list("customerOrders", { page: 1, limit: 4 }),
        managerService.list("stockMovements", { page: 1, limit: 4 }),
      ]);
      setData(dashboard);
      setStockAlerts(alerts);
      setOrders(orderPage.items || []);
      setMovements(movementPage.items || []);
    } catch (requestError) {
      const message = requestError.message || "Impossible de charger le tableau de bord.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      managerService.dashboard(range),
      managerService.stockAlerts(),
      managerService.list("customerOrders", { page: 1, limit: 4 }),
      managerService.list("stockMovements", { page: 1, limit: 4 }),
    ])
      .then(([dashboard, alerts, orderPage, movementPage]) => {
        if (!active) return;
        setData(dashboard);
        setStockAlerts(alerts);
        setOrders(orderPage.items || []);
        setMovements(movementPage.items || []);
      })
      .catch((requestError) => {
        if (!active) return;
        const message = requestError.message || "Impossible de charger le tableau de bord.";
        setError(message);
        notify(message, "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [range, notify]);

  const topProducts = data?.topProducts || [];
  const topProductUnits = topProducts.reduce((sum, product) => sum + Number(product.quantity || 0), 0);
  const pieData = topProducts.map((product) => ({
    name: product.name || product.sku || "Product",
    units: product.quantity,
  }));
  const periodLabel = period === "quarter" ? "This quarter" : period === "last-month" ? "Last month" : "This month";
  const chartData = [{
    month: periodLabel,
    sales: Number(data?.sales?.totalMillis || 0) / 1000000,
    purchases: Number(data?.purchases?.totalMillis || 0) / 1000000,
  }];
  const lowStock = [...(stockAlerts.outOfStock || []), ...(stockAlerts.lowStock || [])];

  return (
    <div className="module-page dashboard-page">
      <div className="page-heading-row dashboard-heading">
        <div><div className="eyebrow">OVERVIEW / {periodLabel.toUpperCase()}</div><h1>Executive Operations Dashboard</h1><p>Live company sales, inventory and operational activity.</p></div>
        <div className="heading-actions"><select className="select-control" aria-label="Dashboard time range" value={period} onChange={(event) => setPeriod(event.target.value)}><option value="month">This month</option><option value="last-month">Last month</option><option value="quarter">This quarter</option></select><Link to="/app/reports" className="button button-secondary">View reports <ArrowRight size={15} /></Link></div>
      </div>
      {loading
        ? <div className="loading-page"><span className="loading-spinner" />Loading live dashboard…</div>
        : error
          ? <div className="empty-state"><strong>Dashboard unavailable</strong><span>{error}</span><button className="button button-secondary button-sm" onClick={load}>Retry</button></div>
          : <>
            <div className="stat-grid dashboard-stats">
              <StatCard label="Total sales" value={formatTnd(Number(data?.sales?.totalMillis || 0) / 1000)} change={`${data?.sales?.count || 0} invoices`} icon={CircleDollarSign} tone="blue" />
              <StatCard label="Purchase orders" value={Number(data?.purchases?.count || 0).toLocaleString()} change={`${formatTnd(Number(data?.purchases?.totalMillis || 0) / 1000)} ordered`} icon={ClipboardList} tone="teal" />
              <StatCard label="Inventory valuation" value={formatTnd(Number(data?.stockValueMillis || 0) / 1000)} change="Weighted-average cost" icon={Boxes} tone="purple" />
              <StatCard label="Outstanding invoices" value={formatTnd(Number(data?.unpaid?.totalMillis || 0) / 1000)} change={`${data?.unpaid?.count || 0} invoices`} icon={Wallet} tone="orange" />
            </div>

            <div className="dashboard-chart-grid">
              <section className="content-card chart-card">
                <div className="card-toolbar"><div><h2>Sales & purchases</h2><span>Totals for {periodLabel.toLowerCase()}, in thousands of TND</span></div></div>
                <div className="chart-legend"><span><i className="legend-blue" />Sales</span><span><i className="legend-teal" />Purchases</span></div>
                <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1e40af" stopOpacity={0.14} /><stop offset="95%" stopColor="#1e40af" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef1f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8791a2", fontSize: 11 }} tickFormatter={(value) => `${value}k`} /><Tooltip content={<ChartTooltip />} /><Area type="monotone" dataKey="sales" name="Sales" stroke="#1e40af" strokeWidth={2.5} fill="url(#salesFill)" /><Area type="monotone" dataKey="purchases" name="Purchases" stroke="#0d9488" strokeWidth={2.5} fill="none" /></AreaChart></ResponsiveContainer></div>
              </section>
              <section className="content-card category-chart-card">
                <div className="card-toolbar"><div><h2>Top products</h2><span>Units sold in selected period</span></div></div>
                <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="units" nameKey="name" innerRadius="66%" outerRadius="88%" paddingAngle={3} stroke="none">{pieData.map((entry, index) => <Cell key={`${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={(value) => `${value} units`} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{topProductUnits.toLocaleString()}</strong><span>Units</span></div></div>
                <div className="category-legend">{pieData.slice(0, 4).map((item, index) => <div key={`${item.name}-${index}`}><span><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}</span><strong>{item.units}</strong></div>)}</div>
              </section>
            </div>

            <div className="dashboard-lower-grid">
              <section className="content-card">
                <div className="card-toolbar"><div><h2>Recent customer orders</h2><span>Latest orders from your customers</span></div><Link className="inline-link" to="/app/sales/orders">View all <ArrowRight size={14} /></Link></div>
                <DataTable columns={[["reference", "Order"], ["customer", "Customer"], ["total", "Total", "currency"], ["status", "Status", "status"]]} rows={orders} />
              </section>
              <section className="content-card">
                <div className="card-toolbar"><div><h2>Low stock alerts</h2><span>Products at or below available stock minimum</span></div><Link className="inline-link" to="/app/inventory/stock">Inventory <ArrowRight size={14} /></Link></div>
                <div className="alert-list">{lowStock.length ? lowStock.slice(0, 6).map((product) => <div className="alert-row" key={product._id}><span className="alert-product-icon"><Package size={17} /></span><span className="alert-product"><strong>{product.name}</strong><small>{product.sku} · Minimum {product.minimum}</small></span><span className="stock-count">{product.available} available</span><StatusBadge value={product.available <= 0 ? "out of stock" : "low stock"} /></div>) : <div className="empty-state"><strong>No stock alerts</strong><span>All active products are above their minimum.</span></div>}</div>
              </section>
            </div>
            <section className="content-card dashboard-movement-card">
              <div className="card-toolbar"><div><h2>Recent stock movements</h2><span>Latest receipts, deliveries, transfers and adjustments</span></div><Link className="inline-link" to="/app/inventory/movements">Movement history <ArrowRight size={14} /></Link></div>
              <DataTable columns={[["reference", "Reference"], ["type", "Type", "status"], ["product", "Product"], ["quantity", "Quantity"], ["warehouse", "Warehouse"], ["date", "Date", "date"]]} rows={movements} />
            </section>
          </>}
    </div>
  );
}

function FileIcon() {
  return <ClipboardList size={16} />;
}
