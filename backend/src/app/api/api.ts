import { Router } from "express";
import { chat } from "./chat/chat";
import { vision } from "./vision/vision";
import { auth } from "./auth/auth";
import { profile } from "./profile/profile";
import { media } from "./media/media";
import { meals } from "./meals/meals";

const api = Router();

api.use("/auth", auth);
api.use("/chat", chat);
api.use("/vision", vision);
api.use("/profile", profile);
api.use("/media", media);
api.use("/meals", meals);

export { api };
