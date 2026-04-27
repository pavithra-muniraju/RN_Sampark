import { db } from "@/db";

export type Part = {
  id: string;
  sku_external_id: string;
  name: string;
  description: string | null;
  brand: string;
  category_id: string | null;
  category_name: string;
  vehicle_model: string;
  price: number;
  is_active: number;
  is_available: number;
  alias: string;
  supercedence_part: string | null;
  altUom1: string | null;
  uom: string | null;
  productImagePath: string | null;
  created_at: string;
  updated_at: string;
  badge: string | null;
  msl: string | number | null;
  fsl: string | number | null;
  lastOrder: string | null;
  bs6: string | null;
  modelYear: string;
  modelCc: string;
  schemeBasket1And2: string | null;
};

/**
 * Paginated parts list
 */
export function getParts(
  limit = 50,
  offset = 0
): Part[] {
  return db.getAllSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE is_active = 1
    ORDER BY name
    LIMIT ? OFFSET ?
    `,
    [limit, offset]
  );
}

/**
 * Search parts (name, SKU, brand, model)
 */
export function searchParts(query: string): Part[] {
  return db.getAllSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE
      is_active = 1
      AND (
        name LIKE ?
        OR sku_external_id LIKE ?
        OR brand LIKE ?
        OR vehicle_model LIKE ?
      )
    ORDER BY name
    LIMIT 100
    `,
    [
      `%${query}%`,
      `%${query}%`,
      `%${query}%`,
      `%${query}%`,
    ]
  );
}

/**
 * Single part detail
 */
export function getPartById(id: string): Part | null {
  return db.getFirstSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE id = ? AND is_active = 1
    `,
    [id]
  );
}

export function getPartByBarcode(barcode: string): Part | null {
  return db.getFirstSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE
      is_active = 1
      AND (
        sku_external_id = ?
        OR alias = ?
        OR id = ?
      )
    LIMIT 1
    `,
    [barcode, barcode, barcode]
  );
}

function normalizeCategoryName(name: string): string {
  return (name || '')
    .trim()
    .toLowerCase()
    .replaceAll(/\s+/g, ' ');   // collapse multiple spaces
  // You can add more rules later: .replace(/[^a-z0-9 ]/g, '') etc.
}


export function getCategoriesPaginated(
  limit: number,
  offset: number,
  search?: string
): { id: string; name: string }[] {
  let query = `
    SELECT DISTINCT category_name
    FROM parts
    WHERE is_active = 1
      AND category_name IS NOT NULL
      AND TRIM(category_name) != ''
  `;
  const params: any[] = [];

  if (search) {
    query += ` AND category_name LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }

  query += ` ORDER BY category_name LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const rows = db.getAllSync<{ category_name: string }>(query, params);

  // Remove near-duplicates by normalization (optional but recommended)
  const uniqueMap = new Map<string, string>(); // normalized → best original name

  rows.forEach((row) => {
    const normalized = normalizeCategoryName(row.category_name);
    if (normalized && !uniqueMap.has(normalized)) {
      uniqueMap.set(normalized, row.category_name); // keep first seen original casing
    }
  });

  return Array.from(uniqueMap, ([id, name]) => ({
    id,       // normalized version → safer for matching
    name,     // original display version
  }));
}


export function searchPartsPaginated(
  query: string,
  limit: number,
  offset: number
): Part[] {
  return db.getAllSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE is_active = 1
      AND (
        name LIKE ?
        OR sku_external_id LIKE ?
        OR brand LIKE ?
        OR vehicle_model LIKE ?
      )
    ORDER BY name
    LIMIT ? OFFSET ?
    `,
    [
      `%${query}%`,
      `%${query}%`,
      `%${query}%`,
      `%${query}%`,
      limit,
      offset,
    ]
  );
}

export function getPartsByCategoryPaginated(
  categoryId: string,     // this is now the *normalized* name
  limit: number,
  offset: number
): Part[] {
  const norm = normalizeCategoryName(categoryId);

  return db.getAllSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE is_active = 1
      AND LOWER(TRIM(category_name)) = ?
    ORDER BY name
    LIMIT ? OFFSET ?
    `,
    [norm, limit, offset]
  );
}

export function partGroupFilterData(limit: number, offset: number): { brand: string }[] {
  return db.getAllSync<{ brand: string }>(
    `
    SELECT DISTINCT brand
    FROM parts
    WHERE is_active = 1
    ORDER BY brand
    LIMIT ? OFFSET ?
    `,
    [limit, offset]
  );
}

export function getBrandsByCategories(
  categories: string[],
  limit: number,
  offset: number,
  search?: string
): { brand: string }[] {
  let query = `
    SELECT DISTINCT brand
    FROM parts
    WHERE is_active = 1
  `;
  const params: any[] = [];

  if (categories && categories.length > 0) {
    const placeholders = categories.map(() => '?').join(',');
    query += ` AND category_name IN (${placeholders})`;
    params.push(...categories);
  }

  if (search) {
    query += ` AND brand LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }

  query += ` ORDER BY brand LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return db.getAllSync<{ brand: string }>(query, params);
}

function processCommaSeparatedValues(rows: any[], key: string, search?: string): string[] {
  const uniqueValues = new Set<string>();
  const searchLower = search?.toLowerCase();
  rows.forEach((row) => {
    const val = row[key];
    if (val) {
      val.split(',').forEach((s: string) => {
        const trimmed = s.trim();
        if (trimmed) {
          if (!searchLower || trimmed.toLowerCase().includes(searchLower)) {
            uniqueValues.add(trimmed);
          }
        }
      });
    }
  });
  return Array.from(uniqueValues).sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' })
  );
}

export function getModelsPaginated(
  limit: number,
  offset: number,
  search?: string
): { vehicle_model: string }[] {
  // Fetch all unique raw combinations (usually small count)
  let query = `SELECT DISTINCT vehicle_model FROM parts WHERE is_active = 1 AND vehicle_model IS NOT NULL`;
  const params: any[] = [];
  if (search) {
    query += ` AND vehicle_model LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }
  const rows = db.getAllSync<{ vehicle_model: string }>(query, params);
  const processed = processCommaSeparatedValues(rows, 'vehicle_model', search);
  return processed.slice(offset, offset + limit).map(v => ({ vehicle_model: v }));
}

export function getModelCcPaginated(
  limit: number,
  offset: number,
  search?: string
): { modelCc: string }[] {
  let query = `SELECT DISTINCT modelCc FROM parts WHERE is_active = 1 AND modelCc IS NOT NULL`;
  const params: any[] = [];
  if (search) {
    query += ` AND modelCc LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }
  const rows = db.getAllSync<{ modelCc: string }>(query, params);
  const processed = processCommaSeparatedValues(rows, 'modelCc', search);
  return processed.slice(offset, offset + limit).map(v => ({ modelCc: v }));
}

export function getModelYearPaginated(
  limit: number,
  offset: number,
  search?: string
): { modelYear: string }[] {
  let query = `SELECT DISTINCT modelYear FROM parts WHERE is_active = 1 AND modelYear IS NOT NULL`;
  const params: any[] = [];
  if (search) {
    query += ` AND modelYear LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }
  const rows = db.getAllSync<{ modelYear: string }>(query, params);
  const processed = processCommaSeparatedValues(rows, 'modelYear', search);
  return processed.slice(offset, offset + limit).map(v => ({ modelYear: v }));
}

export function getAliasPaginated(
  limit: number,
  offset: number,
  search?: string
): { alias: string }[] {
  let query = `SELECT DISTINCT alias FROM parts WHERE is_active = 1 AND alias IS NOT NULL`;
  const params: any[] = [];
  if (search) {
    query += ` AND alias LIKE ? COLLATE NOCASE`;
    params.push(`%${search}%`);
  }
  const rows = db.getAllSync<{ alias: string }>(query, params);
  const processed = processCommaSeparatedValues(rows, 'alias', search);
  return processed.slice(offset, offset + limit).map(v => ({ alias: v }));
}

export function getBS6Paginated(
  limit: number,
  offset: number,
  search?: string
): { bs6: string }[] {
  // Since BS6 has very few values (usually 'Y' and 'N'), we fetch all and filter based on the labels
  let query = `SELECT DISTINCT bs6 FROM parts WHERE is_active = 1 AND bs6 IS NOT NULL`;
  const rows = db.getAllSync<{ bs6: string }>(query);
  const allValues = processCommaSeparatedValues(rows, 'bs6');

  let filtered = allValues;
  if (search) {
    const s = search.toLowerCase();
    filtered = allValues.filter(val => {
      let label = val.toUpperCase() === 'Y' ? 'bsvi' : 'non bsvi';
      return label.includes(s) || val.toLowerCase().includes(s);
    });
  }

  return filtered.slice(offset, offset + limit).map(v => ({ bs6: v }));
}

/**
 * Get multiple parts by their SKUs
 */
export function getPartsBySkus(skus: string[]): Part[] {
  if (!skus || skus.length === 0) return [];

  const placeholders = skus.map(() => '?').join(',');
  return db.getAllSync<Part>(
    `
    SELECT *
    FROM parts
    WHERE is_active = 1
      AND sku_external_id IN (${placeholders})
    ORDER BY name
    `,
    skus
  );
}

/**
 * Get filtered and sorted parts (paginated)
 * @param filters - filter object from FiltersModal
 * @param limit - page size
 * @param offset - starting row
 * @param sortBy - 'NAME_ASC' | 'HIGH' | 'LOW'
 */
export function getFilteredParts(
  filters: Record<string, string[]>,
  limit: number,
  offset: number,
  sortBy: string = 'NAME_ASC'
): Part[] {
  let query = `
    SELECT *
    FROM parts
    WHERE is_active = 1
  `;
  const params: any[] = [];

  // Filters
  if (filters.category_name?.length) {
    const placeholders = filters.category_name.map(() => '?').join(',');
    query += ` AND TRIM(category_name) IN (${placeholders})`;
    params.push(...filters.category_name);
  }

  if (filters.brand?.length) {
    const placeholders = filters.brand.map(() => '?').join(',');
    query += ` AND TRIM(brand) IN (${placeholders})`;
    params.push(...filters.brand);
  }

  if (filters.vehicle_model?.length) {
    const subClauses = filters.vehicle_model.map(() => "',' || REPLACE(vehicle_model, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.vehicle_model);
  }

  if (filters.modelCC?.length) {
    const subClauses = filters.modelCC.map(() => "',' || REPLACE(modelCc, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.modelCC);
  }

  if (filters.modelYear?.length) {
    const subClauses = filters.modelYear.map(() => "',' || REPLACE(modelYear, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.modelYear);
  }

  if (filters.alias?.length) {
    const subClauses = filters.alias.map(() => "',' || REPLACE(alias, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.alias);
  }

  if (filters.bs6?.length) {
    const subClauses = filters.bs6.map(() => "',' || REPLACE(bs6, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.bs6);
  }

  // Sorting logic
  let orderBy = ' ORDER BY name ASC';

  if (sortBy === 'HIGH') {
    orderBy = ' ORDER BY price DESC';
  } else if (sortBy === 'LOW') {
    orderBy = ' ORDER BY price ASC';
  }

  query += orderBy;

  // Pagination
  query += ` LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return db.getAllSync<Part>(query, params);
}

/**
 * Get paginated parts filtered by MSL or FSL flag + sorting
 * @param flag - 'msl' | 'fsl'
 * @param limit - page size
 * @param offset - starting row
 * @param sortBy - 'NAME_ASC' | 'HIGH' | 'LOW'
 */
// partsRepo.ts
export function getPartsByFlagPaginated(
  flag: 'msl' | 'fsl',
  limit: number,
  offset: number,
  sortBy: string = 'NAME_ASC',
  filters: Record<string, string[]> = {}
): Part[] {
  let query = `
    SELECT *
    FROM parts
    WHERE is_active = 1
      AND UPPER(TRIM(COALESCE(${flag}, ''))) = '${flag.toUpperCase()}'
  `;
  const params: any[] = [];

  // Add filters
  if (filters.category_name?.length) {
    const placeholders = filters.category_name.map(() => '?').join(',');
    query += ` AND TRIM(category_name) IN (${placeholders})`;
    params.push(...filters.category_name);
  }

  if (filters.brand?.length) {
    const placeholders = filters.brand.map(() => '?').join(',');
    query += ` AND TRIM(brand) IN (${placeholders})`;
    params.push(...filters.brand);
  }

  if (filters.vehicle_model?.length) {
    const subClauses = filters.vehicle_model.map(() => "',' || REPLACE(vehicle_model, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.vehicle_model);
  }

  if (filters.modelCC?.length) {
    const subClauses = filters.modelCC.map(() => "',' || REPLACE(modelCc, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.modelCC);
  }

  if (filters.modelYear?.length) {
    const subClauses = filters.modelYear.map(() => "',' || REPLACE(modelYear, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.modelYear);
  }

  if (filters.alias?.length) {
    const subClauses = filters.alias.map(() => "',' || REPLACE(alias, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.alias);
  }

  if (filters.bs6?.length) {
    const subClauses = filters.bs6.map(() => "',' || REPLACE(bs6, ' ', '') || ',' LIKE '%,' || ? || ',%'").join(' OR ');
    query += ` AND (${subClauses})`;
    params.push(...filters.bs6);
  }

  // Sorting
  let orderBy = ' ORDER BY name ASC';
  if (sortBy === 'HIGH') {
    orderBy = ' ORDER BY price DESC';
  } else if (sortBy === 'LOW') {
    orderBy = ' ORDER BY price ASC';
  }
  query += orderBy;

  // Pagination
  query += ` LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return db.getAllSync<Part>(query, params);
}