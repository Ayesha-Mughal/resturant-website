const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    restaurantName: { type: String, default: "Gustocious Fazal Center" },
    logo: { type: String, default: "" },

    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },

    address: { type: String, default: "Punjab, GT Rd, Rahwali Cantonments, Gujranwala" },
    mapEmbedUrl: { type: String, default: "" },

    openingHours: [
      {
        day: { type: String }, // e.g. "Monday"
        open: { type: String }, // "12:00 PM"
        close: { type: String }, // "11:00 PM"
      },
    ],
    socialLinks: [
      {
        platform: { type: String },
        url: { type: String },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Settings", settingsSchema);
