export class ResponseMahasiswaDto {
    status: string;
    message: string;
    data: {
        nim: string;
        nama_mahasiswa: string;
        jenis_kelamin: string;
        jurusan: string;
        username: string;
    };
}

export class ResponseMahasiswaListDto {
    status: string;
    message: string;
    data: Array<{
        nim: string;
        nama_mahasiswa: string;
        jenis_kelamin: string;
        jurusan: string;
        username: string;
    }>;
}