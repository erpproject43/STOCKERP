import { createResourceService } from "./resourceService.js";

export const productsService = createResourceService("/inventory/products");
export const categoriesService = createResourceService("/inventory/categories");
export const warehousesService = createResourceService("/inventory/warehouses");
export const movementsService = createResourceService("/inventory/movements");
export const transfersService = createResourceService("/inventory/transfers");
export const countsService = createResourceService("/inventory/counts");
