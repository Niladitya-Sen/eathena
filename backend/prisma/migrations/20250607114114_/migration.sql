/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `IntakeProgress` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[date]` on the table `IntakeProgress` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE `intakeprogress` DROP FOREIGN KEY `IntakeProgress_userId_fkey`;

-- DropIndex
DROP INDEX `IntakeProgress_userId_date_key` ON `intakeprogress`;

-- AlterTable
ALTER TABLE `intakeprogress` MODIFY `date` DATE NOT NULL DEFAULT (CURRENT_DATE);

-- AlterTable
ALTER TABLE `meals` MODIFY `date` DATE NOT NULL DEFAULT (CURRENT_DATE);

-- CreateIndex
CREATE UNIQUE INDEX `IntakeProgress_userId_key` ON `IntakeProgress`(`userId`);

-- CreateIndex
CREATE UNIQUE INDEX `IntakeProgress_date_key` ON `IntakeProgress`(`date`);

-- AddForeignKey
ALTER TABLE `IntakeProgress` ADD CONSTRAINT `IntakeProgress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
