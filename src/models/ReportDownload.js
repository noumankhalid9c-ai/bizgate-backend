const mongoose = require("mongoose");

const reportDownloadSchema = new mongoose.Schema(
  {
    caseStudy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CaseStudy",
      required: true,
      index: true,
    },
    caseStudyTitle: {
      type: String,
      trim: true,
      default: "",
    },
    caseStudySlug: {
      type: String,
      trim: true,
      default: "",
    },
    fullName: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    jobTitle: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    locale: {
      type: String,
      trim: true,
      default: "en",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReportDownload", reportDownloadSchema);
