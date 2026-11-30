
const fs = require("fs");
const path = require("path");
const Product = require("../models/productModel");
const MainCategory = require("../models/mainCategoryModel");
const SubCategory = require("../models/subCategoryModel");

function removeLocalUpload(urlPath) {
  if (typeof urlPath !== "string" || !urlPath.startsWith("/uploads/")) return;
  const fullPath = path.join(__dirname, "..", urlPath);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (e) {
      console.warn("Could not remove upload file:", fullPath, e.message);
    }
  }
}

module.exports.getCategoriesAndCount = async (req, res) => {
  try {
    const categories = await Category.find().lean();
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const count = await Product.countDocuments({ category: cat._id });
        return { ...cat, productCount: count };
      })
    );
    res.json(categoriesWithCount);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
}


module.exports.createSubCategory = async (req, res) => {
  try {
    const { name, mainCategoryId, imageUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Category title is required" });
    }

    let finalImage = "";
    if (req.file) {
      finalImage = req.file.path;
    } else if (typeof imageUrl === "string" && imageUrl.trim() !== "") {
      finalImage = imageUrl.trim();
    }

    if (!finalImage) {
      return res.status(400).json({ error: "Category image is required" });
    }

    const subCategory = await SubCategory.create({
      name: name.trim(),
      mainCategory: mainCategoryId || null,
      imageUrl: finalImage,
    });

    // Make this subcategory available across ALL existing departments
    await MainCategory.updateMany({}, { $addToSet: { subCategories: subCategory._id } });

    return res.status(201).json({
      message: "SubCategory created successfully",
      subCategory,
    });
  } catch (error) {
    console.error("Error creating subcategory:", error);
    return res.status(500).json({ error: "Server error" });
  }
};




exports.createMainCategory = async (req, res) => {
  try {
    const { name, imageUrl } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Department title is required" });
    }

    const exists = await MainCategory.findOne({ name: { $regex: new RegExp(`^${name.trim()}$`, "i") } });
    if (exists) {
      return res.status(400).json({ error: "Department already exists" });
    }

    let finalImage = "";
    if (req.file) finalImage = req.file.path;
    else if (typeof imageUrl === "string" && imageUrl.trim()) finalImage = imageUrl.trim();

    // Link all existing shared subcategories to this new department
    const allSubs = await SubCategory.find().select("_id").lean();
    const subIds = allSubs.map((s) => s._id);

    const category = await MainCategory.create({
      name: name.trim(),
      imageUrl: finalImage,
      subCategories: subIds,
    });

    res.json({ success: true, category });
  } catch (error) {
    console.error("Create Main Category Error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.updateMainCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, imageUrl } = req.body;

    const category = await MainCategory.findById(id);
    if (!category) {
      return res.status(404).json({ error: "Department not found" });
    }

    if (typeof name === "string" && name.trim()) {
      category.name = name.trim();
    }

    if (req.file) {
      category.imageUrl = req.file.path;
    } else if (typeof imageUrl === "string" && imageUrl.trim()) {
      category.imageUrl = imageUrl.trim();
    }

    await category.save();
    return res.json({ success: true, category });
  } catch (error) {
    console.error("Update Main Category Error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

exports.updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, mainCategoryId, imageUrl } = req.body;

    const subCategory = await SubCategory.findById(id);
    if (!subCategory) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (typeof name === "string" && name.trim()) {
      subCategory.name = name.trim();
    }

    if (mainCategoryId && String(subCategory.mainCategory) !== String(mainCategoryId)) {
      const targetMain = await MainCategory.findById(mainCategoryId);
      if (!targetMain) {
        return res.status(400).json({ error: "Invalid mainCategoryId" });
      }
      await MainCategory.findByIdAndUpdate(subCategory.mainCategory, {
        $pull: { subCategories: subCategory._id },
      });
      await MainCategory.findByIdAndUpdate(mainCategoryId, {
        $addToSet: { subCategories: subCategory._id },
      });
      subCategory.mainCategory = mainCategoryId;
    }

    if (req.file) {
      subCategory.imageUrl = req.file.path;
    } else if (typeof imageUrl === "string" && imageUrl.trim()) {
      subCategory.imageUrl = imageUrl.trim();
    }

    await subCategory.save();
    return res.json({ success: true, subCategory });
  } catch (error) {
    console.error("Update SubCategory Error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

exports.deleteMainCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await MainCategory.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Department not found" });
    }
    removeLocalUpload(deleted.imageUrl);
    const deptProducts = await Product.find({ mainCategory: id }).select("imageUrl").lean();
    deptProducts.forEach((p) => (p.imageUrl || []).forEach(removeLocalUpload));
    await Product.deleteMany({ mainCategory: id });
    return res.json({ success: true, message: "Department and its products deleted" });
  } catch (error) {
    console.error("Delete Main Category Error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

exports.deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await SubCategory.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Category not found" });
    }
    removeLocalUpload(deleted.imageUrl);
    const catProducts = await Product.find({ subCategory: id }).select("imageUrl").lean();
    catProducts.forEach((p) => (p.imageUrl || []).forEach(removeLocalUpload));
    await Product.deleteMany({ subCategory: id });
    await MainCategory.updateMany({}, { $pull: { subCategories: id } });
    return res.json({ success: true, message: "Category and its products deleted" });
  } catch (error) {
    console.error("Delete SubCategory Error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

module.exports.getAllSubCats = async (req, res) => {
  try {
    const subcategories = await SubCategory.find()
      .sort({ updatedAt: -1, createdAt: -1 })
      .populate("mainCategory", "name imageUrl")
      .lean();

    res.json({
      success: true,
      subcategories,
    });
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch subcategories",
    });
  }
};

// Get all subcategories (shared across all departments)
module.exports.getAllSubCategories = async (req, res) => {
  try {
    const subcategories = await SubCategory.find()
      .sort({ updatedAt: -1, createdAt: -1 })
      .populate("mainCategory", "name")
      .lean();

    res.json({ success: true, subcategories });
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    res.status(500).json({ error: "Failed to fetch subcategories" });
  }
};

module.exports.getProductsBySubCategory = async (req, res) => {
  try {
    const { subCatId } = req.params;

    

    const products = await Product.find({
      subCategory: subCatId
    });

    console.log("Matched Products:", products.length);

    res.json({ success: true, products });
  } catch (error) {
    console.error("Error fetching products by subcategory:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};



// Get MainCategories with all shared SubCategories included
exports.getAllMainCategories = async (req, res) => {
  try {
    const mainCategories = await MainCategory.find().sort({ updatedAt: -1, createdAt: -1 }).lean();
    const allSubs = await SubCategory.find().sort({ updatedAt: -1, createdAt: -1 }).lean();

    const subsWithCount = await Promise.all(
      allSubs.map(async (sub) => {
        const count = await Product.countDocuments({ subCategory: sub._id });
        return { ...sub, productCount: count };
      })
    );

    const categoriesWithSubs = mainCategories.map((main) => ({
      ...main,
      subCategories: subsWithCount,
    }));

    res.json({ success: true, categories: categoriesWithSubs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


exports.searchCategories = async (req, res) => {
  try {
    const q = req.query.q?.trim() || "";

    if (!q) return res.json({ products: [], subCategories: [] });

    const xuping = await MainCategory.findOne({ name: { $regex: /^xuping$/i } });
    const productFilter = {
      ...(xuping ? { mainCategory: { $ne: xuping._id } } : {}),
      $or: [
        { productName: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { tags: { $in: [new RegExp(q, "i")] } }
      ]
    };

    // Search Products with expanded reach
    const products = await Product.find(productFilter)
      .select("productName imageUrl subCategory")
      .limit(10);

    const subCategoryFilter = {
      ...(xuping ? { mainCategory: { $ne: xuping._id } } : {}),
      name: { $regex: q, $options: "i" }
    };

    // Search Subcategories
    const subCategories = await SubCategory.find(subCategoryFilter)
      .select("name mainCategory")
      .limit(10);

    res.json({ products, subCategories });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
}

