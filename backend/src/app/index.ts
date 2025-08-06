import "dotenv/config";

import cors from "cors";
import express from "express";
import { api } from "./api/api";

const app = express();

app.use(
  express.json({
    limit: "20mb",
  })
);
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use("/api", api);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(3000, () => {
  console.log(`Server running on http://localhost:3000`);
});
