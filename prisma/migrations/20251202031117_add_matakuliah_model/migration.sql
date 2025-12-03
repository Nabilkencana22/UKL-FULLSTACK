-- CreateTable
CREATE TABLE `Matakuliah` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `id_matakuliah` INTEGER NOT NULL,
    `nama_matakuliah` VARCHAR(191) NOT NULL,
    `sks` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `id_dosen` INTEGER NOT NULL,

    UNIQUE INDEX `Matakuliah_id_matakuliah_key`(`id_matakuliah`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Matakuliah` ADD CONSTRAINT `Matakuliah_id_dosen_fkey` FOREIGN KEY (`id_dosen`) REFERENCES `Dosen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
