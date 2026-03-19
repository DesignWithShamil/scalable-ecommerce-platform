import { productApi } from "../productApi";

export const getTypes = () => {
  return productApi("GET", "types/");
};

export const getType = (id) => {
  return productApi("GET", `types/${id}/`);
};

export const createType = (data) => {
  return productApi("POST", "types/", data);
};

export const updateType = (id, data) => {
  return productApi("PATCH", `types/${id}/`, data);
};

export const deleteType = (id) => {
  return productApi("DELETE", `types/${id}/`);
};
