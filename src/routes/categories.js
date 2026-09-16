const express = require("express");
const Category = require("../models/Category");
const CaseStudy = require("../models/CaseStudy");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Public list
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({
      order: 1,
      name: 1,
    });
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load categories." });
  }
});

// Admin list
router.get("/manage/all", requireAuth, async (req, res) => {
  try {
    const categories = await Category.find().sort({ order: 1, name: 1 });
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load categories." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Category name is required." });

    let slug = slugify(req.body.slug || name);
    const exists = await Category.findOne({ $or: [{ slug }, { name }] });
    if (exists) {
      return res.status(400).json({ message: "Category already exists." });
    }

    const category = await Category.create({
      name,
      slug,
      order: Number(req.body.order || 0),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    });

    res.status(201).json({ category });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not create category." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const current = await Category.findById(req.params.id);
    if (!current) return res.status(404).json({ message: "Category not found." });

    const name = String(req.body.name || current.name).trim();
    const slug = slugify(req.body.slug || name);
    const oldSlug = current.slug;

    const duplicate = await Category.findOne({
      _id: { $ne: current._id },
      $or: [{ slug }, { name }],
    });
    if (duplicate) {
      return res.status(400).json({ message: "Another category already uses this name." });
    }

    current.name = name;
    current.slug = slug;
    current.order = Number(req.body.order ?? current.order);
    current.isActive =
      req.body.isActive !== false && req.body.isActive !== "false";
    await current.save();

    if (oldSlug !== slug || current.name !== name) {
      await CaseStudy.updateMany(
        { categorySlug: oldSlug },
        { $set: { category: name, categorySlug: slug } }
      );
    }

    res.json({ category: current });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || "Could not update category." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });

    const linked = await CaseStudy.countDocuments({ categorySlug: category.slug });
    if (linked > 0) {
      return res.status(400).json({
        message: `Cannot delete. ${linked} case study(ies) still use this category.`,
      });
    }

    await category.deleteOne();
    res.json({ message: "Category deleted." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete category." });
  }
});

module.exports = router;
