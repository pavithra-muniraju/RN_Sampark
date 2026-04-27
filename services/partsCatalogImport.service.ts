import { db } from "@/db";
import { Directory, File, Paths } from "expo-file-system";
import Papa from "papaparse";
// import { setLastSyncTime } from "./partsSyncState";


export async function importPartsCatalog(fileUrl: string) {
  console.log("Starting parts catalog sync");

  // 1️⃣ Ensure directory exists
  const partsDir = new Directory(Paths.document, "parts");

  if (!partsDir.exists) {
    await partsDir.create({ intermediates: true });
    console.log("Parts directory created");
  } else {
    console.log("Parts directory already exists");
  }

  // 2️⃣ File reference
  const csvFile = new File(partsDir, "parts.csv");

  if (csvFile.exists) {
    await csvFile.delete();
  }


  // 3️⃣ Download CSV
  await File.downloadFileAsync(fileUrl, csvFile);

  console.log("CSV downloaded:");
  console.log("uri:", csvFile.uri);

  // 4️⃣ Read as text (NEW API)
  const csvText = await csvFile.text();

  // 5️⃣ Parse CSV
  const { data: rows } = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  // 6️⃣ Batch insert into SQLite
  db.withTransactionSync(() => {
    for (const row of rows as any[]) {
      // must be active
      if (row.activeFlg !== "Y") continue;

      const price = Number(row.skuMrp);
      const description = (row.description || "").trim();

      // skip if no description OR invalid price
      if (!description || isNaN(price) || price <= 0) continue;

      db.runSync(
        `
      INSERT OR REPLACE INTO parts (
        id,
        sku_external_id,
        name,
        description,
        brand,
        category_id,
        category_name,
        vehicle_model,
        price,
        is_active,
        is_available,
        alias,
        supercedence_part,
        altUom1,
        uom,
        productImagePath,
        msl,
        fsl,
        modelYear,
        modelCc,
        bs6,
        created_at,
        updated_at,
        schemeBasket1And2
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          row.id,
          row.skuExternalId,
          row.description,
          row.detailDescription,
          row.brand,
          row.category,
          row.categoryName,
          row.model,
          price,
          row.activeFlg === "Y" ? 1 : 0,
          row.isAvailable === "Y" ? 1 : 0,
          row.alias,
          row.supercedencePart,
          row.altUom1,
          row.uom,
          row.productImagePath,
          row.msl,
          row.fsl,
          row.modelYear,
          row.modelCc,
          row.bsViFlag,
          row.partCreatedDt,
          row.partLastupdDt,
          row.schemeBasket1And2,
        ]
      );
    }
  });
  // await setLastSyncTime(Date.now());
  console.log("Parts catalog sync completed");

}
