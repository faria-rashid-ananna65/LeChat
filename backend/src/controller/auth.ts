import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/jwt.js";
import prisma from "../config/prisma.js";


// 1. Register User
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name  || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, username, email, and password are required" });
    }

    const exist = await prisma.user.findUnique({ where: { email } });
    if (exist) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 12);
    const generatedUsername =
  username?.trim().toLowerCase() ||
  `${email.split("@")[0].toLowerCase()}_${Date.now().toString().slice(-4)}`;

    const user = await prisma.user.create({
      data: {
        name,
        email,
        username: generatedUsername,
        password: hashed,
      } as any,
    });

    const token = generateToken({ userId: user.id, email: user.email });
    

    return res.status(201).json({
      message: "User created",
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ message: "User create error" });
  }
};

// 2. Login User
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user: any = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken({ userId: user.id, email: user.email });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Login error" });
  }
};

export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch user profile" });
  }
};

// UPDATE USER PROFILE (Name, Username, Image, Password)
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { name, username, image, currentPassword, newPassword } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    const updateData: {
      name?: string;
      username?: string;
      image?: string;
      password?: string;
    } = {};

    // 1. Name update
    if (name && String(name).trim()) {
      updateData.name = String(name).trim();
    }

    // 2. Username update (check if already taken by someone else)
    if (username && String(username).trim() && username !== user.username) {
      const cleanUsername = String(username).trim().toLowerCase();
      const existingUser = await prisma.user.findUnique({
        where: { username: cleanUsername },
      });

      if (existingUser && existingUser.id !== userId) {
        res.status(400).json({ message: "Username is already taken" });
        return;
      }
      updateData.username = cleanUsername;
    }

    // 3. Image URL update (from ImageKit)
    if (image) {
      updateData.image = String(image);
    }

    // 4. Password change
    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ message: "Current password is required" });
        return;
      }

      if (String(newPassword).length < 6) {
        res.status(400).json({ message: "New password must be at least 6 characters" });
        return;
      }

      const isMatch = await bcrypt.compare(String(currentPassword), user.password);
      if (!isMatch) {
        res.status(400).json({ message: "Current password is incorrect" });
        return;
      }

      updateData.password = await bcrypt.hash(String(newPassword), 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        updatedAt: true,
      },
    });

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

