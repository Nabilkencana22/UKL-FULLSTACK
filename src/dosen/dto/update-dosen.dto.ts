import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';

export class UpdateDosenDto {
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    nama_dosen?: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['L', 'P'])
    @IsOptional()
    jenis_kelamin?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    alamat?: string;
}