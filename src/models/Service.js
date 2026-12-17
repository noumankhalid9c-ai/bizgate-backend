const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    title_ar: { type: String, trim: true, default: "" },
    eyebrow: { type: String, trim: true, default: "" },
    eyebrow_ar: { type: String, trim: true, default: "" },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, trim: true, default: "" },
    category_ar: { type: String, trim: true, default: "" },
    coverImage: { type: String, default: "" },
    summary: { type: String, trim: true, default: "" },
    summary_ar: { type: String, trim: true, default: "" },
    content: { type: String, trim: true, default: "" },
    content_ar: { type: String, trim: true, default: "" },
    points: { type: [String], default: [] },
    points_ar: { type: [String], default: [] },
    cta: { type: String, trim: true, default: "" },
    cta_ar: { type: String, trim: true, default: "" },
    metaTitle: { type: String, trim: true, default: "" },
    metaTitle_ar: { type: String, trim: true, default: "" },
    metaDescription: { type: String, trim: true, default: "" },
    metaDescription_ar: { type: String, trim: true, default: "" },
    metaKeywords: { type: String, trim: true, default: "" },
    metaKeywords_ar: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceSchema.index({ slug: 1 });

module.exports = mongoose.model("Service", serviceSchema);
