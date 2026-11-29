// models/MainCategory.js
const mongoose = require("mongoose");

const mainCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    imageUrl: { type: String, default: "" },
    subCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: "SubCategory" }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("MainCategory", mainCategorySchema);
