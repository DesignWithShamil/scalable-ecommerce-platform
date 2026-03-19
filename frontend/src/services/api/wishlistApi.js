import { productApi } from "../productApi";

// ----------------------
// wishlist CRUD
// ----------------------

// get wishlist items
export const getWishlist = () => productApi("GET", "wishlist/");

// add product to wishlist
export const createWishlist = (data) => productApi("POST", "wishlist/", data);

// delete wishlist item
export const deleteWishlist = (id) => productApi("DELETE", `wishlist/${id}/`);
