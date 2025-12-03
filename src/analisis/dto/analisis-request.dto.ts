import { IsString, IsInt, IsOptional, Min, Max, Matches } from 'class-validator';

export class AnalisisRequestDto {
    @IsString()
    @IsOptional()
    @Matches(/^\d{4}\/\d{4}$/, {
        message: 'Format tahun ajaran harus: "YYYY/YYYY" (contoh: "2024/2025")'
    })
    tahun_ajaran?: string;

    @IsInt()
    @IsOptional()
    @Min(1)
    @Max(2)
    semester?: number;

    @IsInt()
    @IsOptional()
    @Min(1)
    @Max(100)
    limit?: number;
}