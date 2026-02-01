const router = require("express").Router();
const Settings = require("../models/Settings");
const Announcement = require("../models/Announcement");
const MenuCategory = require("../models/MenuCategory");
const MenuItem = require("../models/MenuItem");
const Deal = require("../models/Deal");
const Gallery = require("../models/Gallery");
const Reservation = require("../models/Reservation");
const Review = require("../models/Review");

// Public: create reservation
router.post("/reservations", async (req, res) => {
  const created = await Reservation.create(req.body);
  res.json({ message: "Reservation received", reservation: created });
});

const Event = require("../models/Event");

router.get("/events", async (req, res) => {
  const events = await Event.find({ isActive: true }).sort({ date: 1 });
  res.json(events);
});


// Get active announcements (sorted)
router.get("/announcements", async (req, res) => {
  try {
    const items = await Announcement.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
// Public: deals/platters
router.get("/deals", async (req, res) => {
  try {
    const deals = await Deal.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(deals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Test route
router.get("/ping", (req, res) => {
  res.json({ ok: true, scope: "public" });
});
// Public: categories
router.get("/menu/categories", async (req, res) => {
  try {
    const cats = await MenuCategory.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Public: menu items (optional query: categoryId, featured=1, search)
router.get("/menu/items", async (req, res) => {
  try {
    const { categoryId, featured, search } = req.query;

    const filter = { isActive: true };
    if (categoryId) filter.categoryId = categoryId;
    if (featured === "1") filter.isFeatured = true;
    if (search) filter.name = { $regex: search, $options: "i" };

    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
// Public: gallery
router.get("/gallery", async (req, res) => {
  try {
    const items = await Gallery.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// Public: get settings (for footer/header)
router.get("/settings", async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Public: reviews
router.get("/reviews", async (req, res) => {
  try {
    const items = await Review.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
