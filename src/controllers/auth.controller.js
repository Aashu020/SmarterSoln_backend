
import { authService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { query } from "../config/db.js";
import bcrypt from "bcryptjs";

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);

  res.status(201).json({
    message: "Registration successful",
    data: user,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);

  res.status(200).json({
    message: "Login successful",
    data: result,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const result = await query(
    `SELECT id, name, email, role
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.status(200).json({
    data: result.rows[0],
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      message: "Current password and new password are required.",
    });
  }

  if (newPassword.length < 8 || newPassword.length > 72) {
    return res.status(400).json({
      message: "New password must contain between 8 and 72 characters.",
    });
  }

  const result = await query(
    "SELECT password FROM users WHERE id = $1 LIMIT 1",
    [req.user.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "User not found.",
    });
  }

  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    result.rows[0].password
  );

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Current password is incorrect.",
    });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await query(
    "UPDATE users SET password = $1 WHERE id = $2",
    [hashedPassword, req.user.id]
  );

  return res.status(200).json({
    message: "Password updated successfully.",
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  if (name === undefined && email === undefined) {
    return res.status(400).json({
      message: "Please provide a name or email to update.",
    });
  }

  const updates = [];
  const values = [];
  let index = 1;

  if (name !== undefined) {
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        message: "Name must contain at least 2 characters.",
      });
    }

    updates.push(`name = $${index++}`);
    values.push(trimmedName);
  }

  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const existingEmail = await query(
      `SELECT id FROM users
       WHERE LOWER(email) = LOWER($1) AND id <> $2
       LIMIT 1`,
      [normalizedEmail, req.user.id]
    );

    if (existingEmail.rows.length > 0) {
      return res.status(409).json({
        message: "This email address is already in use.",
      });
    }

    updates.push(`email = $${index++}`);
    values.push(normalizedEmail);
  }

  values.push(req.user.id);

  const result = await query(
    `UPDATE users
     SET ${updates.join(", ")}
     WHERE id = $${index}
     RETURNING id, name, email, role`,
    values
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      message: "User not found.",
    });
  }

  res.status(200).json({
    message: "Profile updated successfully.",
    data: result.rows[0],
  });
});