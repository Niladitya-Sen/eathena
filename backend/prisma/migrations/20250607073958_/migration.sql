/*
  Warnings:

  - You are about to drop the column `description` on the `meals` table. All the data in the column will be lost.
  - Added the required column `healthRating` to the `Meals` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `meals` DROP COLUMN `description`,
    ADD COLUMN `healthRating` VARCHAR(191) NOT NULL,
    MODIFY `date` DATE NOT NULL DEFAULT (CURRENT_DATE);
