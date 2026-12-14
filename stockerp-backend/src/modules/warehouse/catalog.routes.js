// A. Catalogue, E. Suivi du stock, F. Entrepôts (consultation)
import { Router } from "express";
import { z } from "zod";
import { Category, Product, Stock, StockMovement, Warehouse } from "../../models/index.js";
import { handle, id, paginate } from "../admin/http.js";
import { found, own, paramId, search, text } from "../manager/common.js";
import { withoutPrices } from "./common.js";

const router = Router();
// les prix ne sont pas exposés au magasinier
const productFields = "name sku barcode unit minimum categoryId active description imageUrl";
const refs = [
  { path: "productId", select: "name sku barcode unit minimum" },
  { path: "warehouseId", select: "name" },
];

router.get("/products", handle(async (req, res) => {
  const q = z.object({ search: text(100).optional(), categoryId: id.optional() }).parse(req.query);
  const filter = own(req, {
    active: true,
    ...(q.categoryId && { categoryId: q.categoryId }),
    ...(q.search && search(q.search, ["name", "sku", "barcode"])),
  });
  const result = await paginate(Product, filter, req, { path: "categoryId", select: "name" });
  const stocks = await Stock.find(own(req, { productId: { $in: result.items.map((p) => p._id) } }));
  result.items = result.items.map((product) => {
    const mine = stocks.filter((s) => String(s.productId) === String(product._id));
    const { purchaseCostMillis, sellingPriceMillis, ...data } = product.toObject();
    return { ...data, available: mine.reduce((sum, s) => sum + s.onHand - s.reserved, 0) };
  });
  res.json(result);
}));

router.get("/products/:id", handle(async (req, res) => {
  res.json(found(await Product.findOne(own(req, { _id: paramId(req) })).select(productFields)));
}));

// emplacements d'un produit : quantités par entrepôt
router.get("/products/:id/locations", handle(async (req, res) => {
  const stocks = await Stock.find(own(req, { productId: paramId(req) })).populate("warehouseId", "name city");
  res.json(stocks.map((s) => ({ warehouse: s.warehouseId, onHand: s.onHand, reserved: s.reserved, available: s.onHand - s.reserved })));
}));

router.get("/categories", handle(async (req, res) => {
  res.json(await paginate(Category, own(req, { active: true }), req));
}));
router.get("/warehouses", handle(async (req, res) => {
  res.json(await paginate(Warehouse, own(req, { active: true }), req));
}));

const stockFilter = (req) => own(req, z.object({ productId: id.optional(), warehouseId: id.optional() }).parse(req.query));
const withAvailable = (result) => ({ ...result, items: result.items.map((s) => ({ ...s.toObject(), available: s.onHand - s.reserved })) });

router.get("/stock", handle(async (req, res) => {
  res.json(withoutPrices(withAvailable(await paginate(Stock, stockFilter(req), req, refs))));
}));
router.get("/reservations", handle(async (req, res) => {
  res.json(withoutPrices(withAvailable(await paginate(Stock, { ...stockFilter(req), reserved: { $gt: 0 } }, req, refs))));
}));

router.get("/stock/alerts", handle(async (req, res) => {
  const items = await Product.aggregate([
    { $match: own(req, { active: true }) },
    { $lookup: { from: Stock.collection.name, localField: "_id", foreignField: "productId", as: "stocks" } },
    { $project: { name: 1, sku: 1, minimum: 1, available: { $subtract: [{ $sum: "$stocks.onHand" }, { $sum: "$stocks.reserved" }] } } },
    { $match: { $expr: { $or: [{ $lte: ["$available", 0] }, { $lte: ["$available", "$minimum"] }] } } },
    { $sort: { available: 1 } },
  ]);
  res.json({ outOfStock: items.filter((p) => p.available <= 0), lowStock: items.filter((p) => p.available > 0) });
}));

// entrées (direction=in) et sorties (direction=out)
router.get("/movements", handle(async (req, res) => {
  const q = z.object({
    productId: id.optional(),
    warehouseId: id.optional(),
    direction: z.enum(["in", "out"]).optional(),
  }).parse(req.query);
  const { direction, ...rest } = q;
  const filter = own(req, { ...rest, ...(direction && { quantity: direction === "in" ? { $gt: 0 } : { $lt: 0 } }) });
  res.json(withoutPrices(await paginate(StockMovement, filter, req, [...refs, { path: "actorId", select: "name" }])));
}));

export default router;
