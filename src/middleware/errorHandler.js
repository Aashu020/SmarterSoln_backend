import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

export const notFound = (req, _res, next) =>
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details;

  if (err instanceof ZodError) {
    status = 400;
    message = "Validation failed";
    details = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON";
  } else if (err.code === "22P02") {
    status = 400;
    message = "Invalid identifier format";
  } else if (err.code === "23503") {
    status = 400;
    message = "Referenced record does not exist";
  } else if (err.code === "23505") {
    status = 409;
    message = "A record with this value already exists";
  }

  if (status >= 500) {
    console.error(err);
    if (env.nodeEnv === "production") message = "Internal server error";
  }

  res.status(status).json({ error: { message, details } });
};
