export class ResponseMatakuliahDto {
    status: string;
    message: string;
    data: {
        id_matakuliah: number;
        nama_matakuliah: string;
        id_dosen: number;
        sks: number;
    };
}

export class ResponseMatakuliahListDto {
    status: string;
    message: string;
    data: Array<{
        id_matakuliah: number;
        nama_matakuliah: string;
        id_dosen: number;
        sks: number;
    }>;
}