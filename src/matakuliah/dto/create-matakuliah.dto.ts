import { IsString, IsInt, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateMatakuliahDto {
    @IsInt()
    @IsNotEmpty()
    id_matakuliah: number;

    @IsString()
    @IsNotEmpty()
    nama_matakuliah: string;

    @IsInt()
    @IsNotEmpty()
    id_dosen: number;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(6)
    sks: number;
}