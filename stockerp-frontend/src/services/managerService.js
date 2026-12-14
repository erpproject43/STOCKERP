import apiClient from "./apiClient.js";

const ROOT = "/manager";
const routes = {
  products: "/products",
  categories: "/categories",
  warehouses: "/warehouses",
  stock: "/stock",
  stockMovements: "/movements",
  stockAdjustments: "/adjustments",
  purchaseOrders: "/purchase-orders",
  goodsReceipts: "/receipts",
  quotations: "/quotations",
  customerOrders: "/orders",
  deliveries: "/deliveries",
  invoices: "/invoices",
  payments: "/payments",
  outstandingInvoices: "/unpaid-invoices",
  salesReports: "/invoices",
  purchasesReports: "/purchase-orders",
  valuationReports: "/stock",
  agingReports: "/unpaid-invoices",
  users: "/users",
};

const millisToTnd = (value) => Number(value || 0) / 1000;
const refName = (value) => value && typeof value === "object"
  ? value.name || value.reference || "—"
  : "—";
const activeStatus = (value) => value ? "active" : "inactive";
const withStatus = (record) => ({ ...record, status: record.status || activeStatus(record.active) });

function normalize(resource, document) {
  if (resource === "users") {
    return {
      _id: document._id,
      name: document.name,
      email: document.email,
      phone: document.phone || "",
      role: document.role,
      active: Boolean(document.active),
      status: activeStatus(document.active),
      createdAt: document.createdAt,
    };
  }
  if (resource === "products") {
    return {
      ...document,
      category: refName(document.categoryId),
      purchase: millisToTnd(document.purchaseCostMillis),
      selling: millisToTnd(document.sellingPriceMillis),
      status: activeStatus(document.active),
    };
  }
  if (resource === "categories") return { ...withStatus(document), parent: refName(document.parentId) };
  if (resource === "warehouses") return withStatus(document);
  if (resource === "stock") {
    return {
      ...document,
      product: refName(document.productId),
      sku: document.productId?.sku || "—",
      warehouse: refName(document.warehouseId),
      available: document.available ?? document.onHand - document.reserved,
      averageCost: millisToTnd(document.averageCostMillis),
      stockValue: millisToTnd(document.onHand * document.averageCostMillis),
    };
  }
  if (resource === "stockMovements") {
    return {
      ...document,
      date: document.createdAt,
      product: refName(document.productId),
      warehouse: refName(document.warehouseId),
      responsible: refName(document.actorId),
      source: document.sourceType || document.note || "—",
    };
  }
  if (resource === "stockAdjustments") {
    return {
      ...document,
      product: refName(document.productId),
      warehouse: refName(document.warehouseId),
      requestedByName: refName(document.requestedBy),
      date: document.createdAt,
    };
  }
  if (resource === "purchaseOrders" || resource === "purchasesReports") {
    return {
      ...document,
      supplier: refName(document.supplierId),
      warehouse: refName(document.warehouseId),
      date: document.createdAt,
      total: millisToTnd(document.totalMillis),
      expectedDeliveryDate: document.expectedDeliveryDate,
    };
  }
  if (resource === "goodsReceipts") {
    return {
      ...document,
      purchaseOrder: refName(document.purchaseOrderId),
      supplier: refName(document.supplierId),
      warehouse: refName(document.warehouseId),
      received: document.validatedAt || document.createdAt,
      quantity: (document.lines || []).reduce((total, line) => total + Number(line.quantity || 0), 0),
    };
  }
  if (resource === "quotations" || resource === "customerOrders" || resource === "salesReports") {
    return {
      ...document,
      customer: refName(document.customerId),
      date: document.issueDate || document.createdAt,
      issued: document.issueDate || document.createdAt,
      total: millisToTnd(document.totalMillis),
      revenue: millisToTnd(document.totalMillis),
      sales: millisToTnd(document.totalMillis),
      units: (document.lines || []).reduce((total, line) => total + Number(line.quantity || 0), 0),
    };
  }
  if (resource === "deliveries") {
    return {
      ...document,
      order: refName(document.orderId),
      customer: refName(document.customerId),
      warehouse: refName(document.warehouseId),
      date: document.validatedAt || document.createdAt,
      responsible: document.responsible || "—",
    };
  }
  if (["invoices", "outstandingInvoices", "agingReports"].includes(resource)) {
    return {
      ...document,
      customer: refName(document.customerId),
      issued: document.issueDate,
      due: document.dueDate,
      total: millisToTnd(document.totalMillis),
      paid: millisToTnd(document.paidMillis),
      balance: millisToTnd(document.balanceMillis),
    };
  }
  if (resource === "payments") {
    return {
      ...document,
      customer: refName(document.customerId),
      supplier: refName(document.supplierId),
      invoice: refName(document.invoiceId),
      payableReference: document.payableReference || "—",
      amount: millisToTnd(document.amountMillis),
      date: document.paidAt,
    };
  }
  if (resource === "valuationReports") return normalize("stock", document);
  return document;
}

function toPayload(resource, values) {
  if (resource === "products") {
    return {
      name: values.name,
      sku: values.sku,
      categoryId: values.categoryId,
      purchaseCostMillis: values.purchase === "" || values.purchase === undefined ? undefined : Math.round(Number(values.purchase) * 1000),
      sellingPriceMillis: values.selling === "" || values.selling === undefined ? undefined : Math.round(Number(values.selling) * 1000),
      minimum: values.minimum === "" || values.minimum === undefined ? undefined : Number(values.minimum),
    };
  }
  if (resource === "categories") return { name: values.name, code: values.code, parentId: values.parentId || null };
  if (resource === "warehouses") {
    return {
      name: values.name,
      code: values.code || undefined,
      city: values.city || undefined,
      manager: values.manager || undefined,
      capacity: values.capacity === "" || values.capacity === undefined ? undefined : Number(values.capacity),
    };
  }
  if (resource === "stockAdjustments") {
    return {
      productId: values.productId,
      warehouseId: values.warehouseId,
      quantity: Number(values.quantity),
      reason: values.reason,
    };
  }
  if (resource === "users") return { name: values.name, phone: values.phone || "", role: values.role };
  throw new Error(`Manager resource "${resource}" is read-only.`);
}

const cleanPayload = (payload) => Object.fromEntries(
  Object.entries(payload).filter(([, value]) => value !== undefined),
);

async function get(path, params) {
  const { data } = await apiClient.get(`${ROOT}${path}`, { params });
  return data;
}

async function mutate(method, path, body) {
  const { data } = await apiClient[method](`${ROOT}${path}`, body);
  return data;
}

export const managerService = {
  async list(resource, params = {}) {
    const path = routes[resource];
    if (!path) throw new Error(`Manager resource "${resource}" is not configured.`);
    const query = { page: 1, limit: 7, ...params };
    if (["products", "categories", "warehouses", "users"].includes(resource) && query.status) {
      query.active = query.status === "active" ? "true" : "false";
      delete query.status;
    }
    const result = await get(path, query);
    return {
      ...result,
      // DataTable identifie les lignes par "id"
      items: (result.items || []).map((item) => ({ ...normalize(resource, item), id: item._id })),
    };
  },
  async create(resource, values) {
    const path = routes[resource];
    if (!path) throw new Error(`Manager resource "${resource}" cannot be created.`);
    const result = await mutate("post", path, cleanPayload(toPayload(resource, values)));
    return normalize(resource, result);
  },
  async update(resource, id, values) {
    if (!["products", "categories", "warehouses", "users"].includes(resource)) {
      throw new Error(`Manager resource "${resource}" cannot be updated.`);
    }
    const result = await mutate("patch", `${routes[resource]}/${encodeURIComponent(id)}`, cleanPayload(toPayload(resource, values)));
    return normalize(resource, result);
  },
  async setUserActive(id, active) {
    const result = await mutate("patch", `/users/${encodeURIComponent(id)}/status`, { active });
    return normalize("users", result);
  },
  resetUserAccess(id) {
    return mutate("post", `/users/${encodeURIComponent(id)}/reset-access`, {});
  },
  async reviewAdjustment(id, action) {
    const result = await mutate("post", `/adjustments/${encodeURIComponent(id)}/${action}`, {});
    return normalize("stockAdjustments", result);
  },
  async stockAlerts() {
    return get("/stock/alerts");
  },
  async dashboard(params) {
    return get("/dashboard", params);
  },
  async company() {
    return get("/company");
  },
  async updateCompany(values) {
    return mutate("patch", "/company", values);
  },
  async updateSettings(values) {
    return mutate("patch", "/company/settings", values);
  },
  async exportReport(type, params = {}) {
    const { data } = await apiClient.get(`${ROOT}/export/${type}`, {
      params,
      responseType: "blob",
    });
    return data;
  },
};
