import axios from "axios";
import { BASE_URL } from "./ServerUrl";

export const commonApi = async (method, url, body = null) => {
  const token = localStorage.getItem("token");

  const headers = {};

  // If NOT FormData → send JSON
  if (!(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  const config = {
    method: method,
    url: `${BASE_URL}${url}`,
    headers: headers,
  };

  if (method !== "GET" && body) {
    config.data = body;
  }

  try {
    const response = await axios(config);
    return response;
  } catch (error) {
    
    // Throw backend error so component catch can read it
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
