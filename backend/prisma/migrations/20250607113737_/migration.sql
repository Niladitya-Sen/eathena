/*
  Warnings:

  - A unique constraint covering the columns `[date]` on the table `IntakeProgress` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `intakeprogress` MODIFY `date` DATE NOT NULL DEFAULT (CURRENT_DATE);

-- AlterTable
ALTER TABLE `meals` MODIFY `date` DATE NOT NULL DEFAULT (CURRENT_DATE);

-- CreateIndex
CREATE UNIQUE INDEX `IntakeProgress_date_key` ON `IntakeProgress`(`date`);
