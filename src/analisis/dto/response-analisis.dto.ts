export class TopMatakuliahDto {
    id_matakuliah: number;
    nama_matakuliah: string;
    id_dosen: number;
    nama_dosen: string;
    total_mahasiswa_memilih: number;
    total_sks_diambil: number;
}

export class TopDosenDto {
    id_dosen: number;
    nama_dosen: string;
    total_mahasiswa_memilih: number;
    total_matakuliah_diampu: number;
    total_pengambilan_matakuliah: number;
}

export class ResponseAnalisisDto {
    status: string;
    message: string;
    data: {
        top_matakuliah: TopMatakuliahDto[];
        top_dosen: TopDosenDto[];
        metadata: {
            tahun_ajaran?: string;
            semester?: number;
            limit?: number;
            total_records: number;
        };
    };
}