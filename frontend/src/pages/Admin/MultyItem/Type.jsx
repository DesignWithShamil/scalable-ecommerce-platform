import React, { useEffect, useState } from "react";
import {
  getTypes,
  createType,
  updateType,
  deleteType,
} from "../../../services/api/typeApi";

function Type() {
  const [types, setTypes] = useState([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Fetch
  const fetchTypes = async () => {
    const res = await getTypes();
    if (res.status === 200) {
      setTypes(res.data);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, []);

  // Open Add Modal
  const handleAddClick = () => {
    setName("");
    setEditId(null);
    setError("");
    setShowModal(true);
  };

  // Open Edit Modal
  const handleEditClick = (item) => {
    setName(item.name);
    setEditId(item.id);
    setError("");
    setShowModal(true);
  };

  // Submit Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    let res;

    if (editId) {
      res = await updateType(editId, { name });
    } else {
      res = await createType({ name });
    }

    if (res.status === 200 || res.status === 201) {
      setShowModal(false);
      fetchTypes();
    } else {
      setError(res.data?.name?.[0] || "Something went wrong");
    }
  };

  // Confirm Delete
  const confirmDelete = async () => {
    await deleteType(deleteId);
    setDeleteId(null);
    fetchTypes();
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold">Type Management</h2>
        <button
          onClick={handleAddClick}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Type
        </button>
      </div>
      <div className="grid lg:grid-cols-2 gap-2">
        {/* Type List */}
        {types.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-gray-100 p-3 rounded mb-2"
          >
            <span className="font-medium">{item.name}</span>

            <div className="space-x-2">
              <button
                onClick={() => handleEditClick(item)}
                className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Edit
              </button>

              <button
                onClick={() => setDeleteId(item.id)}
                className="px-3 py-1 bg-red-500 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0  backdrop-blur-lg flex justify-center items-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Edit Type" : "Add Type"}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Enter type name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0    flex justify-center items-center">
          <div className="bg-white p-6 rounded w-80 text-center">
            <h3 className="text-lg font-semibold mb-4">
              Are you sure you want to delete?
            </h3>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setDeleteId(null)}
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

export default Type;
