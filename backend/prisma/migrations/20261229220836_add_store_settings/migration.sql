-- CreateTable
CREATE TABLE "StoreSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "themePreset" TEXT NOT NULL DEFAULT 'rosa-pastel',
    "backgroundColor" TEXT NOT NULL DEFAULT '#FFF7F9',
    "primaryColor" TEXT NOT NULL DEFAULT '#B84A6B',
    "accentColor" TEXT NOT NULL DEFAULT '#FCE7F3',
    "cardColor" TEXT NOT NULL DEFAULT '#FFFFFF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);
