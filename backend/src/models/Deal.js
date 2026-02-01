const mongoose = require("mongoose");

const dealSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },

    originalPrice: { type: Number, default: 0 },
    dealPrice: { type: Number, required: true },

    items: [{ type: String }], // list like poster: ["2 Zinger", "1 Fries", ...]
    validFrom: { type: Date, default: null },
    validTo: { type: Date, default: null },

    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Deal", dealSchema);
