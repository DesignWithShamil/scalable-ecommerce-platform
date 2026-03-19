import { productApi } from "../productApi";

/**
 * Fetch all attribute types
 */
export const getAttributeTypes = () => {
  return productApi("GET", "attribute-types/");
};

/**
 * Fetch single attribute type
 */
export const getAttributeType = (id) => {
  return productApi("GET", `attribute-types/${id}/`);
};

/**
 * Create attribute type
 */
export const createAttributeType = (data) => {
  return productApi("POST", "attribute-types/", data);
};

/**
 * Update attribute type
 */
export const updateAttributeType = (id, data) => {
  return productApi("PATCH", `attribute-types/${id}/`, data);
};

/**
 * Delete attribute type
 */
export const deleteAttributeType = (id) => {
  return productApi("DELETE", `attribute-types/${id}/`);
};
