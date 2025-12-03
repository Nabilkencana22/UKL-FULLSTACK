import { IsString, IsInt, IsNotEmpty, IsIn } from 'class-validator';

export class CreateDosenDto {
    @IsInt()
    @IsNotEmpty()
    nidn: number;

    @IsString()
    @IsNotEmpty()
    nama_dosen: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['L', 'P'])
    jenis_kelamin: string;

    @IsString()
    @IsNotEmpty()
    alamat: string;
}