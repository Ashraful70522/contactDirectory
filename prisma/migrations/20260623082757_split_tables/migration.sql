/*
  Warnings:

  - You are about to drop the column `address` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `age` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `bloodGroup` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `dob` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `education` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `hobby` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `maritalStatus` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `user` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `user` DROP COLUMN `address`,
    DROP COLUMN `age`,
    DROP COLUMN `bloodGroup`,
    DROP COLUMN `dob`,
    DROP COLUMN `education`,
    DROP COLUMN `hobby`,
    DROP COLUMN `maritalStatus`,
    DROP COLUMN `nationality`;

-- CreateTable
CREATE TABLE `user_info` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `age` INTEGER NULL,
    `dob` DATETIME(3) NULL,
    `nationality` VARCHAR(191) NULL,
    `bloodGroup` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `maritalStatus` VARCHAR(191) NULL,
    `hobby` VARCHAR(191) NULL,
    `userId` INTEGER NOT NULL,

    UNIQUE INDEX `user_info_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `education` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `degree` VARCHAR(191) NULL,
    `passingYear` VARCHAR(191) NULL,
    `institute` VARCHAR(191) NULL,
    `result` VARCHAR(191) NULL,
    `userId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_info` ADD CONSTRAINT `user_info_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `education` ADD CONSTRAINT `education_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
