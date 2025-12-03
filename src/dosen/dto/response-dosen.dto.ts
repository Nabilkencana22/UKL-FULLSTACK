export class ResponseDosenDto {
    status: string;
    message: string;
    data: {
        nidn: number;
        nama_dosen: string;
        jenis_kelamin: string;
        alamat: string;
    };
}

export class ResponseDosenListDto {
    status: string;
    message: string;
    data: Array<{
        nidn: number;
        nama_dosen: string;
        jenis_kelamin: string;
        alamat: string;
    }>;
}