-- AlterTable
ALTER TABLE "food" ADD COLUMN     "dairyFree" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "glutenFree" BOOLEAN NOT NULL DEFAULT false;
