import { Router } from "express";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { validator } from "../../../validators/validator";
import { PrismaClient } from "../../../generated/prisma";
import bcrypt from "bcryptjs";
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

const JWT_SECRET = process.env.JWT_SECRET as string;

const LoginRequestSchema = z.object({
  body: z.object({
    email: z
      .string({
        required_error: "Email is required",
        invalid_type_error: "Email must be a string",
      })
      .email(),
    password: z
      .string({
        required_error: "Password is required",
        invalid_type_error: "Password must be a string",
      })
      .min(6),
  }),
});

const SignupRequestSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: "Name is required",
        invalid_type_error: "Name must be a string",
      })
      .min(1),
    email: z
      .string({
        required_error: "Email is required",
        invalid_type_error: "Email must be a string",
      })
      .email({
        message: "Invalid email format",
      }),
    password: z
      .string({
        required_error: "Password is required",
        invalid_type_error: "Password must be a string",
      })
      .min(6),
    age: z.string().refine(
      (val) => {
        const age = parseInt(val, 10);
        return !isNaN(age) && age > 0 && age < 120;
      },
      {
        message: "Please enter a valid age",
      }
    ),
    gender: z.enum(["MALE", "FEMALE", "OTHER"], {
      required_error: "Gender is required",
      invalid_type_error: "Gender must be one of: MALE, FEMALE, OTHER",
    }),
    height: z
      .string()
      .refine(
        (val) => {
          const height = parseFloat(val);
          return !isNaN(height) && height > 0;
        },
        {
          message: "Please enter a valid height",
        }
      )
      .optional(),
    currentWeight: z
      .string()
      .refine(
        (val) => {
          const weight = parseFloat(val);
          return !isNaN(weight) && weight > 0;
        },
        {
          message: "Please enter a valid current weight",
        }
      )
      .optional(),
    goalWeight: z
      .string()
      .refine(
        (val) => {
          const weight = parseFloat(val);
          return !isNaN(weight) && weight > 0;
        },
        {
          message: "Please enter a valid goal weight",
        }
      )
      .optional(),
    dietaryPreference: z
      .string({
        invalid_type_error: "Dietary preferences must be a string",
      })
      .optional(),
    allergies: z
      .string({
        invalid_type_error: "Allergies must be a string",
      })
      .optional(),
  }),
});

const auth = Router();

const prisma = new PrismaClient();

auth.post("/login", validator(LoginRequestSchema), async (req, res) => {
  const { email, password } = req.body;

  console.log("Login request received:", { email, password });

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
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
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (bcrypt.compareSync(password, user.password)) {
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "5h" });
    return res.status(200).json({ token, user });
  }

  return res.status(401).json({ message: "Invalid email or password" });
});

auth.post(
  "/signup",
  upload.single("image"),
  validator(SignupRequestSchema),
  async (req, res) => {
    const {
      name,
      email,
      password,
      gender,
      age,
      height,
      currentWeight,
      goalWeight,
      dietaryPreference,
      allergies,
    } = req.body as z.infer<typeof SignupRequestSchema>["body"];
    const image = req.file;

    console.log({
      name,
      email,
      password,
      age,
      height,
      currentWeight,
      goalWeight,
      dietaryPreference,
      allergies,
      image: image ? req.file?.path : undefined,
    });

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        profile: {
          create: {
            age: parseInt(age, 10),
            gender,
            height: height ? parseFloat(height) : undefined,
            currentWeight: currentWeight
              ? parseFloat(currentWeight)
              : undefined,
            goalWeight: goalWeight ? parseFloat(goalWeight) : undefined,
            dietaryPreference,
            allergies,
            imageURL: image ? req.file?.path : undefined,
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        profile: {
          select: {
            id: true,
            age: true,
            height: true,
            currentWeight: true,
            gender: true,
            goalWeight: true,
            dietaryPreference: true,
            allergies: true,
            imageURL: true,
            activityLevel: true,
          },
        },
      },
    });

    const token = jwt.sign({ id: newUser.id }, JWT_SECRET, {
      expiresIn: "5h",
    });

    return res
      .status(201)
      .json({ message: "User created successfully", user: newUser, token });
  }
);

auth.post("/logout", (req, res) => {});

export { auth };
