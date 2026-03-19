import React, { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../../services/api/categoryApi";
import { getTypes } from "../../../services/api/typeApi";

const BASE_URL = "http://127.0.0.1:8000";

function Category() {
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);

  const [name, setName] = useState("");
  const [typeId, setTypeId] = useState("");
  const [editId, setEditId] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [msgType, setMsgType] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  // ================= FETCH CATEGORIES =================

  const fetchCategories = async (type = "") => {
    try {
      setLoading(true);

      const res = await getCategories(type);

      if (res.status === 200) {
        setCategories(res.data);
      }
    } catch {
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  // ================= FETCH TYPES =================

  const fetchTypes = async () => {
    try {
      const res = await getTypes();

      if (res.status === 200) {
        setTypes(res.data);
      }
    } catch {
      setError("Failed to load types");
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchTypes();
  }, []);

  // ================= RESET FORM =================

  const resetForm = () => {
    setName("");
    setTypeId("");
    setEditId(null);
    setImageFile(null);
    setImagePreview("");
    setError("");
  };

  // ================= ADD CLICK =================

  const handleAddClick = () => {
    setError("");
    resetForm();
    setShowModal(true);
  };

  // ================= EDIT CLICK =================

  const handleEditClick = (item) => {
    setError("");
    setName(item.name);
    setTypeId(item.type);
    setEditId(item.id);

    if (item.image) {
      const img = item.image.startsWith("http")
        ? item.image
        : `${BASE_URL}${item.image}`;

      setImagePreview(img);
    } else {
      setImagePreview("");
    }

    setImageFile(null);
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

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    if (!typeId) {
      setError("Type is required");
      return;
    }

    // FIX 1: On edit, allow existing image (imagePreview) without requiring a new file
    if (!editId && !imageFile) {
      setError("Image is required");
      return;
    }

    const formData = new FormData();

    formData.append("name", name.trim());
    formData.append("type", parseInt(typeId));

    // FIX 2: Only append image if a new file was selected (don't send old URL as file)
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      let res;

      if (editId) {
        res = await updateCategory(editId, formData, true);
      } else {
        res = await createCategory(formData, true);
      }

      if (res.status === 200 || res.status === 201) {
        resetForm();
        setShowModal(false);

        setMessage(
          editId
            ? "Category updated successfully"
            : "Category added successfully",
        );

        setMsgType("success");

        fetchCategories();

        setTimeout(() => {
          setMessage("");
        }, 3000);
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
      const res = await deleteCategory(deleteItem.id);

      if (res.status === 200 || res.status === 204) {
        fetchCategories();
      }

      setDeleteItem(null);

      setMessage("Category deleted successfully");
      setMsgType("success");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch {
      setMessage("Delete failed");
      setMsgType("error");
    }
  };

  return (
    <div className="p-6">
      {/* Header */}

      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold">Category Management</h2>

        <button
          onClick={handleAddClick}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Category
        </button>
      </div>

      {/* MESSAGE */}

      {message && (
        <div
          className={`px-4 py-3 rounded mb-4 text-sm ${
            msgType === "success"
              ? "bg-green-100 border border-green-400 text-green-700"
              : "bg-red-100 border border-red-400 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* FILTER */}

      <div className="mb-4">
        <select
          className="border p-2 rounded"
          onChange={(e) => fetchCategories(e.target.value)}
        >
          <option value="">All Types</option>

          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="text-center py-5 text-gray-500">
          Loading categories...
        </div>
      )}

      {/* CATEGORY LIST */}

      <div className="grid lg:grid-cols-2 gap-3">
        {categories.map((item) => (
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
                <p className="text-sm text-gray-500">Type: {item.type_name}</p>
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
        <div className="fixed inset-0 backdrop-blur-md flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Edit Category" : "Add Category"}
            </h3>

            <form onSubmit={handleSubmit}>
              <select
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              >
                <option value="">Select Type</option>

                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Enter category name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              {/* FIX 4: Show existing image preview with a label when editing */}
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

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="mb-3"
              />

              {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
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
        <div className="fixed inset-0 flex justify-center items-center bg-black/30">
          <div className="bg-white p-6 rounded w-80 text-center shadow-lg">
            <h3 className="text-lg font-semibold mb-4">
              Are you sure you want to delete
              <span className="font-bold text-red-600"> {deleteItem.name}</span>
              ?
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

export default Category;
