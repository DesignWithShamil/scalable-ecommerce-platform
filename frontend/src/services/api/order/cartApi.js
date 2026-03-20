import { orderApi } from "../../orderApi"; // You can also make a separate cartApi base if needed

// -------------------- Cart APIs --------------------

// Get current cart
export const getCart = () => {
  return orderApi("GET", "cart-items/"); // assumes endpoint is /cart/
};

// Add item to cart by variantId and quantity
export const addCartItem = (data) => {
  // data = { variant: 31, quantity: 2 }
  return orderApi("POST", "cart-items/", data);
};

// Update cart item quantity
export const updateCartItem = (id, data) => {
  // id = cartItem id, data = { quantity: 3 }
  return orderApi("PATCH", `cart-items/${id}/`, data);
};

// Remove cart item
export const deleteCartItem = (id) => {
  return orderApi("DELETE", `cart-items/${id}/`);
};

// Clear entire cart
export const clearCart = () => {
  return orderApi("DELETE", "cart-items/clear/");
};
