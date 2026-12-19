-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "deleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Deck" ADD COLUMN     "deleted" BOOLEAN NOT NULL DEFAULT false;
