// Profile.jsx - Admin Profile Page
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User_profileAPI } from "../../services/api/authAPi";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    username: "",
    email: "",
    role: "",
    phone: "",
    address: "",
    createdAt: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: "",
    phone: "",
    address: "",
  });
  const [updateSuccess, setUpdateSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await User_profileAPI();

        if (res.status === 200) {
          setUser(res.data);
          console.log(res.data);

          setEditForm({
            username: res.data.username || "",
            phone: res.data.phone || "",
            address: res.data.address || "",
          });
        } else if (res.status === 401) {
          localStorage.clear();
          navigate("/login", { replace: true });
        } else {
          setError("Failed to load profile");
        }
      } catch (err) {
        setError("An error occurred while fetching your profile");
        console.error("Profile fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (confirmLogout) {
      localStorage.clear();
      navigate("/", { replace: true });
    }
  };

  const handleResetPassword = () => {
    navigate("/resetpassword");
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateSuccess("");
    try {
      // API call to update profile
      // const res = await updateProfileAPI(editForm);
      // if (res.status === 200) {
      //   setUser({...user, ...editForm});
      //   setUpdateSuccess("Profile updated successfully!");
      //   setIsEditing(false);
      // }

      // Mock success for demonstration
      setTimeout(() => {
        setUser({ ...user, ...editForm });
        setUpdateSuccess("Profile updated successfully!");
        setIsEditing(false);
      }, 1000);
      // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to update profile");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Admin Badge */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Profile</h1>
            <p className="text-gray-600 mt-2">
              Manage your administrator account information
            </p>
          </div>
          <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full text-sm font-semibold">
            {user.role?.toUpperCase() || "ADMIN"}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Success Alert */}
        {updateSuccess && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">{updateSuccess}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile Information */}
          <div className="lg:col-span-2">
            {/* Personal Information Card */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Personal Information
                  </h2>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>
              </div>

              {isEditing ? (
                <form
                  onSubmit={handleUpdateProfile}
                  className="px-6 py-5 space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={editForm.username}
                      onChange={handleEditChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={editForm.phone}
                      onChange={handleEditChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={editForm.address}
                      onChange={handleEditChange}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({
                          username: user.username,
                          phone: user.phone || "",
                          address: user.address || "",
                        });
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="px-6 py-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <div className="w-24 flex-shrink-0">
                        <p className="text-sm font-medium text-gray-500">
                          Full Name
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900 font-medium">
                          {user.username || "Not provided"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <div className="w-24 flex-shrink-0">
                        <p className="text-sm font-medium text-gray-500">
                          Email
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <div className="w-24 flex-shrink-0">
                        <p className="text-sm font-medium text-gray-500">
                          Phone
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">
                          {user.phone || "Not provided"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <div className="w-24 flex-shrink-0">
                        <p className="text-sm font-medium text-gray-500">
                          Address
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">
                          {user.address || "Not provided"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                      <div className="w-24 flex-shrink-0">
                        <p className="text-sm font-medium text-gray-500">
                          Member Since
                        </p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">
                          {formatDate(user.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Statistics Card */}
            <div className="bg-white shadow rounded-lg overflow-hidden mt-6">
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">
                  Admin Overview
                </h2>
              </div>
              <div className="px-6 py-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-indigo-50 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-indigo-600">156</p>
                    <p className="text-xs text-gray-600 mt-1">Total Products</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600">1,234</p>
                    <p className="text-xs text-gray-600 mt-1">Total Orders</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600">892</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Total Customers
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600">$45.2K</p>
                    <p className="text-xs text-gray-600 mt-1">Revenue</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Account Settings */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">
                  Account Settings
                </h2>
              </div>
              <div className="px-6 py-5 space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        Administrator
                      </p>
                      <p className="text-xs text-indigo-600 font-medium mt-1">
                        Full Access
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleResetPassword}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                      />
                    </svg>
                    <span className="ml-3 text-sm font-medium text-gray-700">
                      Reset Password
                    </span>
                  </div>
                  <span className="text-gray-400">→</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-4 bg-red-50 rounded-lg hover:bg-red-100 transition"
                >
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    <span className="ml-3 text-sm font-medium text-red-700">
                      Logout
                    </span>
                  </div>
                  <span className="text-red-400">→</span>
                </button>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white shadow rounded-lg overflow-hidden mt-6">
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">
                  Quick Actions
                </h2>
              </div>
              <div className="px-6 py-5 space-y-3">
                <button
                  onClick={() => navigate("/admin/products")}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Manage Products
                  </span>
                </button>
                <button
                  onClick={() => navigate("/admin/orders")}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="text-sm font-medium text-gray-700">
                    View Orders
                  </span>
                </button>
                <button
                  onClick={() => navigate("/admin/customers")}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Manage Customers
                  </span>
                </button>
                <button
                  onClick={() => navigate("/admin/reports")}
                  className="w-full text-left px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <span className="text-sm font-medium text-gray-700">
                    View Reports
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
