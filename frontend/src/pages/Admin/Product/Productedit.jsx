import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTypes } from "../../../services/api/typeApi";
import { getCategories } from "../../../services/api/categoryApi";
import { getSubCategories } from "../../../services/api/subcategoryApi";
import { getAttributeTypes } from "../../../services/api/AttributetypeApi";
import {
  getProduct,
  updateProduct,
  updateProductVariant,
  createProductVariant,
  createProductMedia,
  deleteProductMedia,
  createProductSpecification,
  updateProductSpecification,
  deleteProductSpecification,
} from "../../../services/api/productAddApi";

function cartesian(arrays) {
  if (!arrays.length) return [[]];
  return arrays.reduce(
    (acc, curr) => acc.flatMap((a) => curr.map((b) => [...a, b])),
    [[]],
  );
}
function comboKey(combo) {
  return combo
    .map((v) => v.id)
    .sort()
    .join("_");
}
function suggestSku(combo) {
  return combo.map((v) => v.name.toUpperCase().replace(/\s+/g, "-")).join("-");
}

export default function ProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [types, setTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [attributeTypes, setAttributeTypes] = useState([]);

  const [selectedType, setSelectedType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [initialSubCategoryName, setInitialSubCategoryName] = useState("");

  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [specifications, setSpecifications] = useState([]);

  const [selectedAttrs, setSelectedAttrs] = useState([]);
  const [variantData, setVariantData] = useState({});

  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const [existingMedia, setExistingMedia] = useState([]);
  const [mediaToDelete, setMediaToDelete] = useState([]);

  const mediaInputRef = useRef();
  const bulkRefs = useRef({});

  useEffect(() => {
    async function fetchAllData() {
      setIsLoading(true);
      try {
        const [typesRes, attrRes, productRes] = await Promise.all([
          getTypes(),
          getAttributeTypes(),
          getProduct(id),
        ]);

        const globalTypes = typesRes.data || typesRes;
        const globalAttrs = attrRes.data || attrRes;
        const product = productRes.data || productRes;

        setTypes(globalTypes);
        setAttributeTypes(globalAttrs);

        setProductName(product.name || "");
        setDescription(product.description || "");
        setIsActive(product.is_active ?? true);

        if (product.subcategory) {
          setSubCategory(String(product.subcategory));
          setInitialSubCategoryName(
            product.subcategory_name || "Keep existing subcategory",
          );
        }

        if (product.specifications?.length > 0) {
          setSpecifications(
            product.specifications.map((s) => ({
              id: s.id,
              key: s.key,
              value: s.value,
              _isNew: false,
              _deleted: false,
            })),
          );
        } else {
          setSpecifications([
            { id: null, key: "", value: "", _isNew: true, _deleted: false },
          ]);
        }

        if (product.media?.length > 0) {
          setExistingMedia(
            product.media.map((m) => ({
              id: m.id,
              url: m.file,
              type: m.media_type,
            })),
          );
        }

        if (product.variants?.length > 0) {
          const prefilledVariants = {};
          const rebuiltSelectedAttrs = {};

          product.variants.forEach((v) => {
            const combo = v.attributes_details || [];
            const k = comboKey(combo);
            prefilledVariants[k] = {
              id: v.id,
              sku: v.sku || "",
              price: v.price,
              mrp: v.mrp,
              stock: v.stock,
              is_active: v.is_active,
            };

            combo.forEach((attrVal) => {
              const parentAttrType = globalAttrs.find((a) =>
                a.values.some((val) => val.id === attrVal.id),
              );
              if (parentAttrType) {
                if (!rebuiltSelectedAttrs[parentAttrType.id]) {
                  rebuiltSelectedAttrs[parentAttrType.id] = {
                    attrId: parentAttrType.id,
                    attrName: parentAttrType.name,
                    values: [],
                  };
                }
                const already = rebuiltSelectedAttrs[
                  parentAttrType.id
                ].values.find((val) => val.id === attrVal.id);
                if (!already) {
                  rebuiltSelectedAttrs[parentAttrType.id].values.push(attrVal);
                }
              }
            });
          });

          setVariantData(prefilledVariants);
          setSelectedAttrs(Object.values(rebuiltSelectedAttrs));
        }
      } catch (err) {
        console.error("Failed to load product data:", err);
        alert("Failed to load product data. It may have been deleted.");
        navigate("/admin/productslist");
      } finally {
        setIsLoading(false);
      }
    }

    if (id) fetchAllData();
  }, [id, navigate]);

  useEffect(() => {
    if (!selectedType) {
      setCategories([]);
      return;
    }
    getCategories(selectedType)
      .then((r) => setCategories(r.data || r))
      .catch(console.error);
    setSelectedCategory("");
  }, [selectedType]);

  useEffect(() => {
    if (!selectedType) {
      setSubCategories([]);
      return;
    }
    getSubCategories(selectedType, selectedCategory)
      .then((r) => setSubCategories(r.data || r))
      .catch(console.error);
  }, [selectedType, selectedCategory]);

  const combos = cartesian(
    selectedAttrs.filter((a) => a.values.length > 0).map((a) => a.values),
  );

  const visibleSpecs = specifications.filter((s) => !s._deleted);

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
  };

  const addSpec = () =>
    setSpecifications((prev) => [
      ...prev,
      { id: null, key: "", value: "", _isNew: true, _deleted: false },
    ]);

  const removeSpec = (idx) => {
    const spec = visibleSpecs[idx];
    if (!spec) return;
    setSpecifications((prev) =>
      prev
        .map((s) => {
          if (s !== spec) return s;
          return s._isNew ? null : { ...s, _deleted: true };
        })
        .filter(Boolean),
    );
  };

  const updateSpec = (idx, field, val) => {
    const spec = visibleSpecs[idx];
    if (!spec) return;
    setSpecifications((prev) =>
      prev.map((s) => (s === spec ? { ...s, [field]: val } : s)),
    );
  };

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

  const removeNewMedia = (idx) => {
    setMediaFiles((p) => p.filter((_, i) => i !== idx));
    setMediaPreviews((p) => p.filter((_, i) => i !== idx));
  };

  const removeExistingMedia = (mediaId) => {
    setExistingMedia((p) => p.filter((m) => m.id !== mediaId));
    setMediaToDelete((p) => [...p, mediaId]);
  };

  const validate = () => {
    const errs = {};
    if (!productName.trim()) errs.name = "Required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);

    try {
      const payload = { name: productName, description, is_active: isActive };
      if (subCategory) payload.subcategory = subCategory;
      await updateProduct(id, payload);
      console.log("All Combos:", combos);

      await Promise.all(
        combos.map((combo) => {
          const k = comboKey(combo);
          const row = variantData[k] || {};
          const variantPayload = {
            product: id,
            sku: row.sku || suggestSku(combo),
            price: row.price || 0,
            mrp: row.mrp || null,
            stock: row.stock || 0,
            is_active: row.is_active !== false,
            attributes: combo.map((v) => v.id),
          };
          return row.id
            ? updateProductVariant(row.id, variantPayload)
            : createProductVariant(variantPayload);
        }),
      );

      if (mediaToDelete.length > 0) {
        await Promise.all(
          mediaToDelete.map((mediaId) => deleteProductMedia(mediaId)),
        );
      }

      if (mediaFiles.length > 0) {
        await Promise.all(
          mediaFiles.map((file) => {
            const fd = new FormData();
            fd.append("product", id);
            fd.append("file", file);
            fd.append(
              "media_type",
              file.type.startsWith("video") ? "video" : "image",
            );
            return createProductMedia(fd);
          }),
        );
      }

      const specsToDelete = specifications.filter((s) => s._deleted && s.id);
      const specsToCreate = specifications.filter(
        (s) => s._isNew && !s._deleted && s.key.trim() && s.value.trim(),
      );
      const specsToUpdate = specifications.filter(
        (s) =>
          !s._isNew && !s._deleted && s.id && s.key.trim() && s.value.trim(),
      );

      await Promise.all([
        ...specsToDelete.map((s) => deleteProductSpecification(s.id)),
        ...specsToCreate.map((s) =>
          createProductSpecification({
            product: id,
            key: s.key.trim(),
            value: s.value.trim(),
          }),
        ),
        ...specsToUpdate.map((s) =>
          updateProductSpecification(s.id, {
            key: s.key.trim(),
            value: s.value.trim(),
          }),
        ),
      ]);

      alert("Product updated successfully!");
      navigate("/admin/productslist");
    } catch (err) {
      console.error(err);
      alert("Error saving product. Check console.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading product…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 px-3 sm:px-4 lg:px-6">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
              Edit Product
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
              Product ID: {id}
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/productslist")}
            className="self-start sm:self-auto flex-shrink-0 px-3 py-2 sm:px-4 border border-gray-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            ← Back to Products
          </button>
        </div>

        {/* ── Section 1: Basic Info ───────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-4 sm:px-6 py-3">
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-widest uppercase">
              1 · Basic Information
            </h2>
          </div>
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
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
                className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  errors.name ? "border-red-400" : "border-gray-200"
                }`}
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Change SubCategory */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                Change SubCategory{" "}
                <span className="text-gray-400 normal-case font-normal">
                  (optional)
                </span>
              </label>
              {/* Stack all 3 on mobile, 3-col on md+ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Type
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  >
                    <option value="">-- Change Type --</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    disabled={!selectedType}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  >
                    <option value="">
                      {selectedType
                        ? "-- Select Category --"
                        : "Select Type first"}
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 md:col-span-1">
                  <label className="block text-xs text-gray-400 mb-1">
                    SubCategory
                  </label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  >
                    {/* Show placeholder only when no type is selected */}
                    {!selectedType && (
                      <option value={subCategory}>
                        {initialSubCategoryName}
                      </option>
                    )}

                    {/* Show loaded subcategories when type is selected */}
                    {selectedType && subCategories.length === 0 && (
                      <option value="">-- No subcategories found --</option>
                    )}

                    {subCategories.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </select>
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
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className={`relative flex-shrink-0 w-10 h-5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-400 ${
                  isActive ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    isActive ? "translate-x-5" : ""
                  }`}
                />
              </button>
              <span className="text-sm text-gray-600">
                {isActive
                  ? "Active — visible in store"
                  : "Inactive — hidden from store"}
              </span>
            </div>
          </div>
        </div>

        {/* ── Section 2: Variants ─────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-widest uppercase">
              2 · Product Variants
            </h2>
            {combos.length > 0 && (
              <span className="flex-shrink-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                {combos.length} variant{combos.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
            {/* Attribute type pills */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                Manage Attribute Types
              </label>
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
                      className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
                        active
                          ? "bg-green-500 border-green-500 text-white"
                          : "bg-white border-gray-200 text-gray-500 hover:border-green-300"
                      }`}
                    >
                      {attr.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Attribute value selectors */}
            {selectedAttrs.map((sa) => {
              const attr = attributeTypes.find((a) => a.id === sa.attrId);
              if (!attr) return null;
              return (
                <div
                  key={sa.attrId}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-3 sm:p-4"
                >
                  <div className="mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {attr.name}
                    </span>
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
                <div className="bg-amber-50 border-b border-amber-100 px-3 sm:px-4 py-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
                      Bulk Fill →
                    </span>
                    <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2">
                      {["price", "mrp", "stock"].map((f) => (
                        <div key={f} className="flex items-center gap-1">
                          <input
                            type="number"
                            placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                            onChange={(e) =>
                              (bulkRefs.current[f] = e.target.value)
                            }
                            className="w-full sm:w-24 border border-amber-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-amber-400"
                          />
                          <button
                            onClick={() => applyBulk(f)}
                            className="flex-shrink-0 text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-lg font-bold hover:bg-amber-300 transition-colors"
                          >
                            Apply
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Scrollable table on mobile */}
                <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-gray-700 text-white text-xs uppercase tracking-widest">
                        <th className="px-3 sm:px-4 py-2.5 text-left whitespace-nowrap">
                          Variant
                        </th>
                        <th className="px-2 sm:px-3 py-2.5 text-left whitespace-nowrap">
                          SKU
                        </th>
                        <th className="px-2 sm:px-3 py-2.5 text-left whitespace-nowrap">
                          Price ₹
                        </th>
                        <th className="px-2 sm:px-3 py-2.5 text-left whitespace-nowrap">
                          MRP ₹
                        </th>
                        <th className="px-2 sm:px-3 py-2.5 text-left whitespace-nowrap">
                          Stock
                        </th>
                        <th className="px-2 sm:px-3 py-2.5 text-center whitespace-nowrap">
                          Active
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {combos.map((combo, i) => {
                        const k = comboKey(combo);
                        const row = variantData[k] || {};
                        return (
                          <tr
                            key={k}
                            className={`border-b border-gray-100 ${
                              i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                            }`}
                          >
                            <td className="px-3 sm:px-4 py-2.5">
                              <div className="flex flex-wrap gap-1 min-w-[80px]">
                                {combo.map((v) => (
                                  <span
                                    key={v.id}
                                    className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 whitespace-nowrap"
                                  >
                                    {v.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-2 sm:px-3 py-2">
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
                                className="w-24 sm:w-28 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-2 sm:px-3 py-2">
                              <input
                                type="number"
                                value={row.price ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "price", e.target.value)
                                }
                                className="w-16 sm:w-20 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-2 sm:px-3 py-2">
                              <input
                                type="number"
                                value={row.mrp ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "mrp", e.target.value)
                                }
                                className="w-16 sm:w-20 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-2 sm:px-3 py-2">
                              <input
                                type="number"
                                value={row.stock ?? ""}
                                onChange={(e) =>
                                  setVariantField(k, "stock", e.target.value)
                                }
                                className="w-14 sm:w-16 border border-gray-200 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-green-400"
                              />
                            </td>
                            <td className="px-2 sm:px-3 py-2 text-center">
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
              </div>
            )}
          </div>
        </div>

        {/* ── Section 3: Specifications ───────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-widest uppercase">
              3 · Product Specifications
            </h2>
            <span className="flex-shrink-0 text-gray-400 text-xs">
              {visibleSpecs.filter((s) => s.key && s.value).length} spec
              {visibleSpecs.filter((s) => s.key && s.value).length !== 1
                ? "s"
                : ""}
            </span>
          </div>
          <div className="p-4 sm:p-6 space-y-3">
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
            {visibleSpecs.map((spec, idx) => (
              <div
                key={spec.id ?? `new-${idx}`}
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
                  disabled={visibleSpecs.length === 1}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  title={spec._isNew ? "Remove row" : "Delete specification"}
                >
                  {spec._isNew ? "✕" : "🗑"}
                </button>
              </div>
            ))}

            {/* Add row */}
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

            {/* Live preview badges */}
            {visibleSpecs.some((s) => s.key && s.value) && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
                {visibleSpecs
                  .filter((s) => s.key && s.value)
                  .map((s, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${
                        s._isNew
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-blue-50 text-blue-700 border-blue-100"
                      }`}
                    >
                      <span className="font-bold">{s.key}:</span>
                      <span>{s.value}</span>
                      {s._isNew && (
                        <span className="text-green-400 font-semibold">
                          new
                        </span>
                      )}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Section 4: Media ────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gray-800 px-4 sm:px-6 py-3">
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-widest uppercase">
              4 · Product Media
            </h2>
          </div>
          <div className="p-4 sm:p-6 space-y-4">
            {/* Upload dropzone */}
            <div
              onClick={() => mediaInputRef.current?.click()}
              className="flex flex-col items-center justify-center w-full h-28 sm:h-32 border-2 border-dashed border-green-200 rounded-xl cursor-pointer bg-green-50 hover:bg-green-100 transition-colors"
            >
              <span className="text-xl sm:text-2xl mb-1">🖼️</span>
              <span className="text-xs sm:text-sm font-semibold text-green-600 text-center px-2">
                Click to upload new images / videos
              </span>
              <span className="text-xs text-gray-400 mt-0.5">
                PNG, JPG, MP4 supported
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

            {/* Media grid — responsive columns */}
            {(existingMedia.length > 0 || mediaPreviews.length > 0) && (
              <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">
                {existingMedia.map((m) => (
                  <div
                    key={m.id}
                    className="relative group aspect-square rounded-xl overflow-hidden border-2 border-gray-300 bg-gray-100"
                  >
                    {m.type === "video" ? (
                      <video
                        src={m.url}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={m.url}
                        alt="Existing"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeExistingMedia(m.id)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs items-center justify-center hidden group-hover:flex font-bold"
                    >
                      ×
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-xs text-center py-0.5">
                      saved
                    </div>
                  </div>
                ))}

                {mediaPreviews.map((m, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative group aspect-square rounded-xl overflow-hidden border-2 border-green-300 bg-gray-100"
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
                      onClick={() => removeNewMedia(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs items-center justify-center hidden group-hover:flex font-bold"
                    >
                      ×
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-green-500/70 text-white text-xs text-center py-0.5">
                      new
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Save / Cancel ───────────────────────────────────────────────── */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row pb-6 sm:pb-8">
          <button
            type="button"
            onClick={() => navigate("/admin/productslist")}
            className="w-full sm:w-auto px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm sm:text-base"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className={`flex-1 py-3 text-white font-bold rounded-xl shadow-lg transition-all text-sm sm:text-base ${
              isSaving
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            }`}
          >
            {isSaving ? "Saving Updates…" : "Update Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
