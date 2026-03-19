import { productApi } from "../productApi";

export const getSubCategories = (typeId = "", categoryId = "") => {
  let query = [];
  if (typeId) query.push(`type=${typeId}`);
  if (categoryId) query.push(`category=${categoryId}`);

  const queryString = query.length ? `?${query.join("&")}` : "";
  return productApi("GET", `subcategories/${queryString}`);
};

export const getSubCategory = (id) => {
  return productApi("GET", `subcategories/${id}/`);
};

export const createSubCategory = (data) => {
  return productApi("POST", "subcategories/", data);
};

export const updateSubCategory = (id, data) => {
  return productApi("PATCH", `subcategories/${id}/`, data);
};

export const deleteSubCategory = (id) => {
  return productApi("DELETE", `subcategories/${id}/`);
};
