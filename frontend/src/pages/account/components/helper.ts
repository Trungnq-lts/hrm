export const convertDataUpdateMe = (v: Partial<API.UserListItem>): API.UserUpdateForm => {
  return {
    address: v.address,
    birthday: v.birthday,
    fullname: v.fullname,
    phone: v.phone,
    note: v.note,
  };
};
