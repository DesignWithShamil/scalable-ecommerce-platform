import React, { useEffect, useState } from "react";
import {
  getAllUsersAPI,
  updateUserAPI,
  deleteUserAPI,
} from "../../services/api/allusers";

function CustomerList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getAllUsersAPI();
      setUsers(response.data.users);
    } catch (err) {
      setError("Failed to load customers.");
    } finally {
      setLoading(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────
  const handleDelete = async (username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`))
      return;
    try {
      setActionLoading(true);
      setActionError(null);
      await deleteUserAPI(username);
      setUsers((prev) => prev.filter((u) => u.username !== username));
    } catch (err) {
      setActionError("Failed to delete user. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  // ── Edit / Save ─────────────────────────────────────────
  const handleSaveEdit = async () => {
    const roleMap = {
      admin: { is_superuser: true, is_staff: true },
      staff: { is_superuser: false, is_staff: true },
      customer: { is_superuser: false, is_staff: false },
    };
    const derived = roleMap[editingUser.role] ?? {};
    const payload = { ...editingUser, ...derived };

    try {
      setActionLoading(true);
      setActionError(null);
      const response = await updateUserAPI(editingUser.username, payload);
      setUsers((prev) =>
        prev.map((u) =>
          u.username === editingUser.username ? response.data.user : u,
        ),
      );
      setEditingUser(null);
    } catch (err) {
      setActionError("Failed to update user. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const ROLES = ["admin", "staff", "customer"];

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "" ||
      (statusFilter === "active" && u.is_active === true) ||
      (statusFilter === "inactive" && u.is_active === false);

    const matchesRole = roleFilter === "" || u.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const roleBadge = {
    admin: "bg-red-50 text-red-600",
    staff: "bg-purple-50 text-purple-700",
    customer: "bg-blue-50 text-blue-600",
  };

  // ── Loading / Error states ──────────────────────────────
  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
        Loading customers…
      </div>
    );

  if (error)
    return (
      <div className="flex items-center justify-center h-64 text-red-500 text-sm">
        {error}
      </div>
    );

  // ── Render ──────────────────────────────────────────────
  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen">
      {/* Global action error banner */}
      {actionError && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center justify-between">
          {actionError}
          <button
            onClick={() => setActionError(null)}
            className="ml-4 text-red-400 hover:text-red-600 font-medium"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Customers</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Manage and view all users
          </p>
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Search username or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-52"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 sm:flex-none"
          >
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 sm:flex-none"
          >
            <option value="">All roles</option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider w-10">
                  #
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Username
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">
                  Email
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Role
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">
                  Status
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-16 text-gray-400 text-sm"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((user, index) => (
                  <tr
                    key={user.username}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-5 py-4 text-gray-400">{index + 1}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                          {getInitials(user.username)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {user.username}
                          </p>
                          {user.is_superuser && (
                            <p className="text-xs text-gray-400">Superuser</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-500 hidden md:table-cell">
                      {user.email}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${roleBadge[user.role] || "bg-gray-100 text-gray-500"}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4 hidden sm:table-cell">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${user.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${user.is_active ? "bg-green-500" : "bg-gray-400"}`}
                        />
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingUser({ ...user })}
                          disabled={actionLoading}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user.username)}
                          disabled={actionLoading}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3 px-1">
        {filtered.length} user{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* ── Edit Modal ── */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-5">
              Edit User
            </h3>

            {/* Modal-level error */}
            {actionError && (
              <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg">
                {actionError}
              </div>
            )}

            <div className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={editingUser.username}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, username: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={editingUser.email}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, email: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Role
                </label>
                <select
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, role: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </option>
                  ))}
                </select>
                <div className="mt-2">
                  <span
                    className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${roleBadge[editingUser.role] || "bg-gray-100 text-gray-500"}`}
                  >
                    {editingUser.role}
                  </span>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Status
                </label>
                <select
                  value={editingUser.is_active ? "active" : "inactive"}
                  onChange={(e) =>
                    setEditingUser({
                      ...editingUser,
                      is_active: e.target.value === "active",
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-6">
              <button
                onClick={() => {
                  setEditingUser(null);
                  setActionError(null);
                }}
                disabled={actionLoading}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={actionLoading}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    Saving…
                  </>
                ) : (
                  "Save changes"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerList;
