import { productApi } from "../productApi";

// ----------------------
// Products CRUD
// ----------------------

/**
 * getProducts accepts an optional URLSearchParams or plain object for backend filtering.
 * Example: getProducts({ type: 1, is_active: true })
 *          getProducts(new URLSearchParams({ subcategory: 3 }))
 */
export const getProducts = (params) =>
  productApi("GET", "products/", null, false, params);
export const getProduct = (id) => productApi("GET", `products/${id}/`);
export const createProduct = (data) => productApi("POST", "products/", data);

/**
 * updateProduct uses PATCH for partial updates (e.g. toggling is_active).
 * Use PUT only if you want to replace the entire object.
 */
export const updateProduct = (id, data) =>
  productApi("PATCH", `products/${id}/`, data);


export const deleteProduct = (id) => productApi("DELETE", `products/${id}/`);

// ----------------------
// Product Variants CRUD
// ----------------------
export const getProductVariants = (params) =>
  productApi("GET", "product-variants/", null, false, params);
export const getProductVariant = (id) =>
  productApi("GET", `product-variants/${id}/`);
export const createProductVariant = (data) =>
  productApi("POST", "product-variants/", data);
export const updateProductVariant = (id, data) =>
  productApi("PATCH", `product-variants/${id}/`, data);
export const deleteProductVariant = (id) =>
  productApi("DELETE", `product-variants/${id}/`);

// ----------------------
// Product Media CRUD
// ----------------------
export const getProductMedia = (params) =>
  productApi("GET", "product-media/", null, false, params);
export const getProductMediaById = (id) =>
  productApi("GET", `product-media/${id}/`);
export const createProductMedia = (data) =>
  productApi("POST", "product-media/", data, true); // true = FormData
export const updateProductMedia = (id, data) =>
  productApi("PUT", `product-media/${id}/`, data, true); // full replace with media
export const deleteProductMedia = (id) =>
  productApi("DELETE", `product-media/${id}/`);

// ----------------------
// Product Specifications CRUD
// ----------------------

export const getProductSpecifications = (params) =>
  productApi("GET", "product-specifications/", null, false, params);

export const getProductSpecification = (id) =>
  productApi("GET", `product-specifications/${id}/`);

export const createProductSpecification = (data) =>
  productApi("POST", "product-specifications/", data);

export const updateProductSpecification = (id, data) =>
  productApi("PATCH", `product-specifications/${id}/`, data);

export const deleteProductSpecification = (id) =>
  productApi("DELETE", `product-specifications/${id}/`);
