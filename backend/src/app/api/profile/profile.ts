import { Router } from "express";
import { PrismaClient } from "../../../generated/prisma";
import { jwtValidator } from "../../../validators/validator";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const filename = uuidv4();
    const extension = file.originalname.split(".").pop();

    cb(null, `${filename}.${extension}`);
  },
});

const upload = multer({
  storage: storage,
});

const profile = Router();

profile.use(jwtValidator);

const prisma = new PrismaClient();

profile.get("/", async (req, res) => {
  const userId = req.headers["x-user-id"]
    ? parseInt(req.headers["x-user-id"] as string)
    : null;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            id: true,
            age: true,
            height: true,
            gender: true,
            currentWeight: true,
            goalWeight: true,
            dietaryPreference: true,
            allergies: true,
            imageURL: true,
            activityLevel: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

profile.put("/", async (req, res) => {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id: parseInt(userId, 10) },
      data: {
        name: req.body.name,
        email: req.body.email,
        profile: {
          update: {
            age: req.body.age,
            height: req.body.height,
            gender: req.body.gender,
            currentWeight: req.body.currentWeight,
            goalWeight: req.body.goalWeight,
            dietaryPreference: req.body.dietaryPreference,
            allergies: req.body.allergies,
            imageURL: req.body.imageURL,
            activityLevel: req.body.activityLevel,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        profile: {
          select: {
            id: true,
            age: true,
            height: true,
            gender: true,
            currentWeight: true,
            goalWeight: true,
            dietaryPreference: true,
            allergies: true,
            imageURL: true,
            activityLevel: true,
          },
        },
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error updating user profile:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

profile.post("/update-image", upload.single("image"), async (req, res) => {
  const userId = req.headers["x-user-id"] as string;
  const image = req.file;

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (!image) {
    return res.status(400).json({ message: "No image uploaded" });
  }

  try {
    const updatedUser = await prisma.profile.update({
      where: { userId: parseInt(userId, 10) },
      data: {
        imageURL: image.path,
      },
      select: {
        imageURL: true,
      },
    });

    return res.status(200).json({ imageURL: updatedUser.imageURL });
  } catch (error) {
    console.error("Error updating user profile image:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export { profile };
