const mongoose = require("mongoose");

const InquirySchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    organization: {
      type: String,
      required: true,
      trim: true,
    },
    jobTitle: {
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
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    countryOrMarket: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    areaOfInterest: {
      type: String,
      required: true,
      trim: true,
    },
    objectives: {
      type: String,
      required: true,
      trim: true,
    },
    preferredLanguage: {
      type: String,
      required: true,
      enum: ["English", "Arabic", "en", "ar"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Inquiry", InquirySchema);
