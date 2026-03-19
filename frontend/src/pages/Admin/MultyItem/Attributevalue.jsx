import React, { useEffect, useState } from "react";
import {
  getAttributeValues,
  createAttributeValue,
  updateAttributeValue,
  deleteAttributeValue,
} from "../../../services/api/AttributeApi";

import { getAttributeTypes } from "../../../services/api/AttributetypeApi";

function Attribute() {
  const [Attributes, setAttributes] = useState([]);
  const [types, setTypes] = useState([]);
  const [name, setName] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [filterType, setFilterType] = useState("");
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Fetch Attributes and Types
  const fetchData = async (typeId = "") => {
    try {
      const typeRes = await getAttributeTypes();
      let typeList = [];

      if (typeRes.status === 200) {
        typeList = typeRes.data;
        setTypes(typeList);
      }

      const AttributeRes = await getAttributeValues(
        typeId ? `?attribute_type=${typeId}` : "",
      );

      if (AttributeRes.status === 200) {
        const mappedAttributes = AttributeRes.data.map((s) => ({
          ...s,
          attribute_type_name:
            typeList.find((t) => t.id === s.attribute_type)?.name || "",
        }));

        setAttributes(mappedAttributes);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData(filterType);
  }, [filterType]);

  // Open Add Modal
  const handleAddClick = () => {
    setName("");
    setSelectedType("");
    setEditId(null);
    setError("");
    setShowModal(true);
  };

  // Open Edit Modal
  const handleEditClick = (item) => {
    setName(item.name);
    setSelectedType(item.attribute_type);
    setEditId(item.id);
    setError("");
    setShowModal(true);
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !selectedType) {
      setError("Name and Attribute Type are required");
      return;
    }

    const payload = {
      name: name.trim(),
      attribute_type: parseInt(selectedType),
    };

    try {
      const res = editId
        ? await updateAttributeValue(editId, payload)
        : await createAttributeValue(payload);

      if ([200, 201, 204].includes(res.status)) {
        setShowModal(false);
        fetchData(filterType);
      } else {
        setError(
          res.data?.error ||
            res.data?.name?.[0] ||
            res.data?.attribute_type?.[0] ||
            "Something went wrong",
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.name?.[0] ||
          err.response?.data?.attribute_type?.[0] ||
          "Something went wrong",
      );
      console.error(err);
    }
  };

  // Confirm Delete
  const confirmDelete = async () => {
    try {
      await deleteAttributeValue(deleteId);
      setDeleteId(null);
      fetchData(filterType);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold">Attribute Management</h2>

        <button
          onClick={handleAddClick}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Add Attribute
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <select
          className="border p-2 rounded"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="">All Types</option>

          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Attribute List */}
      <div className="grid lg:grid-cols-2 gap-2">
        {Attributes.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center bg-gray-100 p-3 rounded"
          >
            <span className="font-medium">
              {item.name} ({item.attribute_type_name})
            </span>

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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-lg flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? "Edit Attribute" : "Add Attribute"}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Enter Attribute name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              >
                <option value="">Select Attribute Type</option>

                {types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>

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

export default Attribute;
