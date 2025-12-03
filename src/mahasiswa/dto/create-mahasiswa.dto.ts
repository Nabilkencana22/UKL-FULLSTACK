import { IsString, IsNotEmpty, IsIn, IsEmail, IsOptional } from 'class-validator';

export class CreateMahasiswaDto {
    @IsString()
    @IsNotEmpty()
    nim: string;

    @IsString()
    @IsNotEmpty()
    nama_mahasiswa: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['L', 'P'])
    jenis_kelamin: string;

    @IsString()
    @IsNotEmpty()
    jurusan: string;

    @IsString()
    @IsNotEmpty()
    username: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsEmail()
    @IsOptional()
    email?: string;
}