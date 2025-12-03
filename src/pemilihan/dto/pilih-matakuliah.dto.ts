import { IsArray, IsInt, IsNotEmpty, ArrayMinSize } from 'class-validator';

export class PilihMatakuliahDto {
    @IsInt()
    @IsNotEmpty()
    mahasiswa_id: number;

    @IsArray()
    @ArrayMinSize(1)
    @IsInt({ each: true })
    matakuliah_ids: number[];
}