export function errorMiddleware(err, req, res, next) {
  const status = err.status || 500;
  const payload = {
    error: {
      message: err.message || "Internal Server Error",
      code: err.code || "INTERNAL_ERROR",
      details: err.details || undefined,
    },
  };
  if (process.env.NODE_ENV !== "test") {
  }
  res.status(status).json(payload);
}

export function notFound(req, res) {
  res
    .status(404)
    .json({ error: { message: "Route not found", code: "NOT_FOUND" } });
}
