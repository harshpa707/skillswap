import mongoose from "mongoose";

const siteContentSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "global",
    },
    values: {
      type: Map,
      of: String,
      default: () => new Map(),
    },
    imageAssets: {
      type: Map,
      of: new mongoose.Schema(
        {
          url: { type: String, default: "" },
          public_id: { type: String, default: "" },
        },
        { _id: false }
      ),
      default: () => new Map(),
    },
  },
  { timestamps: true }
);

export default mongoose.model("SiteContent", siteContentSchema);
