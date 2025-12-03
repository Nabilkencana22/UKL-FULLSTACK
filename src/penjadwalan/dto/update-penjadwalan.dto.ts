import { IsString, IsInt, IsNotEmpty, Min, Max, Matches, IsOptional } from 'class-validator';

export class UpdatePenjadwalanDto {
    @IsInt()
    @IsNotEmpty()
    @IsOptional()
    id_dosen?: number;

    @IsInt()
    @IsNotEmpty()
    @IsOptional()
    id_matakuliah?: number;

    @IsString()
    @IsNotEmpty()
    @Matches(/^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu) \d{2}:\d{2}-\d{2}:\d{2}$/, {
        message: 'Format jadwal harus: "Hari HH:MM-HH:MM"'
    })
    @IsOptional()
    jadwal?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    ruangan?: string;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(2)
    @IsOptional()
    semester?: number;

    @IsString()
    @IsNotEmpty()
    @Matches(/^\d{4}\/\d{4}$/, {
        message: 'Format tahun ajaran harus: "YYYY/YYYY"'
    })
    @IsOptional()
    tahun_ajaran?: string;
}