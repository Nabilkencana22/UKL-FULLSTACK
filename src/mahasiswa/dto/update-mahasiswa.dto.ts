import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';

export class UpdateMahasiswaDto {
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    nama_mahasiswa?: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['L', 'P'])
    @IsOptional()
    jenis_kelamin?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    jurusan?: string;

    @IsString()
    @IsOptional()
    password?: string;
}