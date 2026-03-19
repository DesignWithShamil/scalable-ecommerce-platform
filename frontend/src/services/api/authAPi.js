import { commonApi } from "../commonApi";

// =====================
// Registration
// =====================
export const registerAPI = (data) => {
  return commonApi("POST", "register/", data);
};

// =====================
// Login
// =====================
export const loginAPI = (data) => {
  return commonApi("POST", "login/", data);
};

// =====================
// Verify OTP
// =====================
export const verifyEmailAPI = (data) => {
  return commonApi("POST", "verify-otp/", data);
};

// =====================
// Forgot Password (Send OTP)
// =====================
export const passwordReset = (data) => {
  return commonApi("POST", "password-reset/", data);
};

// =====================
// Logout (JWT Blacklist)
// =====================
export const logoutAPI = (data) => {
  return commonApi("POST", "logout/", data);
};

export const User_profileAPI = (data) => {
  return commonApi("GET", "profile/", data);
};
