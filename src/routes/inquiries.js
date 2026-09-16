const express = require("express");
const router = express.Router();
const Inquiry = require("../models/Inquiry");

// @route   POST /api/inquiries
// @desc    Create a new enquiry
// @access  Public
router.post("/", async (req, res) => {
  try {
    const {
      fullName,
      organization,
      jobTitle,
      email,
      phone,
      countryOrMarket,
      website,
      areaOfInterest,
      objectives,
      preferredLanguage,
    } = req.body;

    // Simple validation for required fields
    if (
      !fullName ||
      !organization ||
      !jobTitle ||
      !email ||
      !countryOrMarket ||
      !areaOfInterest ||
      !objectives ||
      !preferredLanguage
    ) {
      return res.status(400).json({ message: "Please fill in all required fields." });
    }

    const newInquiry = new Inquiry({
      fullName,
      organization,
      jobTitle,
      email,
      phone: phone || "",
      countryOrMarket,
      website: website || "",
      areaOfInterest,
      objectives,
      preferredLanguage,
    });

    const savedInquiry = await newInquiry.save();
    return res.status(201).json({
      message: "Enquiry submitted successfully.",
      inquiry: savedInquiry,
    });
  } catch (error) {
    console.error("Inquiry Error:", error);
    return res.status(500).json({ message: "Server error. Could not save inquiry." });
  }
});

module.exports = router;
