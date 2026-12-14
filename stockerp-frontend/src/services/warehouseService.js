import apiClient from "./apiClient.js";

// ⚠️ ROOT : préfixe de montage de warehouse.routes.js (comme "/manager" pour le Manager)
const ROOT = "/warehouse";
const routes = {
  products: "/products",
  categories: "/categories",
  warehouses: "/warehouses",
  stock: "/stock",
  reservations: "/reservations",
  stockMovements: "/movements",
  receiptsToReceive: "/purchase-orders", // commandes fournisseurs à recevoir
  goodsReceipts: "/receipts",
  ordersToDeliver: "/orders-to-deliver", // commandes clients à préparer
  deliveries: "/deliveries",
  transfers: "/transfers",
  counts: "/counts",
  myAdjustments: "/adjustments", // lecture seule : créés par la soumission d'un inventaire
};

const refName = (value) => value && typeof value === "object"
  ? value.name || value.reference || "—"
  : "—";
const activeStatus = (value) => value ? "active" : "inactive";
const withStatus = (record) => ({ ...record, status: record.status || activeStatus(record.active) });
const sumRemaining = (document) => (document.lines || []).reduce((total, line) => total + Number(line.remaining || 0), 0);

// aucun prix : le backend les retire pour le magasinier
function normalize(resource, document) {
  if (resource === "products") {
    return { ...document, category: refName(document.categoryId), status: activeStatus(document.active) };
  }
  if (resource === "categories" || resource === "warehouses") return withStatus(document);
  if (resource === "stock" || resource === "reservations") {
    return {
      ...document,
      product: refName(document.productId),
      sku: document.productId?.sku || "—",
      warehouse: refName(document.warehouseId),
      available: document.available ?? document.onHand - document.reserved,
    };
  }
  if (resource === "stockMovements") {
    return {
      ...document,
      date: document.createdAt,
      product: refName(document.productId),
      warehouse: refName(document.warehouseId),
      responsible: refName(document.actorId),
    };
  }
  if (resource === "receiptsToReceive") {
    return { ...document, supplier: refName(document.supplier), warehouse: refName(document.warehouse), remaining: sumRemaining(document) };
  }
  if (resource === "ordersToDeliver") {
    return { ...document, customer: refName(document.customer), warehouse: refName(document.warehouse), remaining: sumRemaining(document) };
  }
  if (resource === "goodsReceipts") {
    return {
      ...document,
      supplier: refName(document.supplierId),
      warehouse: refName(document.warehouseId),
      received: document.validatedAt || document.createdAt,
    };
  }
  if (resource === "deliveries") {
    return {
      ...document,
      customer: refName(document.customerId),
      warehouse: refName(document.warehouseId),
      date: document.validatedAt || document.createdAt,
    };
  }
  if (resource === "transfers") {
    return {
      ...document,
      from: refName(document.sourceWarehouseId),
      to: refName(document.destinationWarehouseId),
      items: (document.lines || []).length,
      date: document.completedAt || document.createdAt,
    };
  }
  if (resource === "counts") {
    return { ...document, warehouse: refName(document.warehouseId), date: document.scheduledDate || document.createdAt };
  }
  if (resource === "myAdjustments") {
    return { ...document, product: refName(document.productId), warehouse: refName(document.warehouseId), date: document.createdAt };
  }
  return document;
}

async function get(path, params) {
  const { data } = await apiClient.get(`${ROOT}${path}`, { params });
  return data;
}

async function post(path, body = {}) {
  const { data } = await apiClient.post(`${ROOT}${path}`, body);
  return data;
}

async function patch(path, body) {
  const { data } = await apiClient.patch(`${ROOT}${path}`, body);
  return data;
}

export const warehouseService = {
  async list(resource, params = {}) {
    const path = routes[resource];
    if (!path) throw new Error(`Warehouse resource "${resource}" is not configured.`);
    const result = await get(path, { page: 1, limit: 7, ...params });
    return {
      ...result,
      // DataTable identifie les lignes par "id"
      items: (result.items || []).map((item) => ({ ...normalize(resource, item), id: item._id })),
    };
  },

  // quantités d'un produit par entrepôt
  async locations(productId) {
    const rows = await get(`/products/${encodeURIComponent(productId)}/locations`);
    return rows.map((row, index) => ({
      id: index,
      warehouse: refName(row.warehouse),
      onHand: row.onHand,
      reserved: row.reserved,
      available: row.available,
    }));
  },
  stockAlerts() {
    return get("/stock/alerts");
  },

  // réceptions (goodsReceipts) et livraisons (deliveries) : brouillon puis validation
  createDocument(resource, body) {
    return post(routes[resource], body);
  },
  validateDocument(resource, id) {
    return post(`${routes[resource]}/${encodeURIComponent(id)}/validate`);
  },

  // transferts
  createTransfer(body) {
    return post("/transfers", body);
  },
  confirmTransfer(id) {
    return post(`/transfers/${encodeURIComponent(id)}/confirm`);
  },
  cancelTransfer(id) {
    return post(`/transfers/${encodeURIComponent(id)}/cancel`);
  },

  // inventaires
  startCount(body) {
    return post("/counts", body);
  },
  getCount(id) {
    return get(`/counts/${encodeURIComponent(id)}`);
  },
  saveCount(id, lines) {
    return patch(`/counts/${encodeURIComponent(id)}`, { lines });
  },
  submitCount(id) {
    return post(`/counts/${encodeURIComponent(id)}/submit`);
  },
};
