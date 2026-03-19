import { productApi } from "../productApi";

// Get Categories
export const getCategories = (typeId = "") => {
  if (typeId) {
    return productApi("GET", `categories/?type=${typeId}`);
  }
  return productApi("GET", "categories/");
};

export const getCategory = (id) => {
  return productApi("GET", `categories/${id}/`);
};

export const createCategory = (data) => {
  return productApi("POST", "categories/", data);
};

export const updateCategory = (id, data) => {
  return productApi("PATCH", `categories/${id}/`, data);
};

export const deleteCategory = (id) => {
  return productApi("DELETE", `categories/${id}/`);
};
