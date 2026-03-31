import axios from "axios";
import { ORDER_URL } from "./ServerUrl";

/**
 * Reusable Order API function
 * @param {string} method  - HTTP method: GET | POST | PATCH | DELETE
 * @param {string} url     - Endpoint path (appended to ORDER_URL)
 * @param {object|null} body   - Request body (ignored for GET)
 * @param {object|null} params - Query params (filters, pagination, ordering)
 */
export const orderApi = async (method, url, body = null, params = null) => {
  const token = localStorage.getItem("token");

  const headers = {};

  // Set Content-Type only for non-FormData bodies
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Attach auth token if present
  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  const config = {
    method,
    url: `${ORDER_URL}${url}`,
    headers,
    params, // Query string params (filters + pagination)
  };

  // Attach body only for non-GET requests
  if (method !== "GET" && body) {
    config.data = body;
  }

  try {
    const response = await axios(config);
    // Return response.data directly — callers don't need to unwrap
    return response.data;
  } catch (error) {
    if (error.response) {
      // Re-throw backend error object so callers can read .message / .detail
      throw error.response.data;
    }
    throw { message: "Server not responding. Please try again.", status: 500 };
  }
};
