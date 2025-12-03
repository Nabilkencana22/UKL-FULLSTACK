/*
  Warnings:

  - The primary key for the `mahasiswa` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `angkatan` on the `mahasiswa` table. All the data in the column will be lost.
  - You are about to drop the column `email` on the `mahasiswa` table. All the data in the column will be lost.
  - You are about to drop the column `nama` on the `mahasiswa` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `mahasiswa` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - You are about to alter the column `userId` on the `mahasiswa` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - The primary key for the `user` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `user` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - You are about to drop the `dosen` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `jadwal` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `matakuliah` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `penjadwalan` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `jenis_kelamin` to the `Mahasiswa` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nama_mahasiswa` to the `Mahasiswa` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `jadwal` DROP FOREIGN KEY `Jadwal_dosenId_fkey`;

-- DropForeignKey
ALTER TABLE `jadwal` DROP FOREIGN KEY `Jadwal_matakuliahId_fkey`;

-- DropForeignKey
ALTER TABLE `mahasiswa` DROP FOREIGN KEY `Mahasiswa_userId_fkey`;

-- DropForeignKey
ALTER TABLE `penjadwalan` DROP FOREIGN KEY `Penjadwalan_jadwalId_fkey`;

-- DropForeignKey
ALTER TABLE `penjadwalan` DROP FOREIGN KEY `Penjadwalan_mahasiswaId_fkey`;

-- DropIndex
DROP INDEX `Mahasiswa_email_key` ON `mahasiswa`;

-- AlterTable
ALTER TABLE `mahasiswa` DROP PRIMARY KEY,
    DROP COLUMN `angkatan`,
    DROP COLUMN `email`,
    DROP COLUMN `nama`,
    ADD COLUMN `jenis_kelamin` VARCHAR(191) NOT NULL,
    ADD COLUMN `nama_mahasiswa` VARCHAR(191) NOT NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `userId` INTEGER NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `user` DROP PRIMARY KEY,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    ALTER COLUMN `role` DROP DEFAULT,
    ADD PRIMARY KEY (`id`);

-- DropTable
DROP TABLE `dosen`;

-- DropTable
DROP TABLE `jadwal`;

-- DropTable
DROP TABLE `matakuliah`;

-- DropTable
DROP TABLE `penjadwalan`;

-- AddForeignKey
ALTER TABLE `Mahasiswa` ADD CONSTRAINT `Mahasiswa_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
