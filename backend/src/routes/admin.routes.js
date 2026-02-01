const router = require("express").Router();
const jwt = require("jsonwebtoken");

const AdminUser = require("../models/AdminUser");
const Settings = require("../models/Settings");
const requireAdmin = require("../middleware/requireAdmin");
const Announcement = require("../models/Announcement");
const MenuCategory = require("../models/MenuCategory");
const MenuItem = require("../models/MenuItem");
const Deal = require("../models/Deal");
const Gallery = require("../models/Gallery");

const Event = require("../models/Event");
const Reservation = require("../models/Reservation");
const Review = require("../models/Review");

// ----- Reservations -----
router.get("/reservations", requireAdmin, async (req, res) => {
  const items = await Reservation.find().sort({ createdAt: -1 });
  res.json(items);
});

router.put("/reservations/:id", requireAdmin, async (req, res) => {
  const updated = await Reservation.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});


// ----- Events CRUD -----
router.get("/events", requireAdmin, async (req, res) => {
  const events = await Event.find().sort({ createdAt: -1 });
  res.json(events);
});

router.post("/events", requireAdmin, async (req, res) => {
  const created = await Event.create(req.body);
  res.json(created);
});

router.put("/events/:id", requireAdmin, async (req, res) => {
  const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

router.delete("/events/:id", requireAdmin, async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});


// ---------- Auth ----------

// Create first admin (run once)
router.post("/seed", async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await AdminUser.findOne({ email });
    if (exists) return res.status(400).json({ message: "Admin already exists" });

    const admin = await AdminUser.create({ email, password });
    res.json({ message: "Admin created", admin: { id: admin._id, email: admin.email } });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await AdminUser.findOne({ email });
    if (!admin) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: false,      // set true on HTTPS in production
      sameSite: "lax",
    });

    res.json({ message: "Login successful" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("admin_token");
  res.json({ message: "Logged out" });
});

// Who am I (protected test)
router.get("/me", requireAdmin, (req, res) => {
  res.json({ ok: true, admin: req.admin });
});

// ---------- Settings (protected) ----------

// Admin: get settings
router.get("/settings", requireAdmin, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
// ----- Announcements CRUD -----

router.get("/announcements", requireAdmin, async (req, res) => {
  try {
    const items = await Announcement.find().sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/announcements", requireAdmin, async (req, res) => {
  try {
    const created = await Announcement.create(req.body);
    res.json(created);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.put("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    const updated = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----- Menu Categories CRUD -----
router.get("/menu/categories", requireAdmin, async (req, res) => {
  try {
    const cats = await MenuCategory.find().sort({ order: 1, createdAt: -1 });
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/menu/categories", requireAdmin, async (req, res) => {
  try {
    const created = await MenuCategory.create(req.body);
    res.json(created);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.put("/menu/categories/:id", requireAdmin, async (req, res) => {
  try {
    const updated = await MenuCategory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/menu/categories/:id", requireAdmin, async (req, res) => {
  try {
    await MenuCategory.findByIdAndDelete(req.params.id);
    await MenuItem.deleteMany({ categoryId: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
// ----- Menu Items CRUD -----
router.get("/menu/items", requireAdmin, async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ createdAt: -1 }).populate("categoryId", "name");
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/menu/items", requireAdmin, async (req, res) => {
  try {
    const created = await MenuItem.create(req.body);
    res.json(created);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.put("/menu/items/:id", requireAdmin, async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/menu/items/:id", requireAdmin, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----- Deals/Platters CRUD -----
router.get("/deals", requireAdmin, async (req, res) => {
  try {
    const deals = await Deal.find().sort({ order: 1, createdAt: -1 });
    res.json(deals);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/deals", requireAdmin, async (req, res) => {
  try {
    const created = await Deal.create(req.body);
    res.json(created);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.put("/deals/:id", requireAdmin, async (req, res) => {
  try {
    const updated = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/deals/:id", requireAdmin, async (req, res) => {
  try {
    await Deal.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});
// ----- Gallery CRUD -----
router.get("/gallery", requireAdmin, async (req, res) => {
  const items = await Gallery.find().sort({ order: 1, createdAt: -1 });
  res.json(items);
});

router.post("/gallery", requireAdmin, async (req, res) => {
  const created = await Gallery.create(req.body);
  res.json(created);
});

router.put("/gallery/:id", requireAdmin, async (req, res) => {
  const updated = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

router.delete("/gallery/:id", requireAdmin, async (req, res) => {
  await Gallery.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Admin: update settings
router.put("/settings", requireAdmin, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});

    Object.assign(settings, req.body);
    await settings.save();

    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ----- Reviews (no edit) -----
router.get("/reviews", requireAdmin, async (req, res) => {
  try {
    const items = await Review.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.post("/reviews", requireAdmin, async (req, res) => {
  try {
    const created = await Review.create(req.body);
    res.json(created);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/reviews/:id", requireAdmin, async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
