import { IsString, IsInt, IsNotEmpty, Min, Max, IsOptional } from 'class-validator';

export class UpdateMatakuliahDto {
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    nama_matakuliah?: string;

    @IsInt()
    @IsNotEmpty()
    @IsOptional()
    id_dosen?: number;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(6)
    @IsOptional()
    sks?: number;
}