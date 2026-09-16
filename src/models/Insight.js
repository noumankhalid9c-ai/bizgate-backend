const mongoose = require("mongoose");

const insightSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    title_ar: { type: String, trim: true, default: "" },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, trim: true, default: "Insights" },
    coverImage: { type: String, default: "" },
    // English content
    summary: { type: String, trim: true, default: "" },
    content: { type: String, trim: true, default: "" },
    // Arabic content
    summary_ar: { type: String, trim: true, default: "" },
    content_ar: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

insightSchema.index({ slug: 1 });

module.exports = mongoose.model("Insight", insightSchema);
