import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Upload, Save, CheckCircle2, FolderPlus, Layers, Trash2 } from "lucide-react";
import { BASE_URL } from "../../config";
import { getSafeImageUrl } from "../../utils/imageUtils";

export default function CategoryManager() {
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Add Department form (title only)
  const [newDeptName, setNewDeptName] = useState("");
  const [creatingDept, setCreatingDept] = useState(false);

  // Add Category form (title + image, shared across all departments)
  const [newCatName, setNewCatName] = useState("");
  const [newCatFile, setNewCatFile] = useState(null);
  const [newCatPreview, setNewCatPreview] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  // Inline edits map keyed by ID
  const [deptEdits, setDeptEdits] = useState({});
  const [catEdits, setCatEdits] = useState({});
  const [savingId, setSavingId] = useState("");

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [deptRes, catRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/categories/get-maincategories`),
        axios.get(`${BASE_URL}/api/categories/get-subcategories?admin=true`),
      ]);
      const depts = deptRes.data?.categories || [];
      const cats = catRes.data?.subcategories || [];
      setDepartments(depts);
      setCategories(cats);

      const dMap = {};
      depts.forEach((d) => {
        dMap[d._id] = { name: d.name || "" };
      });
      setDeptEdits(dMap);

      const cMap = {};
      cats.forEach((c) => {
        cMap[c._id] = { name: c.name || "", file: null, preview: "" };
      });
      setCatEdits(cMap);
    } catch {
      setErrorMsg("Failed to load departments and categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const flashSuccess = (msg) => {
    setErrorMsg("");
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    setCreatingDept(true);
    setErrorMsg("");

    try {
      await axios.post(`${BASE_URL}/api/categories/main-category`, {
        name: newDeptName.trim(),
      });
      setNewDeptName("");
      flashSuccess("Department created and linked to all categories.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to create department.");
    } finally {
      setCreatingDept(false);
    }
  };

  const handleCreateCat = async (e) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatFile) {
      setErrorMsg("Please enter a category title and upload an image.");
      return;
    }
    setCreatingCat(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("name", newCatName.trim());
      formData.append("imageUrl", newCatFile);

      await axios.post(`${BASE_URL}/api/categories/sub-category`, formData);
      setNewCatName("");
      setNewCatFile(null);
      setNewCatPreview("");
      flashSuccess("Category created and available across all departments.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to create category.");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleSaveDept = async (id) => {
    const edit = deptEdits[id];
    if (!edit || !edit.name.trim()) return;
    setSavingId(id);
    setErrorMsg("");

    try {
      await axios.put(`${BASE_URL}/api/categories/main-category/${id}`, {
        name: edit.name.trim(),
      });
      flashSuccess("Department updated.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to update department.");
    } finally {
      setSavingId("");
    }
  };

  const handleSaveCat = async (id) => {
    const edit = catEdits[id];
    if (!edit || !edit.name.trim()) return;
    setSavingId(id);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("name", edit.name.trim());
      if (edit.file) formData.append("imageUrl", edit.file);

      await axios.put(`${BASE_URL}/api/categories/sub-category/${id}`, formData);
      flashSuccess("Category updated.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to update category.");
    } finally {
      setSavingId("");
    }
  };

  const handleDeleteDept = async (id, name) => {
    if (!window.confirm(`Delete department "${name}"?`)) return;
    setSavingId(id);
    setErrorMsg("");

    try {
      await axios.delete(`${BASE_URL}/api/categories/main-category/${id}`);
      flashSuccess("Department deleted.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to delete department.");
    } finally {
      setSavingId("");
    }
  };

  const handleDeleteCat = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    setSavingId(id);
    setErrorMsg("");

    try {
      await axios.delete(`${BASE_URL}/api/categories/sub-category/${id}`);
      flashSuccess("Category deleted.");
      await fetchAll();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to delete category.");
    } finally {
      setSavingId("");
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-2 border-[#B69A65]/30 border-t-[#B69A65] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in">
      {statusMsg && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Create Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Department (Title Only) */}
        <form
          onSubmit={handleCreateDept}
          className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 border-b border-black/5 pb-3">
              <Layers size={18} className="text-[#B69A65]" />
              <div>
                <h2 className="font-display text-2xl text-[#171717]">Add Department</h2>
                <p className="text-[11px] text-gray-400">Title only — all categories are automatically available.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                Department Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 18k PVD, 18k, 316L Stainless Steel"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                className="w-full bg-[#FAF8F4] border border-black/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#B69A65]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creatingDept}
            className="w-full h-12 rounded-full bg-[#171717] text-white text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[#B69A65] hover:text-[#171717] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus size={15} />
            {creatingDept ? "Adding..." : "Add Department"}
          </button>
        </form>

        {/* Add Category / SubCategory (Title + Image, Common to All Departments) */}
        <form
          onSubmit={handleCreateCat}
          className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-2.5 border-b border-black/5 pb-3">
            <FolderPlus size={18} className="text-[#B69A65]" />
            <div>
              <h2 className="font-display text-2xl text-[#171717]">Add Category (SubCategory)</h2>
              <p className="text-[11px] text-gray-400">Title &amp; image — shared across all departments.</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Category Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Earrings, Bangles, Rings, Necklaces"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full bg-[#FAF8F4] border border-black/10 rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:border-[#B69A65]"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0EBE3] hover:bg-[#B69A65]/20 text-xs font-semibold text-[#171717] transition-colors">
              <Upload size={14} />
              <span>{newCatFile ? "Change Image" : "Upload Category Image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setNewCatFile(f);
                    setNewCatPreview(URL.createObjectURL(f));
                  }
                }}
              />
            </label>
            {newCatPreview && (
              <img src={newCatPreview} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-black/10" />
            )}
          </div>

          <button
            type="submit"
            disabled={creatingCat}
            className="w-full h-12 rounded-full bg-[#171717] text-white text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-[#B69A65] hover:text-[#171717] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus size={15} />
            {creatingCat ? "Adding..." : "Add Category"}
          </button>
        </form>
      </div>

      {/* Existing Departments List */}
      <section className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="border-b border-black/5 pb-3">
          <h3 className="font-display text-2xl text-[#171717]">Departments ({departments.length})</h3>
          <p className="text-xs text-gray-500">All categories below are automatically available under every department.</p>
        </div>

        {departments.length === 0 ? (
          <p className="text-xs text-gray-400 py-4">No departments yet. Add your first department above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.map((dept) => {
              const edit = deptEdits[dept._id] || { name: dept.name };
              return (
                <div
                  key={dept._id}
                  className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF8F4] border border-black/5"
                >
                  <input
                    type="text"
                    value={edit.name}
                    onChange={(e) =>
                      setDeptEdits((prev) => ({
                        ...prev,
                        [dept._id]: { name: e.target.value },
                      }))
                    }
                    className="flex-1 bg-white border border-black/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-[#B69A65]"
                  />

                  <button
                    type="button"
                    onClick={() => handleSaveDept(dept._id)}
                    disabled={savingId === dept._id}
                    className="px-4 py-2 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#B69A65] hover:text-[#171717] transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                  >
                    <Save size={12} />
                    {savingId === dept._id ? "Saving..." : "Save"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteDept(dept._id, dept.name)}
                    disabled={savingId === dept._id}
                    title="Delete department"
                    className="p-2 rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition-colors shrink-0 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Existing Categories List */}
      <section className="bg-white border border-black/5 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="border-b border-black/5 pb-3">
          <h3 className="font-display text-2xl text-[#171717]">Categories &amp; Images ({categories.length})</h3>
          <p className="text-xs text-gray-500">Click any category image to upload a replacement, or edit its title.</p>
        </div>

        {categories.length === 0 ? (
          <p className="text-xs text-gray-400 py-4">No categories yet. Add your first category above.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => {
              const edit = catEdits[cat._id] || {
                name: cat.name,
                preview: "",
              };
              const imgSrc = edit.preview || (cat.imageUrl ? getSafeImageUrl(cat.imageUrl) : "");
              return (
                <div
                  key={cat._id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-[#FAF8F4] border border-black/5"
                >
                  <label className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#F0EBE3] border border-black/10 shrink-0 cursor-pointer group">
                    {imgSrc ? (
                      <img src={imgSrc} alt={cat.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 text-center px-1">
                        No Image
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                      <Upload size={14} />
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setCatEdits((prev) => ({
                            ...prev,
                            [cat._id]: { ...edit, file: f, preview: URL.createObjectURL(f) },
                          }));
                        }
                      }}
                    />
                  </label>

                  <div className="flex-1 w-full space-y-1">
                    <input
                      type="text"
                      value={edit.name}
                      onChange={(e) =>
                        setCatEdits((prev) => ({
                          ...prev,
                          [cat._id]: { ...edit, name: e.target.value },
                        }))
                      }
                      className="w-full bg-white border border-black/10 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:border-[#B69A65]"
                    />
                    <p className="text-[10px] text-gray-400">Shared across all departments • Click image to change</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSaveCat(cat._id)}
                      disabled={savingId === cat._id}
                      className="px-4 py-2.5 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#B69A65] hover:text-[#171717] transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Save size={12} />
                      {savingId === cat._id ? "Saving..." : "Save"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCat(cat._id, cat.name)}
                      disabled={savingId === cat._id}
                      title="Delete category"
                      className="p-2.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
