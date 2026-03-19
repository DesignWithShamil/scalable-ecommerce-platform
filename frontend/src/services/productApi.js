import axios from "axios";
import { PRODUCT_URL } from "./ServerUrl";

/**
 * Core API helper for the product service.
 *
 * @param {string} method       - HTTP method: GET | POST | PUT | PATCH | DELETE
 * @param {string} url          - Endpoint path, e.g. "products/" or "products/5/"
 * @param {object|FormData|null} body - Request body (null for GET/DELETE)
 * @param {boolean} isFormData  - Pass true when body is a FormData (file uploads)
 * @param {URLSearchParams|object|null} params - Query params for GET requests
 */
export const productApi = async (
  method,
  url,
  body = null,
  isFormData = false,
  params = null,
) => {
  const token = localStorage.getItem("token");

  const headers = {};

  // Only set Content-Type for JSON bodies — let axios set multipart boundary for FormData
  if (body && !isFormData && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  // Normalise params: accept plain object or URLSearchParams
  let queryParams = null;
  if (params) {
    queryParams =
      params instanceof URLSearchParams
        ? Object.fromEntries(params.entries())
        : params;
  }

  const config = {
    method,
    url: `${PRODUCT_URL}${url}`,
    headers,
    ...(queryParams && { params: queryParams }),
    ...(body && method !== "GET" && method !== "DELETE" && { data: body }),
  };

  try {
    const response = await axios(config);
    return response;
  } catch (error) {
    if (error.response) {
      console.error(
        `[productApi] ${method} ${url} →`,
        error.response.status,
        error.response.data,
      );
      throw error;
    } else {
      console.error(`[productApi] ${method} ${url} → No response from server`);
      throw {
        response: {
          status: 500,
          data: { message: "Server not responding" },
        },
      };
    }
  }
};
