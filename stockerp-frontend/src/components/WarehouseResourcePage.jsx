import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Package, Plus, Search } from "lucide-react";
import { Button, DataTable, FormField, Modal, Pagination, StatCard, StatusBadge } from "./ui.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { warehouseService } from "../services/warehouseService.js";
import { resolveResource, warehousePageConfig } from "../config/warehousePageConfig.js";

const PAGE_SIZE = 7;
const signed = (n) => (n > 0 ? `+${n}` : String(n));

/* ---------- hooks ---------- */

function useList(resource, params) {
  const [state, setState] = useState({ records: [], total: 0, loading: true, error: "" });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(params);
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: "" }));
    warehouseService.list(resource, params).then(
      (result) => active && setState({
        records: result.items,
        total: result.total ?? result.pagination?.total ?? result.items.length,
        loading: false,
        error: "",
      }),
      (e) => active && setState((s) => ({ ...s, loading: false, error: e.message || "Request failed" })),
    );
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, key, tick]);
  return { ...state, refresh: () => setTick((t) => t + 1) };
}

// exécute une action, affiche un Toast, bloque le double clic
function useSubmit() {
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (action, success) => {
    setBusy(true);
    try {
      const result = await action();
      notify(typeof success === "function" ? success(result) : success);
      return true;
    } catch (error) {
      notify(error.response?.status === 409 || error.status === 409
        ? `${error.message}. Refresh and try again.`
        : error.message || "The action failed.", "error");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return [busy, run];
}

function ActionButton({ action, success, onDone, children }) {
  const [busy, run] = useSubmit();
  return (
    <button className="text-action" disabled={busy} onClick={async () => { if (await run(action, success)) onDone?.(); }}>
      {busy ? "Working…" : children}
    </button>
  );
}

/* ---------- liste paginée côté serveur ---------- */

function ListCard({ resource, title, columns, searchable, filters = [], rowActions }) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [values, setValues] = useState({});
  const [pageNumber, setPageNumber] = useState(1);
  useEffect(() => { const t = setTimeout(() => setTerm(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const { records, total, loading, error, refresh } = useList(resource, {
    page: pageNumber,
    limit: PAGE_SIZE,
    ...(searchable && term ? { search: term } : {}),
    ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)),
  });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="content-card">
      <div className="card-toolbar">
        <div><h2>{title}</h2><span>{total} records</span></div>
        <div className="toolbar-controls">
          {searchable && <label className="table-search"><Search size={16} /><input placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={(e) => { setSearch(e.target.value); setPageNumber(1); }} /></label>}
          {filters.map((f) => (
            <label key={f.name} className="filter-select">
              <select aria-label={f.label} value={values[f.name] ?? ""} onChange={(e) => { setValues((v) => ({ ...v, [f.name]: e.target.value })); setPageNumber(1); }}>
                <option value="">{f.label}</option>
                {f.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          ))}
        </div>
      </div>
      {loading
        ? <div className="loading-page"><span className="loading-spinner" />Loading live data…</div>
        : error
          ? <div className="empty-state"><strong>Data could not be loaded</strong><span>{error}</span><Button variant="secondary" size="sm" onClick={refresh}>Retry</Button></div>
          : <DataTable columns={columns} rows={records} rowActions={rowActions ? (row) => rowActions(row, refresh) : undefined} />}
      <Pagination page={pageNumber} pages={pages} onChange={setPageNumber} />
    </section>
  );
}

/* ---------- modales ---------- */

function LocationsModal({ product, onClose }) {
  const [rows, setRows] = useState(null);
  const { notify } = useToast();
  useEffect(() => {
    warehouseService.locations(product._id).then(setRows, (e) => { notify(e.message, "error"); onClose(); });
  }, [product._id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal open title={product.name} description="Quantities by warehouse" onClose={onClose}>
      {rows
        ? <DataTable columns={[["warehouse", "Warehouse"], ["onHand", "On hand"], ["reserved", "Reserved"], ["available", "Available"]]} rows={rows} />
        : <div className="loading-page"><span className="loading-spinner" />Loading…</div>}
    </Modal>
  );
}

// saisie des quantités reçues / préparées pour un document source
function FlowModal({ config, resource, source, onClose, onDone }) {
  const { notify } = useToast();
  const [busy, run] = useSubmit();
  const [rows, setRows] = useState(() => source.lines.map((l) => ({
    lineId: l.lineId, name: l.product?.name, sku: l.product?.sku, remaining: l.remaining, onHand: l.onHand,
    quantity: String(l.remaining), extra: "", note: "",
  })));
  const set = (i, patch) => setRows((all) => all.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = async () => {
    const lines = rows.map((r) => ({
      lineId: r.lineId,
      quantity: Number(r.quantity || 0),
      ...(r.extra !== "" && { [config.extraKey]: Number(r.extra) }),
      ...(r.note.trim() && { note: r.note.trim() }),
    }));
    if (lines.some((l) => !(l.quantity >= 0) || (l[config.extraKey] ?? 0) < 0)) {
      notify("Quantities cannot be negative.", "error");
      return;
    }
    const ok = await run(
      () => warehouseService.createDocument(resource, { [config.idKey]: source._id, lines }),
      config.createdMessage,
    );
    if (ok) onDone();
  };

  return (
    <Modal open title={`${config.action} ${source.reference}`} description={`${config.partyLabel}: ${source[config.partyKey]}`} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={busy} onClick={submit}>{busy ? "Saving…" : "Save as draft"}</Button></>}>
      <table className="data-table">
        <thead>
          <tr><th>Product</th><th>Remaining</th>{rows[0]?.onHand !== undefined && <th>On hand</th>}<th>{config.qtyLabel}</th><th>{config.extraLabel}</th><th>Note</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.lineId}>
              <td>{r.name}<br /><small>{r.sku}</small></td>
              <td>{r.remaining}</td>
              {r.onHand !== undefined && <td>{r.onHand}</td>}
              <td><input type="number" min="0" value={r.quantity} onChange={(e) => set(i, { quantity: e.target.value })} aria-label={`${config.qtyLabel} ${r.name}`} /></td>
              <td><input type="number" min="0" value={r.extra} onChange={(e) => set(i, { extra: e.target.value })} aria-label={`${config.extraLabel} ${r.name}`} /></td>
              <td><input maxLength={500} value={r.note} onChange={(e) => set(i, { note: e.target.value })} aria-label={`Note ${r.name}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}

function useChoices() {
  const [choices, setChoices] = useState({ warehouses: [], products: [] });
  const { notify } = useToast();
  useEffect(() => {
    Promise.all([
      warehouseService.list("warehouses", { page: 1, limit: 100 }),
      warehouseService.list("products", { page: 1, limit: 100 }),
    ]).then(
      ([w, p]) => setChoices({ warehouses: w.items, products: p.items }),
      (e) => notify(e.message || "Could not load the form choices.", "error"),
    );
  }, [notify]);
  return choices;
}

const warehouseOptions = (list) => list.map((w) => ({ value: w._id, label: w.name }));
const productOptions = (list) => list.map((p) => ({ value: p._id, label: `${p.name} (${p.sku})` }));

function TransferModal({ onClose, onDone }) {
  const { notify } = useToast();
  const [busy, run] = useSubmit();
  const { warehouses, products } = useChoices();
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [lines, setLines] = useState([{ productId: "", quantity: "" }]);
  const set = (i, patch) => setLines((all) => all.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const submit = async () => {
    if (!source || !destination || source === destination) return notify("Choose two different warehouses.", "error");
    if (lines.some((l) => !l.productId || !(Number(l.quantity) > 0))) return notify("Each line needs a product and a quantity above 0.", "error");
    const ok = await run(() => warehouseService.createTransfer({
      sourceWarehouseId: source,
      destinationWarehouseId: destination,
      lines: lines.map((l) => ({ productId: l.productId, quantity: Number(l.quantity) })),
    }), "Transfer saved as draft.");
    if (ok) onDone();
  };

  return (
    <Modal open title="New transfer" description="Move stock between two warehouses." onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={busy} onClick={submit}>{busy ? "Saving…" : "Save as draft"}</Button></>}>
      <div className="form-grid">
        <FormField field={{ name: "source", label: "From warehouse", type: "select", options: warehouseOptions(warehouses) }} value={source} onChange={(e) => setSource(e.target.value)} />
        <FormField field={{ name: "destination", label: "To warehouse", type: "select", options: warehouseOptions(warehouses) }} value={destination} onChange={(e) => setDestination(e.target.value)} />
      </div>
      {lines.map((l, i) => (
        <div className="form-grid" key={i}>
          <FormField field={{ name: `product${i}`, label: "Product", type: "select", options: productOptions(products) }} value={l.productId} onChange={(e) => set(i, { productId: e.target.value })} />
          <FormField field={{ name: `quantity${i}`, label: "Quantity", type: "number" }} value={l.quantity} onChange={(e) => set(i, { quantity: e.target.value })} />
          {lines.length > 1 && <Button variant="secondary" onClick={() => setLines((all) => all.filter((_, j) => j !== i))}>Remove line</Button>}
        </div>
      ))}
      <Button variant="secondary" onClick={() => setLines((all) => [...all, { productId: "", quantity: "" }])}><Plus size={15} />Add line</Button>
    </Modal>
  );
}

function StartCountModal({ onClose, onDone }) {
  const { notify } = useToast();
  const [busy, run] = useSubmit();
  const { warehouses, products } = useChoices();
  const [warehouseId, setWarehouseId] = useState("");
  const [productIds, setProductIds] = useState([]);

  const submit = async () => {
    if (!warehouseId) return notify("Select a warehouse.", "error");
    const ok = await run(
      () => warehouseService.startCount({ warehouseId, ...(productIds.length ? { productIds } : {}) }),
      "Inventory count started.",
    );
    if (ok) onDone();
  };
  return (
    <Modal open title="Start inventory count" description="Leave products empty to count everything in stock in this warehouse." onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={busy} onClick={submit}>{busy ? "Starting…" : "Start count"}</Button></>}>
      <div className="form-grid">
        <FormField field={{ name: "warehouseId", label: "Warehouse", type: "select", options: warehouseOptions(warehouses) }} value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} />
        <label className="form-field">
          <span>Products (optional)</span>
          <select multiple size={6} value={productIds} onChange={(e) => setProductIds([...e.target.selectedOptions].map((o) => o.value))}>
            {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>)}
          </select>
        </label>
      </div>
    </Modal>
  );
}

function CountModal({ id, onClose, onDone }) {
  const { notify } = useToast();
  const [busy, run] = useSubmit();
  const [count, setCount] = useState(null);
  const [values, setValues] = useState({});
  useEffect(() => {
    warehouseService.getCount(id).then((data) => {
      setCount(data);
      setValues(Object.fromEntries(data.lines.map((l) => [l.productId._id, l.counted ?? ""])));
    }, (e) => { notify(e.message, "error"); onClose(); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const draft = count?.status === "draft";
  const lines = () => Object.entries(values).filter(([, v]) => v !== "").map(([productId, v]) => ({ productId, counted: Number(v) }));
  const save = () => run(() => warehouseService.saveCount(id, lines()), "Counts saved.");
  const submit = async () => {
    const ok = await run(async () => {
      await warehouseService.saveCount(id, lines());
      return warehouseService.submitCount(id);
    }, (r) => `${r.submittedAdjustments} adjustment(s) sent to the Manager for validation.`);
    if (ok) onDone();
  };

  return (
    <Modal open title={count ? `Count ${count.reference}` : "Inventory count"} description="Enter the counted quantity on every line, then submit the differences to the Manager." onClose={onClose}
      footer={draft
        ? <><Button variant="secondary" disabled={busy} onClick={save}>Save counts</Button><Button disabled={busy} onClick={submit}>Submit to Manager</Button></>
        : <Button variant="secondary" onClick={onClose}>Close</Button>}>
      {!count
        ? <div className="loading-page"><span className="loading-spinner" />Loading…</div>
        : (
          <table className="data-table">
            <thead><tr><th>Product</th><th>Expected</th><th>Counted</th><th>Difference</th></tr></thead>
            <tbody>
              {count.lines.map((l) => {
                const key = l.productId._id;
                const counted = values[key];
                const diff = counted === "" || counted === undefined ? "" : signed(Number(counted) - l.expected);
                return (
                  <tr key={key}>
                    <td>{l.productId.name}<br /><small>{l.productId.sku}</small></td>
                    <td>{l.expected}</td>
                    <td>{draft
                      ? <input type="number" min="0" value={counted ?? ""} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} aria-label={`Counted ${l.productId.name}`} />
                      : l.counted}</td>
                    <td>{draft ? diff : l.difference === null ? "" : signed(l.difference)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
    </Modal>
  );
}

/* ---------- page ---------- */

export default function WarehouseResourcePage({ page }) {
  const resource = resolveResource(page);
  const config = warehousePageConfig[resource];
  const [version, setVersion] = useState(0); // change la clé des listes pour les recharger
  const [flowSource, setFlowSource] = useState(null);
  const [locationsOf, setLocationsOf] = useState(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [countId, setCountId] = useState(null);
  const refreshAll = () => {
    setFlowSource(null); setTransferOpen(false); setStartOpen(false); setCountId(null);
    setVersion((v) => v + 1);
  };

  if (!config) {
    return <div className="empty-state"><strong>Not available for your role</strong><span>This page is not part of the Warehouse workspace.</span></div>;
  }

  const rowActions = config.locations
    ? (row) => <button className="text-action" onClick={() => setLocationsOf(row)}>Locations <ArrowRight size={13} /></button>
    : config.kind === "flow"
      ? (row, reload) => row.status === "draft" && (
        <ActionButton action={() => warehouseService.validateDocument(resource, row._id)} success={config.validatedMessage} onDone={reload}>{config.validateLabel}</ActionButton>
      )
      : config.kind === "transfers"
        ? (row, reload) => row.status === "draft" && (
          <>
            <ActionButton action={() => warehouseService.confirmTransfer(row._id)} success="Transfer confirmed. Stock moved." onDone={reload}>Confirm</ActionButton>
            <ActionButton action={() => warehouseService.cancelTransfer(row._id)} success="Transfer cancelled." onDone={reload}>Cancel</ActionButton>
          </>
        )
        : config.kind === "counts"
          ? (row) => <button className="text-action" onClick={() => setCountId(row._id)}>{row.status === "draft" ? "Enter counts" : "View"} <ArrowRight size={13} /></button>
          : undefined;

  return (
    <div className="module-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">{page.family === "inventory" ? "INVENTORY" : String(page.family || "warehouse").toUpperCase()}</div>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        <div className="heading-actions">
          {config.kind === "transfers" && <Button onClick={() => setTransferOpen(true)}><Plus size={17} />{config.primaryAction}</Button>}
          {config.kind === "counts" && <Button onClick={() => setStartOpen(true)}><Plus size={17} />{config.primaryAction}</Button>}
        </div>
      </div>

      {config.kind === "flow" && (
        <ListCard key={`source-${version}`} resource={config.source.resource} title={config.source.title}
          columns={[["reference", "Reference"], [config.source.partyKey, config.source.partyLabel], ["warehouse", "Warehouse"], ["status", "Status", "status"], ["remaining", "Units remaining"]]}
          rowActions={(row) => <button className="text-action" onClick={() => setFlowSource(row)}>{config.source.action} <ArrowRight size={13} /></button>} />
      )}
      <ListCard key={`${resource}-${version}`} resource={resource} title={page.title} columns={config.columns}
        searchable={config.searchable} filters={config.filters} rowActions={rowActions} />

      {locationsOf && <LocationsModal product={locationsOf} onClose={() => setLocationsOf(null)} />}
      {flowSource && <FlowModal config={config.source} resource={resource} source={flowSource} onClose={() => setFlowSource(null)} onDone={refreshAll} />}
      {transferOpen && <TransferModal onClose={() => setTransferOpen(false)} onDone={refreshAll} />}
      {startOpen && <StartCountModal onClose={() => setStartOpen(false)} onDone={refreshAll} />}
      {countId && <CountModal id={countId} onClose={() => setCountId(null)} onDone={refreshAll} />}
    </div>
  );
}

/* ---------- Dashboard Warehouse ---------- */

export function WarehouseDashboard() {
  const { notify } = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      warehouseService.stockAlerts(),
      warehouseService.list("stockMovements", { page: 1, limit: 5 }),
      warehouseService.list("receiptsToReceive", { page: 1, limit: 1 }),
      warehouseService.list("ordersToDeliver", { page: 1, limit: 1 }),
    ]).then(
      ([alerts, movements, toReceive, toDeliver]) => setData({
        alerts, movements: movements.items,
        toReceive: toReceive.total ?? 0, toDeliver: toDeliver.total ?? 0,
      }),
      (e) => { setError(e.message || "Dashboard unavailable"); notify(e.message, "error"); },
    );
  }, [notify]);

  if (error) return <div className="empty-state"><strong>Dashboard unavailable</strong><span>{error}</span></div>;
  if (!data) return <div className="loading-page"><span className="loading-spinner" />Loading live dashboard…</div>;
  const alerts = [...data.alerts.outOfStock, ...data.alerts.lowStock];

  return (
    <div className="module-page dashboard-page">
      <div className="page-heading-row dashboard-heading">
        <div><div className="eyebrow">OVERVIEW</div><h1>Warehouse Dashboard</h1><p>What needs to be received, prepared and checked today.</p></div>
      </div>
      <div className="stat-grid dashboard-stats">
        <StatCard label="Orders to receive" value={data.toReceive.toLocaleString()} icon={Package} tone="blue" />
        <StatCard label="Orders to prepare" value={data.toDeliver.toLocaleString()} icon={Package} tone="teal" />
        <StatCard label="Out of stock" value={data.alerts.outOfStock.length.toLocaleString()} icon={Package} tone="orange" />
        <StatCard label="Below minimum" value={data.alerts.lowStock.length.toLocaleString()} icon={Package} tone="purple" />
      </div>
      <div className="dashboard-lower-grid">
        <section className="content-card">
          <div className="card-toolbar"><div><h2>Stock alerts</h2><span>Products out of stock or below their minimum</span></div><Link className="inline-link" to="/app/inventory/stock">Stock levels <ArrowRight size={14} /></Link></div>
          <div className="alert-list">
            {alerts.length ? alerts.slice(0, 6).map((p) => (
              <div className="alert-row" key={p._id}>
                <span className="alert-product-icon"><Package size={17} /></span>
                <span className="alert-product"><strong>{p.name}</strong><small>{p.sku} · Minimum {p.minimum}</small></span>
                <span className="stock-count">{p.available} available</span>
                <StatusBadge value={p.available <= 0 ? "out of stock" : "low stock"} />
              </div>
            )) : <div className="empty-state"><strong>No stock alerts</strong><span>All active products are above their minimum.</span></div>}
          </div>
        </section>
        <section className="content-card">
          <div className="card-toolbar"><div><h2>Recent movements</h2><span>Latest stock entries and exits</span></div><Link className="inline-link" to="/app/inventory/movements">History <ArrowRight size={14} /></Link></div>
          <DataTable columns={[["reference", "Reference"], ["type", "Type", "status"], ["product", "Product"], ["quantity", "Quantity"], ["date", "Date", "date"]]} rows={data.movements} />
        </section>
      </div>
    </div>
  );
}
