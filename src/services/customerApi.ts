export const searchCustomer = async (
  type: number,
  status: number,
  text: string
) => {
  const res = await fetch(
    `/api/Member/count/bch/${type}/${status}?searchText=${text}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) {
    throw new Error("Phân trang thất bại");
  }
  return; // chưa thêm tí làm
};
