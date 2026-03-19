import { commonApi } from "../commonApi";

// Get All Users
export const getAllUsersAPI = () => {
  return commonApi("GET", "users/");
};

// Update User
export const updateUserAPI = (username, data) => {
  return commonApi("PUT", `users/${username}/update/`, data);
};

// Delete User
export const deleteUserAPI = (username) => {
  return commonApi("DELETE", `users/${username}/delete/`);
};
