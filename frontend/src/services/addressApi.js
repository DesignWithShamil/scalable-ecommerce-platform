import axios from "axios";
import { ORDER_URL } from "./ServerUrl";

// Reusable order API function
export const orderApi = async (method, url, body = null) => {
  const token = localStorage.getItem("token"); // Get auth token if any

  const headers = {};

  // If body is NOT FormData, send as JSON
  if (!(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Add token if present
  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  const config = {
    method: method,
    url: `${ORDER_URL}${url}`,
    headers: headers,
  };

  if (method !== "GET" && body) {
    config.data = body;
  }

  try {
    const response = await axios(config);
    return response;
  } catch (error) {
    // Throw backend error so component can catch
    if (error.response) {
      throw error;
    } else {
      throw {
        response: {
          status: 500,
          data: { message: "Server not responding" },
        },
      };
    }
  }
};
