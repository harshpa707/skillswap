import cloudinary from "../config/cloudinary.js";
import SiteContent from "../models/SiteContent.js";
import uploadToCloudinary from "../utils/cloudinary.js";

function contentValues(document) {
  return document ? Object.fromEntries(document.values || []) : {};
}

export const getPublicSiteContent = async (_req, res) => {
  try {
    const document = await SiteContent.findById("global").select("values");
    return res.status(200).json({
      success: true,
      values: contentValues(document),
    });
  } catch (error) {
    console.error("Unable to load public site content:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load site content.",
    });
  }
};

export const getAdminSiteContent = async (_req, res) => {
  try {
    const document = await SiteContent.findById("global").select("values");
    return res.status(200).json({
      success: true,
      values: contentValues(document),
    });
  } catch (error) {
    console.error("Unable to load admin site content:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load site content.",
    });
  }
};

export const updateAdminSiteContent = async (req, res) => {
  try {
    const values = req.body?.values;
    if (
      !values ||
      typeof values !== "object" ||
      Array.isArray(values) ||
      Object.keys(values).length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Site content must be an object with at most 200 fields.",
      });
    }

    for (const [key, value] of Object.entries(values)) {
      if (!/^[a-z0-9_]{1,100}$/.test(key) || typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: "Content keys and values are invalid.",
        });
      }

      if (value.length > 10000) {
        return res.status(400).json({
          success: false,
          message: "Content values must be 10,000 characters or fewer.",
        });
      }

      if (key.endsWith("_image") && value) {
        const isLocalPath = value.startsWith("/") && !value.startsWith("//");
        let isWebUrl = false;
        try {
          const url = new URL(value);
          isWebUrl = ["http:", "https:"].includes(url.protocol);
        } catch {
          isWebUrl = false;
        }

        if (!isLocalPath && !isWebUrl) {
          return res.status(400).json({
            success: false,
            message: "Image values must be valid HTTP(S) or local URLs.",
          });
        }
      }
    }

    const document = await SiteContent.findByIdAndUpdate(
      "global",
      { $set: { values } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).select("values");

    return res.status(200).json({
      success: true,
      message: "Site content updated successfully.",
      values: contentValues(document),
    });
  } catch (error) {
    console.error("Unable to save site content:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save site content.",
    });
  }
};

export const uploadHeroImage = async (req, res) => {
  let uploadedImage;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a hero image.",
      });
    }

    const document = await SiteContent.findById("global").select("imageAssets");
    const oldImage = document?.imageAssets?.get("home_hero_image");

    uploadedImage = await uploadToCloudinary(req.file.buffer, {
      folder: "skillswap/hero",
      resource_type: "image",
      transformation: [
        { width: 1920, height: 1080, crop: "limit" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });

    if (!uploadedImage?.secure_url || !uploadedImage.public_id) {
      throw new Error("Cloudinary did not return the uploaded image details.");
    }

    const updatedDocument = await SiteContent.findByIdAndUpdate(
      "global",
      {
        $set: {
          "values.home_hero_image": uploadedImage.secure_url,
          "imageAssets.home_hero_image": {
            url: uploadedImage.secure_url,
            public_id: uploadedImage.public_id,
          },
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (!updatedDocument) {
      throw new Error("Unable to save the uploaded hero image.");
    }

    if (
      oldImage?.public_id &&
      oldImage.public_id !== uploadedImage.public_id
    ) {
      try {
        await cloudinary.uploader.destroy(oldImage.public_id, {
          resource_type: "image",
        });
      } catch (deleteError) {
        console.error("Old hero image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Hero image uploaded successfully.",
      image: {
        url: uploadedImage.secure_url,
        public_id: uploadedImage.public_id,
      },
    });
  } catch (error) {
    if (uploadedImage?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.public_id, {
          resource_type: "image",
        });
      } catch (cleanupError) {
        console.error("New hero image cleanup failed:", cleanupError);
      }
    }

    console.error("Hero image upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to upload hero image.",
    });
  }
};
