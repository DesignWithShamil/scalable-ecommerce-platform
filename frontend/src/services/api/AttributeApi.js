import { productApi } from "../productApi";

/**
 * Get all attribute values
 */
export const getAttributeValues = (query = "") => {
  return productApi("GET", `attribute-values/${query}`);
};

/**
 * Get single attribute value
 */
export const getAttributeValue = (id) => {
  return productApi("GET", `attribute-values/${id}/`);
};

/**
 * Create attribute value
 */
export const createAttributeValue = (data) => {
  return productApi("POST", "attribute-values/", data);
};

/**
 * Update attribute value
 */
export const updateAttributeValue = (id, data) => {
  return productApi("PATCH", `attribute-values/${id}/`, data);
};

/**
 * Delete attribute value
 */
export const deleteAttributeValue = (id) => {
  return productApi("DELETE", `attribute-values/${id}/`);
};
