import { orderApi } from "../../orderApi";

// -------------------- Address APIs --------------------

// Get all addresses
export const getAddresses = () => {
  return orderApi("GET", "addresses/");
};

// Add new address
export const addAddress = (data) => {
  // data = { name, phone, address_line, city, state, pincode, is_default }
  return orderApi("POST", "addresses/", data);
};

// Update address
export const updateAddress = (id, data) => {
  return orderApi("PATCH", `addresses/${id}/`, data);
};

// Delete address
export const deleteAddress = (id) => {
  return orderApi("DELETE", `addresses/${id}/`);
};

// Set default address (optional custom endpoint)
export const setDefaultAddress = (id) => {
  return orderApi("PATCH", `addresses/${id}/set-default/`);
};
