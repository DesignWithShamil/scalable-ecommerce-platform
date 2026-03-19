import React, { useEffect, useState } from "react";
import {
  getAttributeTypes,
  createAttributeType,
  updateAttributeType,
  deleteAttributeType,
} from "../../../services/api/AttributetypeApi";

function Attributetype() {
  const [types, setTypes] = useState([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Fetch Types
  const fetchData = async () => {
    try {
      const res = await getAttributeTypes();
      if (res.status === 200) {
        setTypes(res.data);
      }
    } catch (err) {
      console.error("Fetch AttributeTypes Error:", err);
    }
  };

  useEffect(() => {
    fetchData();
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

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name is required");
      return;
    }

    try {
      let res;

      if (editId) {
        res = await updateAttributeType(editId, { name: trimmedName });
      } else {
        res = await createAttributeType({ name: trimmedName });
      }

      if ([200, 201].includes(res.status)) {
        setShowModal(false);
        fetchData();
      } else {
        const errData = res.data?.data || res.data || {};

        setError(
          errData?.name?.[0] ||
            errData?.non_field_errors?.[0] ||
            errData?.error ||
            "Something went wrong",
        );
      }
    } catch (err) {
      const errData = err.response?.data?.data || err.response?.data || {};

      setError(
        errData?.name?.[0] ||
          errData?.non_field_errors?.[0] ||
          errData?.error ||
          "Something went wrong",
      );

      console.error("AttributeType Submit Error:", errData);
    }
  };

  // Confirm Delete
  const confirmDelete = async () => {
    try {
      await deleteAttributeType(deleteId);
      setDeleteId(null);
      fetchData();
    } catch (err) {
      console.error("Delete AttributeType Error:", err);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold">Attribute Type Management</h2>

        <button
          onClick={handleAddClick}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Attribute Type
        </button>
      </div>

      {/* List */}
      <div className="grid lg:grid-cols-2 gap-3">
        {types.map((type) => (
          <div
            key={type.id}
            className="flex justify-between items-center bg-gray-100 p-3 rounded"
          >
            <span className="font-medium">{type.name}</span>

            <div className="space-x-2">
              <button
                onClick={() => handleEditClick(type)}
                className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Edit
              </button>

              <button
                onClick={() => setDeleteId(type.id)}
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
        <div className="fixed inset-0 backdrop-blur-lg flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Edit Attribute Type" : "Add Attribute Type"}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Enter Attribute type name"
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

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 flex justify-center items-center z-50">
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

export default Attributetype;
