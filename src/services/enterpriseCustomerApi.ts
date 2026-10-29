import { EnterpriseFormValues } from "../types/typesCustomer";

export const hanldeDataApi = (customer: EnterpriseFormValues) => {
  return {
    ...customer,
    charterCapital: Number(customer.charterCapital),
    revenue2021: Number(customer.revenue2021),
    foundedDate: new Date(customer.foundedDate).toISOString(),
    contacts: customer.contacts.map((contact) => {
      return {
        ...contact,
        birthday: contact.birthday
          ? new Date(contact.birthday).toISOString()
          : null,
        gender: Number(contact.gender),
      };
    }),
    leader: {
      ...customer.leader,
      birthday: customer.leader.birthday
        ? new Date(customer.leader.birthday).toISOString()
        : null,
      gender: Number(customer.leader.gender),
    },
  };
};

//addEnterpriseCustomer
export const addEnterpriseCustomer = async (customer: EnterpriseFormValues) => {
  const res = await fetch("/api/EnterpriseCustomer", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(hanldeDataApi(customer)),
  });
  if (!res.ok) {
    const errorText = await res.json();
    console.log(errorText);
    throw new Error(errorText);
  }
  return await res.json();
};

//getEnterpriseCustomer
export const getEnterpriseCustomer = async (loginCode: string) => {
  const res = await fetch(`/api/EnterpriseCustomer/bylogincode/${loginCode}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Lấy thông tin khách hàng thất bại");
  }
  return await res.json();
};
