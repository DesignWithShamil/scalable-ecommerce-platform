import React, { useEffect, useState } from "react";
import {
  getSubCategories,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
} from "../../../services/api/subcategoryApi";
import { getCategories } from "../../../services/api/categoryApi";
import { getTypes } from "../../../services/api/typeApi";
const BASE_URL = "http://127.0.0.1:8000/";

function SubCategoryPage() {
  // ================= STATES =================
  const [types, setTypes] = useState([]);

  const [filterCategories, setFilterCategories] = useState([]);
  const [modalCategories, setModalCategories] = useState([]);

  const [subCategories, setSubCategories] = useState([]);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [modalType, setModalType] = useState("");
  const [modalCategory, setModalCategory] = useState("");

  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);

  // ✅ Inside modal errors
  const [error, setError] = useState("");

  // ✅ Outside modal messages (success/delete)
  const [message, setMessage] = useState("");
  const [msgType, setMsgType] = useState(""); // "success" | "error"

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  // ================= HELPER: Parse Django errors =================
  const parseDjangoError = (errData) => {
    if (!errData) return "Something went wrong";
    if (typeof errData === "string") return errData;
    if (typeof errData === "object") {
      const msgs = Object.entries(errData)
        .map(([field, val]) => {
          const msg = Array.isArray(val) ? val[0] : val;
          const label = field.charAt(0).toUpperCase() + field.slice(1);
          return `${label}: ${msg}`;
        })
        .join("\n");
      return msgs || "Something went wrong";
    }
    return "Something went wrong";
  };

  // ================= SHOW MESSAGE =================
  const showMsg = (msg, type = "success") => {
    setMessage(msg);
    setMsgType(type);
    setTimeout(() => setMessage(""), 3000);
  };

  // ================= FETCH TYPES =================
  const fetchTypes = async () => {
    try {
      const res = await getTypes();
      if (res.status === 200) setTypes(res.data);
    } catch {
      console.error("Failed to fetch types");
    }
  };

  // ================= FETCH FILTER CATEGORIES =================
  const fetchFilterCategories = async (typeId) => {
    try {
      const res = await getCategories(typeId);
      if (res.status === 200) setFilterCategories(res.data);
    } catch {
      console.error("Failed to fetch categories");
    }
  };

  // ================= FETCH MODAL CATEGORIES =================
  const fetchModalCategories = async (typeId) => {
    try {
      const res = await getCategories(typeId);
      if (res.status === 200) setModalCategories(res.data);
    } catch {
      console.error("Failed to fetch modal categories");
    }
  };

  // ================= FETCH SUBCATEGORIES =================
  const fetchSubCategories = async (typeId = "", categoryId = "") => {
    try {
      setLoading(true);
      const res = await getSubCategories(typeId, categoryId);
      if (res.status === 200) setSubCategories(res.data);
    } catch {
      console.error("Failed to fetch subcategories");
    } finally {
      setLoading(false);
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchTypes();
    fetchSubCategories();
  }, []);

  // ================= FILTER HANDLERS =================
  const handleTypeChangeFilter = async (typeId) => {
    setFilterType(typeId);
    setFilterCategory("");
    setFilterCategories([]);
    if (typeId) await fetchFilterCategories(typeId);
    fetchSubCategories(typeId, "");
  };

  const handleCategoryChangeFilter = (categoryId) => {
    setFilterCategory(categoryId);
    fetchSubCategories(filterType, categoryId);
  };

  // ================= FORM RESET =================
  const resetForm = () => {
    setName("");
    setModalType("");
    setModalCategory("");
    setModalCategories([]);
    setEditId(null);
    setImageFile(null);
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview("");
    setError("");
  };

  // ================= ADD CLICK =================
  const handleAddClick = () => {
    resetForm();
    setShowModal(true);
  };

  // ================= EDIT CLICK =================
  const handleEditClick = async (item) => {
    resetForm();
    setName(item.name);
    setEditId(item.id);
    setModalType(item.type_id);
    setModalCategory(item.category);

    // Load categories for this type in modal
    const res = await getCategories(item.type_id);
    if (res.status === 200) setModalCategories(res.data);

    if (item.image) {
      const img = item.image.startsWith("http")
        ? item.image
        : `${BASE_URL}${item.image}`;
      setImagePreview(img);
    }

    setShowModal(true);
  };

  // ================= IMAGE CHANGE =================
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Frontend validation
    if (!name.trim()) return setError("Name is required");
    if (!modalType) return setError("Type is required");
    if (!modalCategory) return setError("Category is required");
    if (!editId && !imageFile) return setError("Image is required");

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("category", parseInt(modalCategory));

    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      let res;

      if (editId) {
        res = await updateSubCategory(editId, formData, true);
      } else {
        res = await createSubCategory(formData, true);
      }

      if (res.status === 200 || res.status === 201) {
        resetForm();
        setShowModal(false);

        fetchSubCategories(filterType, filterCategory);

        showMsg(
          editId
            ? "SubCategory updated successfully"
            : "SubCategory added successfully",
          "success",
        );
      }
    } catch (err) {
      // FIX 3: Collect ALL backend serializer errors into one readable message
      const errData = err.response?.data;
      let errMsg = "Something went wrong";

      if (errData && typeof errData === "object") {
        const allErrors = Object.entries(errData)
          .map(([field, msgs]) => {
            const msg = Array.isArray(msgs) ? msgs[0] : msgs;
            return `${field}: ${msg}`;
          })
          .join(" | ");

        if (allErrors) errMsg = allErrors;
      } else if (typeof errData === "string") {
        errMsg = errData;
      }

      setError(errMsg);
    }
  };

  // ================= DELETE =================
  const confirmDelete = async () => {
    try {
      await deleteSubCategory(deleteItem.id);
      setDeleteItem(null);
      fetchSubCategories(filterType, filterCategory);

      // ✅ Delete success outside modal
      showMsg("SubCategory deleted successfully", "success");
    } catch {
      showMsg("Delete failed", "error");
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold">SubCategory Management</h2>
        <button
          onClick={handleAddClick}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add SubCategory
        </button>
      </div>

      {/* ✅ SUCCESS / ERROR MESSAGE — outside modal only */}
      {message && (
        <div
          className={`px-4 py-3 rounded mb-4 text-sm whitespace-pre-line ${
            msgType === "success"
              ? "bg-green-100 border border-green-400 text-green-700"
              : "bg-red-100 border border-red-400 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* FILTERS */}
      <div className="flex gap-3 mb-4">
        <select
          className="border p-2 rounded"
          value={filterType}
          onChange={(e) => handleTypeChangeFilter(e.target.value)}
        >
          <option value="">All Types</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          className="border p-2 rounded"
          value={filterCategory}
          onChange={(e) => handleCategoryChangeFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {filterCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}

      {/* SUBCATEGORY CARDS */}
      <div className="grid lg:grid-cols-2 gap-3">
        {subCategories.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-gray-100 p-3 rounded"
          >
            <div className="flex items-center gap-3">
              {item.image && (
                <img
                  src={
                    item.image.startsWith("http")
                      ? item.image
                      : `${BASE_URL}${item.image}`
                  }
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded"
                />
              )}
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-500">
                  Type: {item.type_name} | Category: {item.category_name}
                </p>
              </div>
            </div>

            <div className="space-x-2">
              <button
                onClick={() => handleEditClick(item)}
                className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Edit
              </button>
              <button
                onClick={() => setDeleteItem(item)}
                className="px-3 py-1 bg-red-500 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-md flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Edit SubCategory" : "Add SubCategory"}
            </h3>

            <form onSubmit={handleSubmit}>
              {/* Type Dropdown */}
              <select
                value={modalType}
                onChange={async (e) => {
                  setModalType(e.target.value);
                  setModalCategory("");
                  setModalCategories([]);
                  if (e.target.value)
                    await fetchModalCategories(e.target.value);
                }}
                className="border p-2 rounded w-full mb-3"
              >
                <option value="">Select Type</option>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              {/* Category Dropdown — loads after type selected */}
              <select
                value={modalCategory}
                onChange={(e) => setModalCategory(e.target.value)}
                className="border p-2 rounded w-full mb-3"
                disabled={!modalType}
              >
                <option value="">
                  {modalType ? "Select Category" : "Select Type first"}
                </option>
                {modalCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Name */}
              <input
                type="text"
                placeholder="Enter subcategory name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              {/* Image Preview */}
              {imagePreview && (
                <div className="mb-2">
                  <p className="text-xs text-gray-500 mb-1">
                    {imageFile
                      ? "New image preview:"
                      : "Current image (upload new to change):"}
                  </p>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded border"
                  />
                </div>
              )}

              {/* File Input */}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="mb-3"
              />

              {error && (
                <p className="text-red-500 text-sm mb-2 whitespace-pre-line bg-red-50 border border-red-200 rounded px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowModal(false);
                  }}
                  className="px-4 py-2 bg-gray-400 text-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded"
                >
                  {editId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteItem && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/30 z-50">
          <div className="bg-white p-6 rounded w-80 text-center shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              Are you sure you want to delete{" "}
              <span className="font-bold text-red-600">{deleteItem.name}</span>?
            </h3>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setDeleteItem(null)}
                className="px-4 py-2 bg-gray-400 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SubCategoryPage;
