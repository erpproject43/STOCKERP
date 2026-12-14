export const APP_NAME = "STOCKERP";
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", path: "/app/dashboard", icon: "LayoutDashboard" }],
  },
  {
    label: "Inventory",
    items: [
      { label: "Products", path: "/app/inventory/products", icon: "Package" },
      { label: "Categories", path: "/app/inventory/categories", icon: "Tags" },
      { label: "Warehouses", path: "/app/inventory/warehouses", icon: "Warehouse" },
      { label: "Stock movements", path: "/app/inventory/movements", icon: "ArrowLeftRight" },
      { label: "Stock transfers", path: "/app/inventory/transfers", icon: "MoveRight" },
      { label: "Inventory counts", path: "/app/inventory/counts", icon: "ClipboardCheck" },
    ],
  },
  {
    label: "Purchases",
    items: [
      { label: "Suppliers", path: "/app/purchasing/suppliers", icon: "Truck" },
      { label: "Purchase orders", path: "/app/purchasing/orders", icon: "ShoppingCart" },
      { label: "Goods receipts", path: "/app/purchasing/receipts", icon: "PackageCheck" },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Customers", path: "/app/sales/customers", icon: "UsersRound" },
      { label: "Quotations", path: "/app/sales/quotations", icon: "FileText" },
      { label: "Customer orders", path: "/app/sales/orders", icon: "ClipboardList" },
      { label: "Deliveries", path: "/app/sales/deliveries", icon: "Truck" },
    ],
  },
  {
    label: "Finance",
    items: [
      { label: "Overview", path: "/app/finance/overview", icon: "ChartNoAxesCombined" },
      { label: "Customer invoices", path: "/app/finance/invoices", icon: "ReceiptText" },
      { label: "Customer payments", path: "/app/finance/customer-payments", icon: "Wallet" },
      { label: "Outstanding invoices", path: "/app/finance/outstanding", icon: "CircleDollarSign" },
      { label: "Supplier payments", path: "/app/finance/supplier-payments", icon: "Banknote" },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Reports hub", path: "/app/reports", icon: "ChartNoAxesCombined" },
      { label: "Sales reports", path: "/app/reports/sales", icon: "TrendingUp" },
      { label: "Purchases reports", path: "/app/reports/purchases", icon: "ChartColumn" },
      { label: "Inventory valuation", path: "/app/reports/inventory", icon: "Boxes" },
      { label: "Financial aging", path: "/app/reports/aging", icon: "Clock3" },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Company settings", path: "/app/admin/company", icon: "Building2" },
      { label: "Users & roles", path: "/app/admin/users", icon: "ShieldCheck" },
      { label: "Invitations", path: "/app/admin/invitations", icon: "UsersRound" }, // ← nouvelle ligne
      { label: "Notifications", path: "/app/admin/notifications", icon: "Bell" },
      { label: "Subscription", path: "/app/admin/subscription", icon: "CreditCard" },
    ],
  },
];

export const MANAGER_NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", path: "/app/dashboard", icon: "LayoutDashboard" }],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Products", path: "/app/inventory/products", icon: "Package" },
      { label: "Categories", path: "/app/inventory/categories", icon: "Tags" },
      { label: "Warehouses", path: "/app/inventory/warehouses", icon: "Warehouse" },
    ],
  },
  {
    label: "Stock",
    items: [
      { label: "Stock levels", path: "/app/inventory/stock", icon: "Boxes" },
      { label: "Movements", path: "/app/inventory/movements", icon: "ArrowLeftRight" },
      { label: "Adjustments", path: "/app/inventory/adjustments", icon: "ClipboardCheck" },
    ],
  },
  {
    label: "Supervision & reports",
    items: [
      { label: "Purchase orders", path: "/app/purchasing/orders", icon: "ShoppingCart" },
      { label: "Goods receipts", path: "/app/purchasing/receipts", icon: "PackageCheck" },
      { label: "Quotations", path: "/app/sales/quotations", icon: "FileText" },
      { label: "Customer orders", path: "/app/sales/orders", icon: "ClipboardList" },
      { label: "Deliveries", path: "/app/sales/deliveries", icon: "Truck" },
      { label: "Invoices", path: "/app/finance/invoices", icon: "ReceiptText" },
      { label: "Payments", path: "/app/finance/payments", icon: "Wallet" },
      { label: "Outstanding invoices", path: "/app/finance/outstanding", icon: "CircleDollarSign" },
      { label: "Sales report", path: "/app/reports/sales", icon: "TrendingUp" },
      { label: "Purchases report", path: "/app/reports/purchases", icon: "ChartColumn" },
      { label: "Inventory report", path: "/app/reports/inventory", icon: "Boxes" },
      { label: "Receivables report", path: "/app/reports/aging", icon: "Clock3" },
    ],
  },
  {
    label: "Team",
    items: [{ label: "Users", path: "/app/admin/users", icon: "ShieldCheck" }],
  },
  {
    label: "Settings",
    items: [{ label: "Company settings", path: "/app/admin/company", icon: "Building2" }],
  },
];

export const WAREHOUSE_NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", path: "/app/dashboard", icon: "LayoutDashboard" }],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Products", path: "/app/inventory/products", icon: "Package" },
      { label: "Categories", path: "/app/inventory/categories", icon: "Tags" },
      { label: "Warehouses", path: "/app/inventory/warehouses", icon: "Warehouse" },
    ],
  },
  {
    label: "Stock",
    items: [
      { label: "Stock levels", path: "/app/inventory/stock", icon: "Boxes" },
      { label: "Movements", path: "/app/inventory/movements", icon: "ArrowLeftRight" },
      { label: "My adjustments", path: "/app/inventory/adjustments", icon: "ClipboardCheck" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Goods receipts", path: "/app/purchasing/receipts", icon: "PackageCheck" },
      { label: "Deliveries", path: "/app/sales/deliveries", icon: "Truck" },
      { label: "Stock transfers", path: "/app/inventory/transfers", icon: "MoveRight" },
      { label: "Inventory counts", path: "/app/inventory/counts", icon: "ClipboardCheck" },
    ],
  },
];

export const ADMIN_NAV_GROUPS = [
  {
    label: "Platform",
    items: [
      { label: "Overview", path: "/app/platform/overview", icon: "LayoutDashboard" },
      { label: "Companies", path: "/app/platform/companies", icon: "Building2" },
      { label: "Managers", path: "/app/platform/managers", icon: "UsersRound" },
      { label: "Subscriptions", path: "/app/platform/subscriptions", icon: "CreditCard" },
      { label: "Support", path: "/app/platform/support", icon: "Bell" },
      { label: "Logs", path: "/app/platform/logs", icon: "ClipboardList" },
    ],
  },
];
