const today = "2026-12-12";

export const seedData = {
  products: [
    { id: "PRD-1042", name: "Disjoncteur 16A Schneider", sku: "ELC-1042", category: "Electrical Supplies", purchase: 14.5, selling: 22, stock: 184, minimum: 40, status: "Active", warehouse: "Tunis Central" },
    { id: "PRD-2031", name: "Tube PVC Ø110 (4m)", sku: "PLB-2031", category: "Plumbing & Piping", purchase: 18.2, selling: 28, stock: 92, minimum: 30, status: "Active", warehouse: "Sfax South" },
    { id: "PRD-8820", name: "Gants de protection nitrile", sku: "SAF-8820", category: "Safety Gear", purchase: 4.1, selling: 7.5, stock: 18, minimum: 25, status: "Low stock", warehouse: "Tunis Central" },
    { id: "PRD-0904", name: "Perceuse Bosch Pro GSB 13", sku: "TOL-0904", category: "Industrial Hardware", purchase: 218, selling: 295, stock: 27, minimum: 8, status: "Active", warehouse: "Sousse Coastal" },
    { id: "PRD-4220", name: "Cable électrique 3G2.5", sku: "ELC-4220", category: "Electrical Supplies", purchase: 3.2, selling: 4.9, stock: 420, minimum: 100, status: "Active", warehouse: "Tunis Central" },
    { id: "PRD-3317", name: "Robinetterie laiton DN20", sku: "PLB-3317", category: "Plumbing & Piping", purchase: 32, selling: 49, stock: 6, minimum: 12, status: "Low stock", warehouse: "Sfax South" },
  ],
  categories: [
    { id: "CAT-ELC", name: "Electrical Supplies", code: "CAT-ELC", products: 128, stockValue: 84250, status: "Active" },
    { id: "CAT-HDW", name: "Industrial Hardware", code: "CAT-HDW", products: 86, stockValue: 56720, status: "Active" },
    { id: "CAT-PLB", name: "Plumbing & Piping", code: "CAT-PLB", products: 94, stockValue: 49340, status: "Active" },
    { id: "CAT-SAF", name: "Safety Gear", code: "CAT-SAF", products: 42, stockValue: 18600, status: "Active" },
  ],
  warehouses: [
    { id: "WH-TUN-01", name: "Tunis Central Depot", city: "Tunis", manager: "Karim Mansouri", products: 684, capacity: "78%", status: "Active" },
    { id: "WH-SFX-02", name: "Sfax South Depot", city: "Sfax", manager: "Amira Trabelsi", products: 428, capacity: "64%", status: "Active" },
    { id: "WH-SUS-03", name: "Sousse Coastal Hub", city: "Sousse", manager: "Youssef Gharbi", products: 312, capacity: "52%", status: "Active" },
  ],
  stockMovements: [
    { id: "MOV-2841", date: today, type: "Goods receipt", product: "Tube PVC Ø110", quantity: "+200", source: "PO-2026-312", warehouse: "Tunis Central", responsible: "Karim Mansouri" },
    { id: "MOV-2840", date: "2026-12-11", type: "Delivery", product: "Disjoncteur 16A", quantity: "-24", source: "CMD-2026-841", warehouse: "Tunis Central", responsible: "Amira Trabelsi" },
    { id: "MOV-2839", date: "2026-12-11", type: "Transfer", product: "Cable 3G2.5", quantity: "-80", source: "WH-TUN-01 → WH-SFX-02", warehouse: "Sfax South", responsible: "Karim Mansouri" },
  ],
  stockTransfers: [
    { id: "TRF-2026-038", product: "Cable électrique 3G2.5", quantity: 80, source: "Tunis Central", destination: "Sfax South", date: "2026-12-11", status: "In transit" },
    { id: "TRF-2026-037", product: "Gants nitrile", quantity: 40, source: "Sousse Coastal", destination: "Tunis Central", date: "2026-12-08", status: "Completed" },
  ],
  inventoryCounts: [
    { id: "CNT-2026-12", warehouse: "Tunis Central", scheduled: today, items: 42, counted: 28, status: "In progress" },
    { id: "CNT-2026-11", warehouse: "Sfax South", scheduled: "2026-11-30", items: 36, counted: 36, status: "Reconciled" },
  ],
  suppliers: [
    { id: "SUP-1004", name: "STIP Distribution Sousse", contact: "Mourad Kallel", city: "Sousse", email: "sales@stip.tn", phone: "+216 73 210 450", orders: 14, leadTime: "4 days", onTime: "96%", totalPurchased: 186400, balance: 9650, status: "Active" },
    { id: "SUP-1012", name: "Electro Services du Sahel", contact: "Sana Ben Amor", city: "Sfax", email: "contact@ess.tn", phone: "+216 74 441 820", orders: 9, leadTime: "6 days", onTime: "91%", totalPurchased: 92300, balance: 0, status: "Active" },
    { id: "SUP-1028", name: "Tunisian Pipe & Fittings", contact: "Fares Jebali", city: "Tunis", email: "orders@tpf.tn", phone: "+216 71 880 312", orders: 6, leadTime: "3 days", onTime: "98%", totalPurchased: 73800, balance: 4200, status: "Active" },
  ],
  purchaseOrders: [
    { id: "PO-2026-312", supplier: "STIP Distribution Sousse", warehouse: "Tunis Central", product: "Tube PVC Ø110 (4m)", quantity: 200, date: today, total: 9650, status: "Awaiting receipt" },
    { id: "PO-2026-311", supplier: "Electro Services du Sahel", warehouse: "Sfax South", product: "Disjoncteur 16A Schneider", quantity: 60, date: "2026-12-09", total: 4280, status: "Approved" },
    { id: "PO-2026-310", supplier: "Tunisian Pipe & Fittings", warehouse: "Tunis Central", product: "Robinetterie laiton DN20", quantity: 80, date: "2026-12-04", total: 7820, status: "Received" },
  ],
  goodsReceipts: [
    { id: "GRN-2026-118", purchaseOrder: "PO-2026-310", supplier: "Tunisian Pipe & Fittings", warehouse: "Tunis Central", product: "Robinetterie laiton DN20", quantity: 80, received: "2026-12-06", items: 4, status: "Stock updated" },
  ],
  customers: [
    { id: "CUS-2048", name: "Sfax Électrique SARL", contact: "Hichem Triki", city: "Sfax", email: "orders@sfax-elec.tn", phone: "+216 74 440 120", orders: 19, totalSales: 58320, balance: 8420, status: "Active" },
    { id: "CUS-2081", name: "Bâtiment Moderne Tunis", contact: "Rania Khemiri", city: "Tunis", email: "achats@bm-tunis.tn", phone: "+216 71 220 310", orders: 12, totalSales: 42150, balance: 0, status: "Active" },
    { id: "CUS-2112", name: "Comptoir du Bâtiment Nabeul", contact: "Nizar Ben Salem", city: "Nabeul", email: "contact@cbn.tn", phone: "+216 72 286 410", orders: 8, totalSales: 27640, balance: 3200, status: "Active" },
  ],
  quotations: [
    { id: "QUO-2026-091", customer: "Sfax Électrique SARL", date: "2026-12-10", validUntil: "2026-12-24", total: 6450, status: "Sent" },
    { id: "QUO-2026-090", customer: "Bâtiment Moderne Tunis", date: "2026-12-08", validUntil: "2026-12-22", total: 4280, status: "Accepted" },
    { id: "QUO-2026-089", customer: "Comptoir du Bâtiment Nabeul", date: "2026-12-04", validUntil: "2026-12-18", total: 2910, status: "Draft" },
  ],
  customerOrders: [
    { id: "CMD-2026-841", customer: "Sfax Électrique SARL", product: "Disjoncteur 16A Schneider", quantity: 24, date: "2026-12-11", total: 8420, reservation: "Reserved", status: "Ready to deliver" },
    { id: "CMD-2026-840", customer: "Bâtiment Moderne Tunis", product: "Tube PVC Ø110 (4m)", quantity: 32, date: "2026-12-10", total: 5230, reservation: "Reserved", status: "In delivery" },
    { id: "CMD-2026-839", customer: "Comptoir du Bâtiment Nabeul", product: "Gants de protection nitrile", quantity: 12, date: "2026-12-06", total: 3180, reservation: "Partial", status: "Processing" },
  ],
  deliveries: [
    { id: "DLV-2026-044", order: "CMD-2026-840", customer: "Bâtiment Moderne Tunis", product: "Tube PVC Ø110 (4m)", quantity: 32, date: "2026-12-12", warehouse: "Tunis Central", driver: "Sami", status: "Dispatched" },
    { id: "DLV-2026-043", order: "CMD-2026-838", customer: "Sfax Électrique SARL", product: "Disjoncteur 16A Schneider", quantity: 18, date: "2026-12-10", warehouse: "Sfax South", driver: "Walid", status: "Delivered" },
  ],
  invoices: [
    { id: "INV-2026-0184", customer: "Sfax Électrique SARL", issued: "2026-12-11", due: "2026-12-30", total: 8420, paid: 0, balance: 8420, status: "Unpaid" },
    { id: "INV-2026-0183", customer: "Bâtiment Moderne Tunis", issued: "2026-12-09", due: "2026-12-24", total: 5230, paid: 2500, balance: 2730, status: "Partially paid" },
    { id: "INV-2026-0182", customer: "Comptoir du Bâtiment Nabeul", issued: "2026-12-03", due: "2026-12-10", total: 3180, paid: 3180, balance: 0, status: "Paid" },
  ],
  customerPayments: [
    { id: "PAY-C-2026-117", customer: "Bâtiment Moderne Tunis", invoice: "INV-2026-0183", method: "Bank transfer", date: "2026-12-10", amount: 2500 },
    { id: "PAY-C-2026-116", customer: "Comptoir du Bâtiment Nabeul", invoice: "INV-2026-0182", method: "Cheque", date: "2026-12-09", amount: 3180 },
  ],
  supplierPayments: [
    { id: "PAY-S-2026-061", supplier: "Electro Services du Sahel", reference: "PO-2026-311", method: "Bank transfer", date: today, amount: 4280 },
  ],
  users: [
    { id: "USR-001", name: "Mehdi Ben Ali", email: "mehdi@carthage-dist.tn", role: "Administrator", warehouse: "All warehouses", status: "Active" },
    { id: "USR-002", name: "Karim Mansouri", email: "k.mansouri@carthage-dist.tn", role: "Warehouse manager", warehouse: "Tunis Central", status: "Active" },
    { id: "USR-003", name: "Amira Trabelsi", email: "a.trabelsi@carthage-dist.tn", role: "Sales manager", warehouse: "Sfax South", status: "Active" },
  ],
  notifications: [
    { id: "NTF-001", title: "Low stock: Gants de protection nitrile", category: "Inventory", date: today, status: "Unread" },
    { id: "NTF-002", title: "Invoice INV-2026-0184 is due soon", category: "Finance", date: today, status: "Unread" },
    { id: "NTF-003", title: "Goods receipt PO-2026-312 awaiting validation", category: "Purchases", date: "2026-12-11", status: "Read" },
  ],
  reports: [
    { id: "RPT-071", name: "Monthly sales summary", module: "Sales", period: "Nov 2026", generated: "2026-12-01", status: "Ready" },
    { id: "RPT-070", name: "Inventory valuation", module: "Inventory", period: "Nov 2026", generated: "2026-12-01", status: "Ready" },
  ],
  salesReports: [
    { id: "1", customer: "Sfax Électrique SARL", orders: 19, revenue: 58320, product: "Disjoncteur 16A", units: 340, sales: 7480 },
    { id: "2", customer: "Bâtiment Moderne Tunis", orders: 12, revenue: 42150, product: "Tube PVC Ø110", units: 280, sales: 7840 },
  ],
  purchasesReports: [
    { id: "1", supplier: "STIP Distribution Sousse", orders: 14, leadTime: "4 days", onTime: "96%", spend: 186400 },
    { id: "2", supplier: "Electro Services du Sahel", orders: 9, leadTime: "6 days", onTime: "91%", spend: 92300 },
  ],
  valuationReports: [
    { id: "1", category: "Electrical Supplies", onHand: 1240, reserved: 184, lowStock: 3, stockValue: 84250 },
    { id: "2", category: "Industrial Hardware", onHand: 780, reserved: 86, lowStock: 1, stockValue: 56720 },
    { id: "3", category: "Plumbing & Piping", onHand: 920, reserved: 102, lowStock: 2, stockValue: 49340 },
  ],
  agingReports: [
    { id: "1", customer: "Sfax Électrique SARL", current: 3200, days15: 2500, days30: 2720, total: 8420 },
    { id: "2", customer: "Comptoir du Bâtiment Nabeul", current: 3200, days15: 0, days30: 0, total: 3200 },
  ],
  subscriptionBilling: [
    { id: "RCPT-2026-08", period: "Dec 2026", method: "Bank card", amount: 119, status: "Paid" },
    { id: "RCPT-2026-07", period: "Nov 2026", method: "Bank card", amount: 119, status: "Paid" },
  ],
};

export const dashboardSales = [
  { month: "Jul", sales: 28, purchases: 19 },
  { month: "Aug", sales: 34, purchases: 23 },
  { month: "Sep", sales: 31, purchases: 21 },
  { month: "Oct", sales: 42, purchases: 27 },
  { month: "Nov", sales: 38, purchases: 25 },
  { month: "Dec", sales: 49, purchases: 31 },
];

export const dashboardCategories = [
  { name: "Electrical", value: 38 },
  { name: "Hardware", value: 26 },
  { name: "Plumbing", value: 22 },
  { name: "Safety", value: 14 },
];
