// Open Food Facts lookup (open data, ODbL). Licence terms to be re-checked before launch.
export interface OffProduct {
  barcode: string;
  name: string;
  brand?: string;
  servingG?: number;
  per100: { kcal: number; protein: number; carbs: number; fat: number };
}

export async function lookupBarcode(code: string): Promise<OffProduct | null> {
  const clean = code.replace(/\D/g, '');
  if (clean.length < 6) return null;
  const url = `https://world.openfoodfacts.org/api/v2/product/${clean}.json?fields=product_name,product_name_zh,product_name_en,brands,serving_quantity,nutriments`;
  const r = await fetch(url, {
    // OFF asks apps to identify themselves. Browsers ignore this header; native apps send it.
    headers: { 'User-Agent': 'RepBowl/0.1 (dev build)' },
  });
  if (!r.ok) return null;
  const j: any = await r.json();
  if (j.status !== 1 || !j.product) return null;
  const p = j.product;
  const n = p.nutriments || {};
  const kcal = Number(n['energy-kcal_100g'] ?? (n['energy_100g'] ? n['energy_100g'] / 4.184 : 0)) || 0;
  return {
    barcode: clean,
    name: p.product_name_zh || p.product_name || p.product_name_en || clean,
    brand: p.brands,
    servingG: Number(p.serving_quantity) || undefined,
    per100: {
      kcal,
      protein: Number(n.proteins_100g) || 0,
      carbs: Number(n.carbohydrates_100g) || 0,
      fat: Number(n.fat_100g) || 0,
    },
  };
}
