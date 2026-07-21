-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NOWE',
    "fulfillment" TEXT NOT NULL,
    "street" TEXT,
    "houseNo" TEXT,
    "city" TEXT,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "notes" TEXT,
    "itemsGr" INTEGER NOT NULL,
    "depositGr" INTEGER NOT NULL,
    "totalGr" INTEGER NOT NULL,
    "paymentMethod" TEXT NOT NULL DEFAULT 'PRZY_ODBIORZE',
    "paidOnline" BOOLEAN NOT NULL DEFAULT false,
    "paidAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Order" ("city", "createdAt", "customerName", "depositGr", "email", "fulfillment", "houseNo", "id", "itemsGr", "notes", "number", "phone", "status", "street", "totalGr", "updatedAt") SELECT "city", "createdAt", "customerName", "depositGr", "email", "fulfillment", "houseNo", "id", "itemsGr", "notes", "number", "phone", "status", "street", "totalGr", "updatedAt" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
