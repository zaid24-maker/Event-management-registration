export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

// Central error handler: every error ends up here
export function errorHandler(err, req, res, next) {
  // zod validation error -> 400 with per-field messages
  if (err.name === "ZodError") {
    const errors = {};
    err.issues.forEach((i) => {
      errors[i.path.join(".") || "form"] = i.message;
    });
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }

  // our own errors (HttpError)
  if (err.status) {
    return res.status(err.status).json({ success: false, message: err.message, errors: err.errors });
  }

  // Mongo duplicate key (unique index)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Something went wrong" });
}