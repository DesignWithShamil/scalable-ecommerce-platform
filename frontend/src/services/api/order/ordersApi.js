import { orderApi } from "../../orderApi";

// ─────────────────────────────────────────────────────────────────────────────
// CHECKOUT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Place a new order
 * @param {object} data - Cart / address / payment data
 */
export const placeOrder = (data) => {
  return orderApi("POST", "checkout/", data);
};

// ─────────────────────────────────────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get paginated + filtered orders
 * @param {object} filters - { status, year, month, page, page_size }
 *
 * Supported query params (match Django OrderFilter):
 *   status    — "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
 *   year      — number  (e.g. 2024)
 *   month     — number  (1-12)
 *   page      — number  (pagination)
 *   page_size — number  (items per page)
 */

export const getOrders = (params = {}) => {
  return orderApi("GET", "orders/", null, params);
};

/**
 * Get a single order by ID
 * @param {number|string} orderId
 */
export const getOrderDetails = (orderId) => {
  return orderApi("GET", `orders/${orderId}/`);
};

/**
 * Get the most recent order for the current user
 */
export const getLatestOrder = () => {
  return orderApi("GET", "orders/latest/");
};

// ─────────────────────────────────────────────────────────────────────────────
// CANCEL ORDER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Cancel an order (user — pending/confirmed only)
 * Uses RESTful detail action: POST /orders/{id}/cancel/
 * @param {number|string} orderId
 */
export const cancelOrder = (orderId) => {
  return orderApi("POST", "cancel-order/", {
    order_id: orderId,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN ONLY
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Update order status (admin)
 * @param {number|string} orderId
 * @param {string} status
 */
export const updateOrderStatus = (orderId, status) => {
  return orderApi("PATCH", `orders/${orderId}/update-status/`, {
    status,
  });
};