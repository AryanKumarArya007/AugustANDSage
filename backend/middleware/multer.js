import multer from "multer";

// Keep concurrent uploads independent and avoid writing into a read-only serverless filesystem.
export default multer({
  storage: multer.memoryStorage(),
  limits: { files: 4, fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, done) =>
    /^(image\/(png|jpeg|webp|avif))$/.test(file.mimetype)
      ? done(null, true)
      : done(new Error("Use JPEG, PNG, WebP or AVIF photos")),
});
