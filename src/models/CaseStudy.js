const mongoose = require("mongoose");

const sectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const caseStudySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, trim: true, default: "General" },
    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: "general",
      index: true,
    },
    clientName: { type: String, trim: true, default: "" },
    isAnonymous: { type: Boolean, default: false },
    // English fields
    challenge: { type: String, trim: true, default: "" },
    whatWeDid: { type: String, trim: true, default: "" },
    outcome: { type: String, trim: true, default: "" },
    sections: {
      type: [sectionSchema],
      default: [],
    },
    // Arabic fields
    title_ar: { type: String, trim: true, default: "" },
    challenge_ar: { type: String, trim: true, default: "" },
    whatWeDid_ar: { type: String, trim: true, default: "" },
    outcome_ar: { type: String, trim: true, default: "" },
    sections_ar: {
      type: [sectionSchema],
      default: [],
    },
    // File paths relative to frontend public/, e.g. /uploads/case-studies/cover.jpg
    coverImage: { type: String, default: "" },
    gallery: [{ type: String }],
    videos: [{ type: String }],
    icons: [{ type: String }],
    // Stored filename inside PRIVATE_REPORTS_DIR (never served publicly without form submission)
    reportFile: { type: String, default: "" },
    reportName: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

caseStudySchema.index({ categorySlug: 1, slug: 1 });

module.exports = mongoose.model("CaseStudy", caseStudySchema);
