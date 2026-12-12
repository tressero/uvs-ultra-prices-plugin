/**
 * Choose one price row per TCGplayer product.
 *
 * tcgcsv sends a row per printing, not per product: the same `productId` can
 * appear once with `subTypeName` "Normal" and once with "Foil" (and once per
 * edition). Building a plain Map keeps whichever row came last, so the price
 * for a card flipped between foil and non-foil depending on the feed order.
 *
 * The card in a deck is the plain printing, and a buyer wants the cheapest way
 * to get it, so:
 *
 *  1. Drop foil rows when the product has any non-foil row.
 *  2. Among the rows that are left, take the cheapest.
 *
 * Foil is used only when it is the only printing the product has.
 */

/** True when the row is for a foil printing. Missing subtype counts as plain. */
export function isFoilRow(row) {
  return /foil/i.test(String(row?.subTypeName ?? ''));
}

/** The same fallback chain the extension uses for its default metric. */
function rowValue(row) {
  for (const field of ['marketPrice', 'lowPrice', 'midPrice']) {
    const value = row?.[field];
    if (typeof value === 'number' && value > 0) return value;
  }
  return Infinity;
}

/**
 * @param rows every price row with the same productId
 * @returns the row to store, or null when there are no rows
 */
export function pickPriceRow(rows) {
  if (!rows || !rows.length) return null;

  const nonFoil = rows.filter((row) => !isFoilRow(row));
  const pool = nonFoil.length ? nonFoil : rows;
  return pool.reduce((best, row) => (rowValue(row) < rowValue(best) ? row : best));
}

/** Group the price feed by productId so each product's rows can be compared. */
export function groupPriceRows(results) {
  const byProduct = new Map();
  for (const row of results ?? []) {
    const rows = byProduct.get(row.productId);
    if (rows) rows.push(row);
    else byProduct.set(row.productId, [row]);
  }
  return byProduct;
}
