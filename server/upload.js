const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cloudinary = require("./cloudinary");

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const memoryUpload = multer({ storage: multer.memoryStorage() });

function uploadBufferToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "products", timeout: 8000 },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
}

async function persistFile(file) {
  if (!file || !file.buffer) return;
  try {
    file.path = await uploadBufferToCloudinary(file);
  } catch (err) {
    console.warn("Cloudinary upload failed, falling back to local /uploads:", err.code || err.message);
    const ext = path.extname(file.originalname || "") || ".jpg";
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), file.buffer);
    file.filename = filename;
    file.path = `/uploads/${filename}`;
  }
}

function wrapMiddleware(multerMiddleware) {
  return (req, res, next) => {
    multerMiddleware(req, res, async (err) => {
      if (err) return next(err);
      try {
        if (req.file) {
          await persistFile(req.file);
        }
        if (Array.isArray(req.files)) {
          await Promise.all(req.files.map(persistFile));
        } else if (req.files && typeof req.files === "object") {
          const allFiles = Object.values(req.files).flat();
          await Promise.all(allFiles.map(persistFile));
        }
        return next();
      } catch (persistErr) {
        return next(persistErr);
      }
    });
  };
}

module.exports = {
  single: (field) => wrapMiddleware(memoryUpload.single(field)),
  array: (field, maxCount) => wrapMiddleware(memoryUpload.array(field, maxCount)),
  fields: (fields) => wrapMiddleware(memoryUpload.fields(fields)),
};
