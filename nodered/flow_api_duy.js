const danhSach = [
    { ten: "Nguyễn Duy", biet_danh: "nguyenduyk23tnut", mssv: "K235480106102", lop: "K59KTP", chi_so: 120 },
    { ten: "Nguyễn Duy", biet_danh: "duy_k23", mssv: "K235480106102", lop: "K59KTP", chi_so: 250 },
    { ten: "Nguyễn Duy", biet_danh: "nguyenduy_web", mssv: "K235480106102", lop: "K59KTP", chi_so: 380 }
];

let tongChiSo = 0;
const ketQua = danhSach.map((item, idx) => {
    tongChiSo += item.chi_so;
    return {
        stt: idx + 1,
        ten: item.ten,
        biet_danh: item.biet_danh,
        mssv: item.mssv,
        lop: item.lop,
        chi_so: item.chi_so,
        muc: item.chi_so >= 300 ? "Cao" : item.chi_so >= 200 ? "Trung bình" : "Thấp"
    };
});

msg.headers = {
    "Content-Type": "application/json; charset=utf-8"
};

msg.payload = {
    ok: 1,
    msg: "thành công",
    ten: "Nguyễn Duy",
    biet_danh: "nguyenduyk23tnut",
    tong_chi_so: tongChiSo,
    danh_sach: ketQua
};

return msg;
