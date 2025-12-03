import { IsString, IsInt, IsNotEmpty, Min, Max, Matches } from 'class-validator';

export class CreatePenjadwalanDto {
    @IsInt()
    @IsNotEmpty()
    id_dosen: number;

    @IsInt()
    @IsNotEmpty()
    id_matakuliah: number;

    @IsString()
    @IsNotEmpty()
    @Matches(/^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu) \d{2}:\d{2}-\d{2}:\d{2}$/, {
        message: 'Format jadwal harus: "Hari HH:MM-HH:MM" (contoh: "Senin 08:00-10:00")'
    })
    jadwal: string;

    @IsString()
    @IsNotEmpty()
    ruangan: string;

    @IsInt()
    @IsNotEmpty()
    @Min(1)
    @Max(2)
    semester: number;

    @IsString()
    @IsNotEmpty()
    @Matches(/^\d{4}\/\d{4}$/, {
        message: 'Format tahun ajaran harus: "YYYY/YYYY" (contoh: "2024/2025")'
    })
    tahun_ajaran: string;
}