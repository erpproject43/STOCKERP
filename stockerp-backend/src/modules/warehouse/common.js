import mongoose from "mongoose";
import { Stock, StockMovement } from "../../models/index.js";
import { httpError } from "../admin/http.js";

export const newReference = (prefix) => {
  const _id = new mongoose.Types.ObjectId();
  return { _id, reference: `${prefix}-${new Date().getFullYear()}-${String(_id).slice(-10).toUpperCase()}` };
};

const stockKey = (companyId, productId, warehouseId) => ({ companyId, productId, warehouseId });
const onHand = { $ifNull: ["$onHand", 0] };
const reserved = { $ifNull: ["$reserved", 0] };
const average = { $ifNull: ["$averageCostMillis", 0] };

// Entrée de stock avec coût moyen pondéré
export async function addStock(companyId, productId, warehouseId, quantity, unitCost) {
  await Stock.updateOne(stockKey(companyId, productId, warehouseId), [{
    $set: {
      averageCostMillis: { $round: [{ $divide: [{ $add: [{ $multiply: [onHand, average] }, quantity * unitCost] }, { $add: [onHand, quantity] }] }, 0] },
      onHand: { $add: [onHand, quantity] },
      reserved,
    },
  }], { upsert: true, updatePipeline: true });
}

/**
 * Sortie de stock, refusée si la quantité manque.
 * release = true : livraison d'une commande confirmée (la réservation est libérée).
 * release = false : transfert (seul le stock disponible peut sortir).
 */
export async function removeStock(companyId, productId, warehouseId, quantity, { release }) {
  const condition = release
    ? { $gte: ["$onHand", quantity] }
    : { $gte: [{ $subtract: ["$onHand", "$reserved"] }, quantity] };
  const before = await Stock.findOneAndUpdate(
    { ...stockKey(companyId, productId, warehouseId), $expr: condition },
    [{
      $set: {
        onHand: { $subtract: [onHand, quantity] },
        reserved: release ? { $max: [0, { $subtract: [reserved, quantity] }] } : reserved,
      },
    }],
    { new: false, updatePipeline: true },
  );
  if (!before) throw httpError(409, "Stock disponible insuffisant");
  return {
    unitCost: before.averageCostMillis,
    released: release ? Math.min(before.reserved, quantity) : 0,
  };
}

// annule une sortie après une erreur
export async function restoreStock(companyId, productId, warehouseId, quantity, released) {
  await Stock.updateOne(stockKey(companyId, productId, warehouseId), { $inc: { onHand: quantity, reserved: released } });
}

export async function takeBack(companyId, productId, warehouseId, quantity) {
  await Stock.updateOne(stockKey(companyId, productId, warehouseId), { $inc: { onHand: -quantity } });
}

// retire les coûts et les prix des réponses
const priceKeys = /(Millis|taxRate)$/;
export function withoutPrices(value) {
  const plain = JSON.parse(JSON.stringify(value));
  const clean = (v) => {
    if (Array.isArray(v)) return v.map(clean);
    if (!v || typeof v !== "object") return v;
    return Object.fromEntries(Object.entries(v).filter(([k]) => !priceKeys.test(k)).map(([k, x]) => [k, clean(x)]));
  };
  return clean(plain);
}

export const movement = (req, data) => ({ companyId: req.user.companyId, actorId: req.user._id, ...data });
export const saveMovements = (movements) => Promise.all(movements.map((m) => StockMovement.create(m)));

export async function undo(steps) {
  for (const step of steps.reverse()) {
    await step().catch((err) => console.error("Stock compensation failed:", err));
  }
}
