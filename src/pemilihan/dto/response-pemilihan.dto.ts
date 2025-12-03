export class ResponsePemilihanDto {
    status: string;
    message: string;
    data: {
        mahasiswa_id: number;
        matakuliah_ids: number[];
        total_sks: number;
        jadwal?: Array<{
            id_matakuliah: number;
            nama_matakuliah: string;
            jadwal: string;
            ruangan: string;
            sks: number;
            nama_dosen: string;
        }>;
    };
}

export class ResponseJadwalMahasiswaDto {
    status: string;
    message: string;
    data: {
        mahasiswa_id: number;
        jadwal: Array<{
            id_matakuliah: number;
            nama_matakuliah: string;
            jadwal: string;
            ruangan: string;
            sks: number;
            nama_dosen: string;
            semester: number;
            tahun_ajaran: string;
        }>;
        total_sks: number;
    };
}