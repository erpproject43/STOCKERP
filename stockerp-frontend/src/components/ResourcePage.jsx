import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowDownToLine, ArrowRight, Check, ChevronDown, Eye, FilePlus2,
  Plus, Printer, Search, Trash2,
} from "lucide-react";
import { useMockResource } from "../hooks/useMockResource.js";
import { useERPResource } from "../hooks/useERPResource.js";
import { getManagerPageConfig } from "../config/managerPageConfig.js";
import { managerService } from "../services/managerService.js";
import { useAuth } from "../context/AuthContext.jsx";
import WarehouseResourcePage from "./WarehouseResourcePage.jsx";
import {
  createMockRecord,
  getMockRecords,
  updateMockRecord,
} from "../mocks/mockRepository.js";
import { Button, DataTable, FormField, Modal, Pagination, StatCard, StatusBadge } from "./ui.jsx";
import { useToast } from "../context/ToastContext.jsx";
import InvitationsPage from "../pages/InvitationsPage.jsx";
import { formatTnd } from "../utils/format.js";

const today = () => new Date().toISOString().slice(0, 10);
const ACTION_LABELS = {
  purchase: "Send to receipts",
  receipt: "Confirm & update stock",
  quotation: "Convert to order",
  order: "Reserve stock",
  delivery: "Confirm delivery",
  transfer: "Complete transfer",
  count: "Approve reconciliation",
  invoice: "Record payment",
  customerPayment: "Payment applied",
};
const MANAGER_EMPLOYEE_ROLES = ["Accountant", "Sales", "Warehouse", "Purchase"];

function rowIdentifier(page, row) {
  if (page.key === "customers") return `/app/sales/customers/${encodeURIComponent(row.id)}`;
  if (page.key === "suppliers") return `/app/purchasing/suppliers/${encodeURIComponent(row.id)}`;
  if (page.key === "invoices") return `/app/finance/invoice-preview?invoice=${encodeURIComponent(row.id)}`;
  return null;
}

function ResourceForm({ fields, initialValues, onSubmit, onCancel, submitLabel }) {
  const [values, setValues] = useState(initialValues || {});
  const [errors, setErrors] = useState({});
  const change = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };
  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    fields.forEach((field) => {
      if (field.required !== false && !String(values[field.name] ?? "").trim()) {
        nextErrors[field.name] = `${field.label} is required.`;
      }
      if (field.type === "number" && !field.allowNegative && values[field.name] !== "" && Number(values[field.name]) < 0) {
        nextErrors[field.name] = `${field.label} cannot be negative.`;
      }
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const normalized = { ...values };
    fields.forEach((field) => {
      if (field.type === "number" && normalized[field.name] !== "") normalized[field.name] = Number(normalized[field.name]);
    });
    onSubmit(normalized);
  };
  return (
    <form className="resource-form" onSubmit={submit} noValidate>
      <div className="form-grid">
        {fields.map((field) => (
          <FormField
            key={field.name}
            field={field}
            value={values[field.name]}
            onChange={change}
            error={errors[field.name]}
          />
        ))}
      </div>
      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit"><Check size={16} />{submitLabel}</Button>
      </div>
    </form>
  );
}

function buildNewRecord(page, values) {
  const record = { ...values, status: "Active" };
  if (["purchaseOrders", "quotations", "customerOrders", "invoices"].includes(page.dataKey)) record.date = today();
  if (page.workflow === "purchase") record.status = "Pending approval";
  if (page.workflow === "receipt") {
    record.received = today();
    record.status = "Pending validation";
  }
  if (page.workflow === "quotation") record.status = "Draft";
  if (page.workflow === "order") {
    record.date = today();
    record.reservation = "Not reserved";
    record.status = "Processing";
  }
  if (page.workflow === "delivery") {
    record.date = today();
    record.status = "Preparing";
  }
  if (page.workflow === "transfer") {
    record.date = today();
    record.status = "Pending";
  }
  if (page.workflow === "count") {
    record.counted = 0;
    record.status = "Scheduled";
  }
  if (page.workflow === "invoice") {
    record.issued = today();
    record.paid = 0;
    record.balance = Number(record.total || 0);
    record.status = "Unpaid";
  }
  if (page.dataKey === "customers") {
    record.orders = 0;
    record.totalSales = 0;
    record.balance = Number(record.balance || 0);
  }
  if (page.dataKey === "suppliers") {
    record.orders = 0;
    record.totalPurchased = 0;
    record.balance = Number(record.balance || 0);
  }
  return record;
}

function updateProductStock(productName, delta, reference, movementType) {
  const products = getMockRecords("products");
  const product = products.find((item) => item.name.toLowerCase().includes(String(productName || "").toLowerCase()));
  if (product) {
    updateMockRecord("products", product.id, { stock: Math.max(0, Number(product.stock || 0) + delta) });
  }
  createMockRecord("stockMovements", {
    date: today(),
    type: movementType,
    product: productName || product?.name || "Inventory item",
    quantity: delta > 0 ? `+${delta}` : String(delta),
    source: reference,
    warehouse: "Tunis Central",
    responsible: "Mehdi Ben Ali",
  }, "MOV");
}

function recalculateInvoiceBalance(invoiceId) {
  const invoice = getMockRecords("invoices").find((item) => item.id === invoiceId);
  if (!invoice) return;
  const paid = getMockRecords("customerPayments")
    .filter((payment) => payment.invoice === invoiceId)
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const balance = Math.max(0, Number(invoice.total || 0) - paid);
  updateMockRecord("invoices", invoiceId, {
    paid,
    balance,
    status: balance === 0 ? "Paid" : paid > 0 ? "Partially paid" : "Unpaid",
  });
  const customer = getMockRecords("customers").find((item) => item.name === invoice.customer);
  if (customer) {
    const customerBalance = getMockRecords("invoices")
      .filter((item) => item.customer === invoice.customer)
      .reduce((sum, item) => sum + Number(item.balance || 0), 0);
    updateMockRecord("customers", customer.id, { balance: customerBalance });
  }
}

function adjustSupplierBalance(supplierName, amount) {
  const supplier = getMockRecords("suppliers").find((item) => item.name === supplierName);
  if (supplier) {
    updateMockRecord("suppliers", supplier.id, {
      balance: Math.max(0, Number(supplier.balance || 0) + amount),
    });
  }
}

function performWorkflow(page, row, notify, navigate, updateCurrentRecord) {
  if (page.workflow === "quotation") {
    if (row.status === "Draft") {
      updateCurrentRecord(row.id, { status: "Sent" });
      notify(`Quotation ${row.id} marked as sent.`);
      return;
    }
    if (row.status === "Sent") {
      updateCurrentRecord(row.id, { status: "Accepted" });
      notify(`Quotation ${row.id} accepted.`);
      return;
    }
    const order = createMockRecord("customerOrders", {
      customer: row.customer,
      date: today(),
      total: row.total,
      reservation: "Not reserved",
      status: "Processing",
      quotation: row.id,
      product: row.product || "Disjoncteur 16A Schneider",
      quantity: Number(row.quantity || 1),
    }, "CMD");
    updateCurrentRecord(row.id, { status: "Converted" });
    notify(`Quotation converted to order ${order.id}.`);
    return;
  }
  if (page.workflow === "receipt") {
    updateCurrentRecord(row.id, { status: "Stock updated" });
    const purchaseOrder = getMockRecords("purchaseOrders").find((item) => item.id === row.purchaseOrder);
    const quantity = Number(row.quantity || purchaseOrder?.quantity || 1);
    updateProductStock(row.product || purchaseOrder?.product || "Tube PVC Ø110 (4m)", quantity, row.purchaseOrder || row.id, "Goods receipt");
    notify(`Receipt ${row.id} confirmed and stock increased by ${quantity}.`);
    return;
  }
  if (page.workflow === "order") {
    updateCurrentRecord(row.id, { reservation: "Reserved", status: "Ready to deliver" });
    notify(`Stock reservation confirmed for ${row.id}.`);
    return;
  }
  if (page.workflow === "delivery") {
    updateCurrentRecord(row.id, { status: "Delivered" });
    const order = getMockRecords("customerOrders").find((item) => item.id === row.order);
    const quantity = Number(row.quantity || order?.quantity || 1);
    updateProductStock(row.product || order?.product || "Disjoncteur 16A Schneider", -quantity, row.order || row.id, "Delivery");
    notify(`Delivery ${row.id} confirmed and ${quantity} units deducted from stock.`);
    return;
  }
  if (page.workflow === "transfer") {
    updateCurrentRecord(row.id, { status: "Completed" });
    updateProductStock(row.product, -Number(row.quantity || 0), row.id, "Transfer");
    notify(`Transfer ${row.id} completed.`);
    return;
  }
  if (page.workflow === "count") {
    updateCurrentRecord(row.id, { counted: row.items, status: "Reconciled" });
    notify(`Inventory count ${row.id} reconciled.`);
    return;
  }
  if (page.workflow === "purchase") {
    navigate(`/app/purchasing/receipts?order=${encodeURIComponent(row.id)}`);
    return;
  }
  if (page.workflow === "invoice") {
    navigate(`/app/finance/customer-payments?invoice=${encodeURIComponent(row.id)}`);
  }
}

export default function ResourcePage(props) {
  const { user } = useAuth();
  // key : remet à zéro la recherche et la pagination en changeant de page
  if (user?.role === "Manager") return <ManagerResourcePage key={props.page.key} {...props} />;
  if (user?.role === "Warehouse") return <WarehouseResourcePage key={props.page.key} {...props} />;
  return <MockResourcePage {...props} />;
}

function ManagerResourcePage({ page, compact = false }) {
  const config = getManagerPageConfig(page.key);
  const { notify } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [choices, setChoices] = useState({ categories: [], products: [], warehouses: [] });
  const pageSize = 7;
  const params = {
    page: pageNumber,
    limit: pageSize,
    ...(config?.searchable && search.trim() ? { search: search.trim() } : {}),
    ...(config?.statuses && statusFilter ? { status: statusFilter } : {}),
  };
  const { records, pagination, loading, error, create, update, refresh } = useERPResource(page.dataKey, params);

  useEffect(() => {
    const needed = new Set((config?.fields || []).map((field) => field.name));
    const needsCategories = needed.has("categoryId") || needed.has("parentId");
    const needsProducts = needed.has("productId");
    const needsWarehouses = needed.has("warehouseId");
    if (!needsCategories && !needsProducts && !needsWarehouses) return undefined;
    let active = true;
    const fetchChoices = async () => {
      try {
        const [categories, products, warehouses] = await Promise.all([
          needsCategories ? managerService.list("categories", { page: 1, limit: 100 }) : null,
          needsProducts ? managerService.list("products", { page: 1, limit: 100 }) : null,
          needsWarehouses ? managerService.list("warehouses", { page: 1, limit: 100 }) : null,
        ]);
        if (active) setChoices((current) => ({
          categories: categories?.items || current.categories,
          products: products?.items || current.products,
          warehouses: warehouses?.items || current.warehouses,
        }));
      } catch (requestError) {
        if (active) notify(requestError.message || "Impossible de charger les choix du formulaire.", "error");
      }
    };
    fetchChoices();
    return () => { active = false; };
  }, [config, notify]);

  const managerFields = (config?.fields || []).map((field) => {
    if (field.name === "categoryId") return {
      ...field,
      options: choices.categories.map((item) => ({ value: item._id, label: item.name })),
    };
    if (field.name === "parentId") return {
      ...field,
      required: false,
      options: choices.categories.map((item) => ({ value: item._id, label: item.name })),
    };
    if (field.name === "productId") return {
      ...field,
      options: choices.products.map((item) => ({ value: item._id, label: `${item.name} (${item.sku})` })),
    };
    if (field.name === "warehouseId") return {
      ...field,
      options: choices.warehouses.map((item) => ({ value: item._id, label: item.name })),
    };
    return field;
  });

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (record) => {
    const values = page.key === "products"
      ? {
        name: record.name,
        sku: record.sku,
        categoryId: record.categoryId?._id || record.categoryId,
        purchase: record.purchase,
        selling: record.selling,
        minimum: record.minimum,
      }
      : page.key === "categories"
        ? { name: record.name, code: record.code, parentId: record.parentId?._id || record.parentId || "" }
        : page.key === "warehouses"
          ? { name: record.name, code: record.code || "", city: record.city || "", manager: record.manager || "", capacity: record.capacity ?? "" }
          : { name: record.name, phone: record.phone || "", role: record.role };
    setEditing({ ...record, formValues: values });
    setFormOpen(true);
  };
  const save = async (values) => {
    const result = editing
      ? await update(editing._id, values)
      : await create(values, page.prefix);
    if (!result) return;
    notify(`${editing ? "Modifications enregistrées pour" : "Élément créé"} ${result.reference || result.name || result._id}.`);
    setFormOpen(false);
    setEditing(null);
  };
  const runAdjustmentAction = async (record, action) => {
    try {
      await managerService.reviewAdjustment(record._id, action);
      notify(action === "approve" ? "Ajustement approuvé et appliqué." : "Ajustement rejeté.");
      await refresh();
    } catch (requestError) {
      notify(requestError.message || "L'ajustement n'a pas pu être traité.", "error");
    }
  };
  const runUserAction = async (record, action) => {
    try {
      if (action === "reset") {
        await managerService.resetUserAccess(record._id);
        notify("La réinitialisation d'accès a été demandée.");
      } else {
        await managerService.setUserActive(record._id, action === "activate");
        notify(action === "activate" ? "Compte activé." : "Compte désactivé.");
      }
      await refresh();
    } catch (requestError) {
      notify(requestError.message || "L'action sur l'utilisateur a échoué.", "error");
    }
  };
  const exportCsv = async () => {
    const exportType = {
      salesReports: "sales",
      purchasesReports: "purchases",
      outstandingInvoices: "unpaid",
      financialAging: "unpaid",
    }[page.key];
    if (exportType) {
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
      return;
    }
    const columns = config?.columns || [];
    const csv = [
      columns.map(([, label]) => `"${label.replaceAll('"', '""')}"`).join(","),
      ...records.map((record) => columns.map(([key]) => {
        const value = key.split(".").reduce((current, part) => current?.[part], record);
        return `"${String(value ?? "").replaceAll('"', '""')}"`;
      }).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${page.key}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify("CSV de la page actuelle téléchargé.", "info");
  };

  const columns = config?.columns || page.columns || [];
  const amountColumn = columns.find(([, , type]) => type === "currency")?.[0];
  const pageValue = amountColumn
    ? records.reduce((sum, record) => sum + Number(record[amountColumn] || 0), 0)
    : null;
  const pages = Math.max(1, Math.ceil((pagination.total || 0) / pageSize));
  const statusOptions = config?.statuses || [];
  const rowActions = config?.adjustmentActions
    ? (record) => record.status === "pending" && (
      <>
        <button className="text-action" onClick={() => runAdjustmentAction(record, "approve")}>Approve</button>
        <button className="text-action text-danger" onClick={() => runAdjustmentAction(record, "reject")}>Reject</button>
      </>
    )
    : config?.userActions
      ? (record) => MANAGER_EMPLOYEE_ROLES.includes(record.role) && (
        <>
          <button className="text-action" onClick={() => openEdit(record)}>Edit</button>
          <button className="text-action" onClick={() => runUserAction(record, record.active ? "deactivate" : "activate")}>{record.active ? "Deactivate" : "Activate"}</button>
          <button className="text-action" onClick={() => runUserAction(record, "reset")}>Reset access</button>
        </>
      )
      : undefined;

  return (
    <div className="module-page">
      {!compact && <div className="page-heading-row">
        <div>
          <div className="eyebrow">{page.family === "inventory" ? "INVENTORY" : page.family.toUpperCase()}</div>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        <div className="heading-actions">
          {columns.length > 0 && <Button variant="secondary" onClick={exportCsv}><ArrowDownToLine size={16} />Export CSV</Button>}
          {config?.canCreate && page.key !== "usersRoles" && <Button onClick={openNew}><Plus size={17} />{page.primaryAction || "Add record"}</Button>}
        </div>
      </div>}
      {!compact && <div className="stat-grid stat-grid-compact">
        <StatCard label="Total records" value={(pagination.total || 0).toLocaleString()} icon={FilePlus2} tone="blue" />
        <StatCard label="Current page" value={records.length.toLocaleString()} icon={Eye} tone="teal" />
        {amountColumn && <StatCard label="Value on this page" value={formatTnd(pageValue)} icon={ArrowDownToLine} tone="navy" />}
      </div>}

      <section className="content-card">
        <div className="card-toolbar">
          <div><h2>{page.key === "outstandingInvoices" ? "Open receivables" : page.title}</h2><span>{pagination.total || 0} records</span></div>
          <div className="toolbar-controls">
            {config?.searchable && <label className="table-search"><Search size={16} /><input placeholder={page.searchPlaceholder || `Search ${page.title.toLowerCase()}...`} value={search} onChange={(event) => { setSearch(event.target.value); setPageNumber(1); }} /></label>}
            {statusOptions.length > 0 && <label className="filter-select"><select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPageNumber(1); }}><option value="">All statuses</option>{statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}</select><ChevronDown size={14} /></label>}
            <button className="toolbar-icon" aria-label="Print table" onClick={() => window.print()}><Printer size={16} /></button>
          </div>
        </div>
        {loading
          ? <div className="loading-page"><span className="loading-spinner" />Loading live data…</div>
          : error
            ? <div className="empty-state"><strong>Data could not be loaded</strong><span>{error}</span><Button variant="secondary" size="sm" onClick={refresh}>Retry</Button></div>
            : <DataTable
              columns={columns}
              rows={records}
              onEdit={config?.canUpdate && !config?.userActions ? openEdit : undefined}
              rowActions={rowActions}
            />}
        <Pagination page={pageNumber} pages={pages} onChange={setPageNumber} />
      </section>

      {page.key === "usersRoles" && <InvitationsPage embedded />}

      <Modal
        open={formOpen}
        title={editing ? "Edit record" : page.primaryAction || "Add record"}
        description={`Enter the details to ${editing ? "update" : "create"} this record.`}
        onClose={() => setFormOpen(false)}
      >
        <ResourceForm
          fields={managerFields}
          initialValues={editing?.formValues || {}}
          onSubmit={save}
          onCancel={() => setFormOpen(false)}
          submitLabel={editing ? "Save changes" : page.primaryAction || "Save"}
        />
      </Modal>
    </div>
  );
}

function MockResourcePage({ page, compact = false }) {
  const { records, create, update, remove } = useMockResource(page.dataKey);
  const { notify } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const pageSize = 7;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((row) => {
      if (page.key === "outstandingInvoices" && Number(row.balance ?? row.total - (row.paid || 0)) <= 0) return false;
      const matchesSearch = !query || Object.values(row).some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchesStatus = !statusFilter || String(row.status || "").toLowerCase() === statusFilter.toLowerCase();
      const targetInvoice = params.get("invoice");
      const matchesInvoice = page.key !== "customerPayments" || !targetInvoice || row.invoice === targetInvoice;
      const targetOrder = params.get("order");
      const matchesOrder = page.key !== "goodsReceipts" || !targetOrder || row.purchaseOrder === targetOrder;
      return matchesSearch && matchesStatus && matchesInvoice && matchesOrder;
    });
  }, [records, search, statusFilter, page, params]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(pageNumber, pages);
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const statusOptions = [...new Set(records.map((row) => row.status).filter(Boolean))];
  const amountColumn = page.columns?.find(([, , type]) => type === "currency")?.[0];
  const totalAmount = amountColumn
    ? records.reduce((sum, record) => sum + Number(record[amountColumn] || 0), 0)
    : page.key === "products"
      ? records.reduce((sum, record) => sum + Number(record.selling || 0) * Number(record.stock || 0), 0)
      : page.key === "customers"
        ? records.reduce((sum, record) => sum + Number(record.totalSales || 0), 0)
        : page.key === "suppliers"
          ? records.reduce((sum, record) => sum + Number(record.totalPurchased || 0), 0)
          : records.reduce((sum, record) => sum + Number(record.total || record.amount || 0), 0);
  const visibleStats = [
    { label: "Total records", value: records.length.toLocaleString(), tone: "blue" },
    { label: "Showing", value: filtered.length.toLocaleString(), tone: "teal" },
    { label: amountColumn || ["products", "customers", "suppliers"].includes(page.key) ? "Total value" : "Total amount", value: totalAmount ? formatTnd(totalAmount) : "—", tone: "navy" },
  ];

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setFormOpen(true);
  };
  const save = (values) => {
    if (page.workflow === "customerPayment") {
      const invoice = getMockRecords("invoices").find((item) => item.id === values.invoice);
      if (!invoice) {
        notify("Select a valid customer invoice before recording payment.", "error");
        return;
      }
      const balance = Number(invoice.balance ?? Number(invoice.total || 0) - Number(invoice.paid || 0));
      const amount = Number(values.amount || 0);
      const availableBalance = balance + (editing?.invoice === values.invoice ? Number(editing.amount || 0) : 0);
      if (amount <= 0 || amount > availableBalance) {
        notify(`Enter a payment greater than zero and no more than the remaining balance (${formatTnd(balance)}).`, "error");
        return;
      }
    }
    if (editing) {
      update(editing.id, values);
      if (page.dataKey === "customerPayments") {
        recalculateInvoiceBalance(editing.invoice);
        recalculateInvoiceBalance(values.invoice);
      }
      if (page.dataKey === "supplierPayments") {
        adjustSupplierBalance(editing.supplier, Number(editing.amount || 0));
        adjustSupplierBalance(values.supplier, -Number(values.amount || 0));
      }
      notify(`${page.title.replace(/s$/, "")} updated.`);
    } else {
      const created = create(buildNewRecord(page, values), page.prefix);
      if (page.workflow === "customerPayment") {
        recalculateInvoiceBalance(values.invoice);
      }
      if (page.workflow === "invoice") recalculateInvoiceBalance(created.id);
      if (page.dataKey === "supplierPayments") {
        adjustSupplierBalance(values.supplier, -Number(values.amount || 0));
      }
      notify(`${created.id} created successfully.`);
    }
    setFormOpen(false);
    setEditing(null);
  };
  const confirmDelete = () => {
    if (page.dataKey === "customerPayments") recalculateInvoiceBalance(deleting.invoice);
    if (page.dataKey === "supplierPayments") adjustSupplierBalance(deleting.supplier, Number(deleting.amount || 0));
    remove(deleting.id);
    if (page.dataKey === "customerPayments") recalculateInvoiceBalance(deleting.invoice);
    notify(`${deleting.id} deleted.`);
    setDeleting(null);
  };
  const recordAction = (row) => {
    if (page.workflow === "quotation" && row.status === "Converted") return <span className="row-action-complete"><Check size={13} />Converted</span>;
    if (page.workflow === "receipt" && row.status === "Stock updated") return <span className="row-action-complete"><Check size={13} />Stock updated</span>;
    if (page.workflow === "order" && row.reservation === "Reserved") return <span className="row-action-complete"><Check size={13} />Reserved</span>;
    if (page.workflow === "delivery" && row.status === "Delivered") return <span className="row-action-complete"><Check size={13} />Delivered</span>;
    if (page.workflow === "transfer" && row.status === "Completed") return <span className="row-action-complete"><Check size={13} />Completed</span>;
    if (page.workflow === "count" && row.status === "Reconciled") return <span className="row-action-complete"><Check size={13} />Reconciled</span>;
    if (page.workflow === "customerPayment") return <span className="row-action-complete"><Check size={13} />Applied</span>;
    if (!page.workflow) return null;
    const actionLabel = page.workflow === "quotation"
      ? row.status === "Draft" ? "Mark as sent" : row.status === "Sent" ? "Mark accepted" : ACTION_LABELS.quotation
      : ACTION_LABELS[page.workflow];
    return <button className="text-action" onClick={() => performWorkflow(page, row, notify, navigate, update)}>{actionLabel} <ArrowRight size={13} /></button>;
  };
  const rowActions = (row) => (
    <>
      {rowIdentifier(page, row) && <button className="icon-button table-icon-button" aria-label="View details" onClick={() => navigate(rowIdentifier(page, row))}><Eye size={15} /></button>}
      {recordAction(row)}
    </>
  );
  const exportCsv = () => {
    const columns = page.columns || [];
    const csv = [
      columns.map(([, label]) => `"${label.replaceAll('"', '""')}"`).join(","),
      ...filtered.map((row) => columns.map(([key]) => `"${String(row[key] ?? "").replaceAll('"', '""')}"`).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${page.key}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("CSV export downloaded.", "info");
  };

  return (
    <div className="module-page">
      {!compact && <div className="page-heading-row">
        <div>
          <div className="eyebrow">{page.family === "inventory" ? "INVENTORY" : page.family.toUpperCase()}</div>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        <div className="heading-actions">
          {page.columns && <Button variant="secondary" onClick={exportCsv}><ArrowDownToLine size={16} />Export CSV</Button>}
          {page.primaryAction && <Button onClick={openNew}><Plus size={17} />{page.primaryAction}</Button>}
        </div>
      </div>}

      {!compact && <div className="stat-grid stat-grid-compact">
        {visibleStats.map((stat, index) => <StatCard key={stat.label} {...stat} icon={[FilePlus2, Eye, ArrowDownToLine][index]} />)}
      </div>}

      {page.dataKey === "invoices" && page.key === "outstandingInvoices" && (
        <div className="inline-notice"><span>Outstanding balance</span><strong>{formatTnd(records.reduce((sum, row) => sum + Number(row.balance || 0), 0))}</strong><Link to="/app/finance/customer-payments">Record payment <ArrowRight size={14} /></Link></div>
      )}
      {page.workflow === "purchase" && <div className="workflow-banner"><span className="workflow-step done">1 <b>Supplier</b></span><i /><span className="workflow-step current">2 <b>Purchase order</b></span><i /><span className="workflow-step">3 <b>Goods receipt</b></span><i /><span className="workflow-step">4 <b>Stock increase</b></span></div>}
      {page.workflow === "quotation" && <div className="workflow-banner"><span className="workflow-step current">1 <b>Quotation</b></span><i /><span className="workflow-step">2 <b>Customer order</b></span><i /><span className="workflow-step">3 <b>Reserve stock</b></span><i /><span className="workflow-step">4 <b>Delivery & invoice</b></span></div>}

      <section className="content-card">
        <div className="card-toolbar">
          <div><h2>{page.key === "outstandingInvoices" ? "Open receivables" : page.title}</h2><span>{filtered.length} records</span></div>
          <div className="toolbar-controls">
            <label className="table-search"><Search size={16} /><input placeholder={page.searchPlaceholder || `Search ${page.title.toLowerCase()}...`} value={search} onChange={(event) => { setSearch(event.target.value); setPageNumber(1); }} /></label>
            {statusOptions.length > 1 && <label className="filter-select"><select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPageNumber(1); }}><option value="">All statuses</option>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={14} /></label>}
            <button className="toolbar-icon" aria-label="Print table" onClick={() => window.print()}><Printer size={16} /></button>
          </div>
        </div>
        <DataTable
          columns={page.columns || []}
          rows={rows}
          onEdit={page.fields ? openEdit : undefined}
          onDelete={page.fields ? setDeleting : undefined}
          onRowClick={["customers", "suppliers", "invoices"].includes(page.key) ? (row) => navigate(rowIdentifier(page, row)) : undefined}
          rowActions={page.fields || page.workflow || ["customers", "suppliers", "invoices"].includes(page.key) ? rowActions : undefined}
        />
        <Pagination page={currentPage} pages={pages} onChange={setPageNumber} />
      </section>

      <Modal
        open={formOpen}
        title={editing ? "Edit record" : page.primaryAction || "Add record"}
        description={`Enter the details to ${editing ? "update" : "create"} this record.`}
        onClose={() => setFormOpen(false)}
      >
        <ResourceForm
          fields={page.fields || []}
          initialValues={editing || {}}
          onSubmit={save}
          onCancel={() => setFormOpen(false)}
          submitLabel={editing ? "Save changes" : page.primaryAction || "Save"}
        />
      </Modal>
      <Modal open={Boolean(deleting)} title="Delete record?" description="This action cannot be undone." onClose={() => setDeleting(null)}
        footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="danger" onClick={confirmDelete}><Trash2 size={15} />Delete record</Button></>}>
        <div className="confirm-copy"><span className="confirm-icon"><Trash2 size={20} /></span><p>Delete <strong>{deleting?.id}</strong> from this workspace?</p></div>
      </Modal>
    </div>
  );
}

export function RecordDetailsPage({ page }) {
  const { supplierId, customerId } = useParams();
  const { records } = useMockResource(page.dataKey);
  const navigate = useNavigate();
  const id = supplierId || customerId;
  const record = records.find((item) => item.id === id) || records[0];
  const customer = page.detailType === "customer";
  const relatedOrders = getMockRecords(customer ? "customerOrders" : "purchaseOrders").filter((item) => item[customer ? "customer" : "supplier"] === record?.name);
  const paymentKey = customer ? "customerPayments" : "supplierPayments";
  const payments = getMockRecords(paymentKey).filter((item) => item[customer ? "customer" : "supplier"] === record?.name);
  const { notify } = useToast();
  if (!record) return <div className="empty-state"><strong>Record not found</strong><Link to={customer ? "/app/sales/customers" : "/app/purchasing/suppliers"}>Return to directory</Link></div>;

  return (
    <div className="module-page">
      <div className="page-heading-row detail-heading">
        <div><div className="eyebrow">{customer ? "CUSTOMER PROFILE" : "SUPPLIER PROFILE"}</div><h1>{record.name}</h1><p>{record.city}, Tunisia · {record.email}</p></div>
        <div className="heading-actions"><Button variant="secondary" onClick={() => navigate(customer ? "/app/sales/customers" : "/app/purchasing/suppliers")}>Back to directory</Button><Button onClick={() => notify("Profile edit is available from the directory table.", "info")}>Edit profile</Button></div>
      </div>
      <div className="detail-profile-card">
        <div className="detail-person"><span className="detail-avatar">{record.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}</span><div><h2>{record.name}</h2><p>{record.contact} · {record.phone}</p><StatusBadge value={record.status} /></div></div>
        <div className="detail-profile-meta"><span>Company ID<strong>{record.id}</strong></span><span>City<strong>{record.city}</strong></span><span>Email<strong>{record.email}</strong></span></div>
      </div>
      <div className="stat-grid">
        <StatCard label={customer ? "Orders" : "Purchase orders"} value={record.orders || relatedOrders.length} icon={FilePlus2} tone="blue" />
        <StatCard label={customer ? "Lifetime sales" : "Total purchased"} value={formatTnd(customer ? record.totalSales : record.totalPurchased)} icon={ArrowDownToLine} tone="teal" />
        <StatCard label="Outstanding balance" value={formatTnd(record.balance)} icon={Eye} tone="navy" />
      </div>
      <div className="detail-grid">
        <section className="content-card">
          <div className="card-toolbar"><div><h2>{customer ? "Recent customer orders" : "Recent purchase orders"}</h2><span>Related activity</span></div><Link className="inline-link" to={customer ? "/app/sales/orders" : "/app/purchasing/orders"}>View all <ArrowRight size={14} /></Link></div>
          <DataTable columns={customer ? [["id", "Order"], ["date", "Date", "date"], ["total", "Total", "currency"], ["status", "Status", "status"]] : [["id", "Purchase order"], ["date", "Date", "date"], ["total", "Total", "currency"], ["status", "Status", "status"]]} rows={relatedOrders.slice(0, 4)} />
        </section>
        <section className="content-card">
          <div className="card-toolbar"><div><h2>Payment history</h2><span>{payments.length} payments</span></div></div>
          <DataTable columns={[["id", "Reference"], [customer ? "invoice" : "reference", customer ? "Invoice" : "Purchase ref"], ["date", "Date", "date"], ["amount", "Amount", "currency"]]} rows={payments.slice(0, 4)} />
          <Link className="card-bottom-link" to={customer ? "/app/finance/customer-payments" : "/app/finance/supplier-payments"}>Open payment history <ArrowRight size={14} /></Link>
        </section>
      </div>
    </div>
  );
}

export function InvoicePreviewPage({ page }) {
  const [params] = useSearchParams();
  const invoices = getMockRecords(page.dataKey);
  const invoice = invoices.find((item) => item.id === params.get("invoice")) || invoices[0];
  const customer = getMockRecords("customers").find((item) => item.name === invoice?.customer);
  const { notify } = useToast();
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">CUSTOMER INVOICING</div><h1>Invoice preview</h1><p>Review and print a customer invoice.</p></div><div className="heading-actions"><Button variant="secondary" onClick={() => window.print()}><Printer size={16} />Print invoice</Button><Button onClick={() => notify("Invoice PDF export is ready in the API integration phase.", "info")}><ArrowDownToLine size={16} />Export PDF</Button></div></div>
      <article className="invoice-paper">
        <div className="invoice-top"><div><span className="brand-mark">S</span><h2>STOCKERP</h2><p>Carthage Distribution SARL<br />Zone Industrielle Charguia I, Tunis<br />Tax ID 1482910/A/M/000</p></div><div className="invoice-caption"><span>SALES DOCUMENT</span><h1>INVOICE</h1><strong>{invoice?.id}</strong><StatusBadge value={invoice?.status} /></div></div>
        <div className="invoice-parties"><div><span>INVOICE TO</span><strong>{invoice?.customer}</strong><p>{customer?.city || "Tunisia"}<br />{customer?.email || "accounts@customer.tn"}<br />{customer?.phone || "+216 70 000 000"}</p></div><div><span>ISSUED</span><strong>{invoice?.issued}</strong><span>DUE DATE</span><strong>{invoice?.due}</strong></div></div>
        <div className="invoice-lines"><table className="data-table"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody><tr><td>Industrial supplies - customer order</td><td>1</td><td>{formatTnd(invoice?.total)}</td><td>{formatTnd(invoice?.total)}</td></tr></tbody></table></div>
        <div className="invoice-total"><div><span>Subtotal</span><strong>{formatTnd(invoice?.total)}</strong><span>VAT included</span><strong>As per company settings</strong><span>Amount paid</span><strong>{formatTnd(invoice?.paid)}</strong></div><div className="invoice-due"><span>AMOUNT DUE</span><strong>{formatTnd(invoice?.balance ?? invoice?.total)}</strong></div></div>
        <div className="invoice-note"><strong>Payment terms</strong><span>Please include the invoice reference with your payment. Thank you for your business.</span></div>
      </article>
    </div>
  );
}
