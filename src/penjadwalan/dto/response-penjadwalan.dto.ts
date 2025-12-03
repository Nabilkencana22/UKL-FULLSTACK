export class ResponsePenjadwalanDto {
    status: string;
    message: string;
    data: {
        id: number;
        id_dosen: number;
        id_matakuliah: number;
        jadwal: string;
        ruangan: string;
        semester: number;
        tahun_ajaran: string;
        nama_dosen?: string;
        nama_matakuliah?: string;
        sks?: number;
    };
}

export class ResponsePenjadwalanListDto {
    status: string;
    message: string;
    data: Array<{
        id: number;
        id_dosen: number;
        id_matakuliah: number;
        jadwal: string;
        ruangan: string;
        semester: number;
        tahun_ajaran: string;
        nama_dosen?: string;
        nama_matakuliah?: string;
        sks?: number;
    }>;
}