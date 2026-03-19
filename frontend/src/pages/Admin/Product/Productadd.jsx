import React, { useState, useEffect, useRef } from "react";
import { getTypes } from "../../../services/api/typeApi";
import { getCategories } from "../../../services/api/categoryApi";
import { getSubCategories } from "../../../services/api/subcategoryApi";
import { getAttributeTypes } from "../../../services/api/AttributetypeApi";
import {
  createProduct,
  createProductVariant,
  createProductMedia,
  createProductSpecification, // ← add this to your productAddApi
} from "../../../services/api/productAddApi";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cartesian(arrays) {
  if (!arrays.length) return [[]];
  return arrays.reduce(
    (acc, curr) => acc.flatMap((a) => curr.map((b) => [...a, b])),
    [[]],
  );
}

function comboKey(combo) {
  return combo.map((v) => v.id).join("_");
}

function suggestSku(combo) {
  return combo.map((v) => v.name.toUpperCase().replace(/\s+/g, "-")).join("-");
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProductAdd() {
  // Cascade selects
  const [types, setTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [attributeTypes, setAttributeTypes] = useState([]);

  const [selectedType, setSelectedType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [subSearch, setSubSearch] = useState("");

  // Product fields
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Specifications
  const [specifications, setSpecifications] = useState([
    { key: "", value: "" },
  ]);

  // Attributes & variants
  const [selectedAttrs, setSelectedAttrs] = useState([]);
  const [variantData, setVariantData] = useState({});

  // Media
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const mediaInputRef = useRef();

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Bulk fill refs
  const bulkRefs = useRef({});

  // ── Fetch data ──────────────────────────────────────────────────────────────

  useEffect(() => {
    getTypes()
      .then((r) => setTypes(r.data || r))
      .catch(console.error);
    getAttributeTypes()
      .then((r) => setAttributeTypes(r.data || r))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedType) {
      setCategories([]);
      setSelectedCategory("");
      return;
    }
    getCategories(selectedType)
      .then((r) => setCategories(r.data || r))
      .catch(console.error);
    setSelectedCategory("");
    setSubCategory("");
  }, [selectedType]);

  useEffect(() => {
    getSubCategories(selectedType, selectedCategory)
      .then((r) => setSubCategories(r.data || r))
      .catch(console.error);
    setSubCategory("");
  }, [selectedType, selectedCategory]);

  // ── Derived ─────────────────────────────────────────────────────────────────

  const combos = cartesian(
    selectedAttrs.filter((a) => a.values.length > 0).map((a) => a.values),
  );

  const filteredSubs = subCategories.filter((sc) =>
    sc.name.toLowerCase().includes(subSearch.toLowerCase()),
  );

  // ── Attribute helpers ───────────────────────────────────────────────────────

  const toggleAttrType = (attr) => {
    const exists = selectedAttrs.find((a) => a.attrId === attr.id);
    if (exists) {
      setSelectedAttrs(selectedAttrs.filter((a) => a.attrId !== attr.id));
    } else {
      setSelectedAttrs([
        ...selectedAttrs,
        { attrId: attr.id, attrName: attr.name, values: [] },
      ]);
    }
  };

  const toggleAttrValue = (attrId, val) => {
    setSelectedAttrs(
      selectedAttrs.map((a) => {
        if (a.attrId !== attrId) return a;
        const has = a.values.find((v) => v.id === val.id);
        return {
          ...a,
          values: has
            ? a.values.filter((v) => v.id !== val.id)
            : [...a.values, val],
        };
      }),
    );
  };

  const selectAllValues = (attrId) => {
    const attr = attributeTypes.find((a) => a.id === attrId);
    setSelectedAttrs(
      selectedAttrs.map((a) =>
        a.attrId === attrId ? { ...a, values: [...attr.values] } : a,
      ),
    );
  };

  // ── Variant helpers ─────────────────────────────────────────────────────────

  const setVariantField = (key, field, val) => {
    setVariantData((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: val },
    }));
  };

  const applyBulk = (field) => {
    const val = bulkRefs.current[field];
    if (!val) return;
    const next = { ...variantData };
    combos.forEach((combo) => {
      const k = comboKey(combo);
      next[k] = { ...next[k], [field]: val };
    });
    setVariantData(next);
    bulkRefs.current[field] = "";
    const el = document.getElementById(`bulk_${field}`);
    if (el) el.value = "";
  };

  // ── Specification helpers ───────────────────────────────────────────────────

  const addSpec = () =>
    setSpecifications((prev) => [...prev, { key: "", value: "" }]);

  const removeSpec = (idx) =>
    setSpecifications((prev) => prev.filter((_, i) => i !== idx));

  const updateSpec = (idx, field, val) =>
    setSpecifications((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)),
    );

  // ── Media helpers ───────────────────────────────────────────────────────────

  const handleMediaAdd = (e) => {
    const files = Array.from(e.target.files);
    setMediaFiles((p) => [...p, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) =>
        setMediaPreviews((p) => [
          ...p,
          { name: file.name, url: ev.target.result, type: file.type },
        ]);
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = (idx) => {
    setMediaFiles((p) => p.filter((_, i) => i !== idx));
    setMediaPreviews((p) => p.filter((_, i) => i !== idx));
  };

  // ── Validate & Save ─────────────────────────────────────────────────────────

  const validate = () => {
    const errs = {};
    if (!productName.trim()) errs.name = "Required";
    if (!subCategory) errs.subCategory = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetForm = () => {
    setProductName("");
    setDescription("");
    setIsActive(true);
    setSelectedType("");
    setSelectedCategory("");
    setSubCategory("");
    setSubSearch("");
    setSelectedAttrs([]);
    setVariantData({});
    setMediaFiles([]);
    setMediaPreviews([]);
    setSpecifications([{ key: "", value: "" }]);
    setErrors({});
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      const res = await createProduct({
        name: productName,
        description,
        subcategory: subCategory,
        is_active: isActive,
      });
      const newId = res.data?.id || res.id;
      if (!newId) throw new Error("No product ID returned");

      // Save variants
      await Promise.all(
        combos.map((combo) => {
          const k = comboKey(combo);
          const row = variantData[k] || {};
          return createProductVariant({
            product: newId,
            sku: row.sku || suggestSku(combo),
            price: row.price || 0,
            mrp: row.mrp || null,
            stock: row.stock || 0,
            is_active: row.is_active !== false,
            attributes: combo.map((v) => v.id),
          });
        }),
      );

      // Save media
      await Promise.all(
        mediaFiles.map((file) => {
          const fd = new FormData();
          fd.append("product", newId);
          fd.append("file", file);
          fd.append(
            "media_type",
            file.type.startsWith("video") ? "video" : "image",
          );
          return createProductMedia(fd);
        }),
      );

      // Save specifications (skip empty rows)
      const validSpecs = specifications.filter(
        (s) => s.key.trim() && s.value.trim(),
      );
      await Promise.all(
        validSpecs.map((s) =>
          createProductSpecification({
            product: newId,
            key: s.key.trim(),
            value: s.value.trim(),
          }),
        ),
      );

      alert("Product saved successfully!");
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Error saving product. Check console.");
    } finally {
      setIsSaving(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Add New Product</h1>
          <p className="text-sm text-gray-400 mt-1">
            Fill in all sections and save
          </p>
        </div>

        {/* ── Section 1: Basic Info ──────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-6 py-3">
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">
              1 · Basic Information
            </h2>
          </div>
          <div className="p-6 space-y-5">
            {/* Product Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                Product Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => {
                  setProductName(e.target.value);
                  setErrors((p) => ({ ...p, name: "" }));
                }}
                placeholder="e.g. Classic Cotton Kurta"
                className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-300 ${errors.name ? "border-red-400" : "border-gray-200"}`}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Category Cascade */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                Category Filter &amp; SubCategory{" "}
                <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Type */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400"
                  >
                    <option value="">All Types</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    disabled={!selectedType}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {selectedType ? "All Categories" : "Select Type first"}
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SubCategory with search */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    SubCategory
                  </label>
                  <div className="relative mb-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-xs pointer-events-none">
                      🔍
                    </span>
                    <input
                      type="text"
                      value={subSearch}
                      onChange={(e) => setSubSearch(e.target.value)}
                      placeholder="Search…"
                      className="w-full pl-7 pr-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>
                  <select
                    value={subCategory}
                    onChange={(e) => {
                      setSubCategory(e.target.value);
                      setErrors((p) => ({ ...p, subCategory: "" }));
                    }}
                    className={`w-full px-3 py-2.5 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400 ${errors.subCategory ? "border-red-400" : "border-gray-200"}`}
                  >
                    <option value="">Select SubCategory</option>
                    {filteredSubs.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </select>
                  {errors.subCategory && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.subCategory}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe the product…"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none placeholder-gray-300"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`relative w-10 h-5 rounded-full transition-colors ${isActive ? "bg-green-500" : "bg-gray-300"}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isActive ? "translate-x-5" : ""}`}
                />
              </button>
              <span className="text-sm text-gray-600">
                {isActive ? "Active — visible in store" : "Inactive — hidden"}
              </span>
            </div>
          </div>
        </div>

        {/* ── Section 2: Variants ────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-6 py-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">
              2 · Product Variants
            </h2>
            {combos.length > 0 && (
              <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                {combos.length} variants
              </span>
            )}
          </div>
          <div className="p-6 space-y-5">
            {/* Attribute type toggles */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                Select Attribute Types
              </label>
              {attributeTypes.length === 0 ? (
                <p className="text-xs text-gray-400">
                  No attribute types found.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {attributeTypes.map((attr) => {
                    const active = selectedAttrs.find(
                      (a) => a.attrId === attr.id,
                    );
                    return (
                      <button
                        key={attr.id}
                        type="button"
                        onClick={() => toggleAttrType(attr)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
                          active
                            ? "bg-green-500 border-green-500 text-white"
                            : "bg-white border-gray-200 text-gray-500 hover:border-green-300"
                        }`}
                      >
                        {attr.name}
                        {active && active.values.length > 0 && (
                          <span className="ml-1 bg-white/30 rounded-full px-1">
                            {active.values.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Value pickers for selected attribute types */}
            {selectedAttrs.map((sa) => {
              const attr = attributeTypes.find((a) => a.id === sa.attrId);
              if (!attr) return null;
              return (
                <div
                  key={sa.attrId}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {attr.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectAllValues(sa.attrId)}
                      className="text-xs text-green-600 font-semibold hover:underline"
                    >
                      Select All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {attr.values.map((val) => {
                      const checked = sa.values.find((v) => v.id === val.id);
                      return (
                        <button
                          key={val.id}
                          type="button"
                          onClick={() => toggleAttrValue(sa.attrId, val)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                            checked
                              ? "bg-green-500 text-white border-green-500"
                              : "bg-white text-gray-600 border-gray-200 hover:border-green-300"
                          }`}
                        >
                          {val.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Variant table */}
            {combos.length > 0 && (
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                {/* Bulk fill */}
                <div className="bg-amber-50 border-b border-amber-100 px-4 py-3 flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
                    Bulk Fill →
                  </span>
                  {["price", "mrp", "stock"].map((f) => (
                    <div key={f} className="flex items-center gap-1">
                      <input
                        id={`bulk_${f}`}
                        type="number"
                        placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                        onChange={(e) => (bulkRefs.current[f] = e.target.value)}
                        className="w-24 border border-amber-200 rounded-lg px-2 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                      />
                      <button
                        type="button"
                        onClick={() => applyBulk(f)}
                        className="text-xs bg-amber-200 hover:bg-amber-300 text-amber-800 px-2 py-1 rounded-lg font-bold transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-gray-700 text-white text-xs uppercase tracking-widest">
                        <th className="px-4 py-2.5 text-left">Variant</th>
                        <th className="px-3 py-2.5 text-left">SKU</th>
                        <th className="px-3 py-2.5 text-left">Price ₹</th>
                        <th className="px-3 py-2.5 text-left">MRP ₹</th>
                        <th className="px-3 py-2.5 text-left">Stock</th>
                        <th className="px-3 py-2.5 text-center">Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {combos.map((combo, i) => {
                        const k = comboKey(combo);
                        const row = variantData[k] || {};
                        return (
                          <tr
                            key={k}
                            className={`border-b border-gray-100 hover:bg-green-50/30 transition-colors ${
                              i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                            }`}
                          >
                            <td className="px-4 py-2.5">
                              <div className="flex flex-wrap gap-1">
                                {combo.map((v) => (
                                  <span
                                    key={v.id}
                                    className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700"
                                  >
                                    {v.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="text"
                                value={
                                  row.sku !== undefined
                                    ? row.sku
                                    : suggestSku(combo)
                                }
                                onChange={(e) =>
                                  setVariantField(k, "sku", e.target.value)
                                }
                                className="w-28 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={row.price ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "price", e.target.value)
                                }
                                placeholder="0"
                                className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={row.mrp ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "mrp", e.target.value)
                                }
                                placeholder="0"
                                className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                value={row.stock ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "stock", e.target.value)
                                }
                                placeholder="0"
                                className="w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-3 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={row.is_active !== false}
                                onChange={(e) =>
                                  setVariantField(
                                    k,
                                    "is_active",
                                    e.target.checked,
                                  )
                                }
                                className="w-4 h-4 accent-green-500"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 bg-gray-50 text-xs text-gray-400 border-t">
                  {combos.length} variant{combos.length !== 1 ? "s" : ""} will
                  be created
                </div>
              </div>
            )}

            {combos.length === 0 && selectedAttrs.length > 0 && (
              <p className="text-center text-gray-300 text-sm py-6 border-2 border-dashed border-gray-100 rounded-xl">
                Select values above to generate variants
              </p>
            )}
          </div>
        </div>

        {/* ── Section 3: Specifications ──────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-6 py-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">
              3 · Product Specifications
            </h2>
            <span className="text-gray-400 text-xs">
              {specifications.filter((s) => s.key && s.value).length} spec
              {specifications.filter((s) => s.key && s.value).length !== 1
                ? "s"
                : ""}{" "}
              ready
            </span>
          </div>
          <div className="p-6 space-y-3">
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2 px-1">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Key
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Value
              </span>
              <span className="w-7" />
            </div>

            {/* Spec rows */}
            {specifications.map((spec, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center"
              >
                <input
                  type="text"
                  value={spec.key}
                  onChange={(e) => updateSpec(idx, "key", e.target.value)}
                  placeholder="e.g. Material"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-300"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => updateSpec(idx, "value", e.target.value)}
                  placeholder="e.g. 100% Cotton"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-300"
                />
                <button
                  type="button"
                  onClick={() => removeSpec(idx)}
                  disabled={specifications.length === 1}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Remove row"
                >
                  ✕
                </button>
              </div>
            ))}

            {/* Add row button */}
            <button
              type="button"
              onClick={addSpec}
              className="mt-1 flex items-center gap-2 text-xs font-bold text-green-600 hover:text-green-700 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-sm leading-none">
                +
              </span>
              Add Specification
            </button>

            {/* Preview badge strip */}
            {specifications.some((s) => s.key && s.value) && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
                {specifications
                  .filter((s) => s.key && s.value)
                  .map((s, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-blue-50 text-blue-700 border border-blue-100"
                    >
                      <span className="font-bold">{s.key}:</span>
                      <span>{s.value}</span>
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Section 4: Media ───────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-6 py-3">
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">
              4 · Product Media
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div
              onClick={() => mediaInputRef.current?.click()}
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-green-200 rounded-xl cursor-pointer bg-green-50 hover:bg-green-100 transition-colors"
            >
              <span className="text-2xl mb-1">🖼️</span>
              <span className="text-sm font-semibold text-green-600">
                Click to upload images or videos
              </span>
              <span className="text-xs text-gray-400 mt-0.5">
                PNG, JPG, WEBP, MP4
              </span>
              <input
                ref={mediaInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleMediaAdd}
                className="hidden"
              />
            </div>

            {mediaPreviews.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {mediaPreviews.map((m, idx) => (
                  <div
                    key={idx}
                    className="relative group aspect-square rounded-xl overflow-hidden border-2 border-green-200 bg-gray-100"
                  >
                    {m.type?.startsWith("video") ? (
                      <div className="w-full h-full flex items-center justify-center text-2xl">
                        🎬
                      </div>
                    ) : (
                      <img
                        src={m.url}
                        alt={m.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs items-center justify-center hidden group-hover:flex"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Save / Reset ───────────────────────────────────────────────── */}
        <div className="flex gap-3 pb-8">
          <button
            type="button"
            onClick={resetForm}
            className="px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className={`flex-1 py-3 text-white font-bold rounded-xl shadow-lg transition-all text-base ${
              isSaving
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            }`}
          >
            {isSaving ? "Saving…" : "Save Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
