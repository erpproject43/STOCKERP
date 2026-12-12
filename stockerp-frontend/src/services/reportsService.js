import { createResourceService } from "./resourceService.js";

export const reportsService = createResourceService("/reports");
export const salesReportsService = createResourceService("/reports/sales");
export const purchasesReportsService = createResourceService("/reports/purchases");
export const inventoryReportsService = createResourceService("/reports/inventory");
export const agingReportsService = createResourceService("/reports/aging");
