import { Router } from "express";

const media = Router();

media.get("/:path/:name", (req, res) => {
  const { path, name } = req.params;

  console.log("first");

  // Validate the path to prevent directory traversal attacks
  if (!path || path.includes("..") || path.includes("/")) {
    return res.status(400).json({ message: "Invalid media path" });
  }

  // Construct the full file path
  const filePath = `./${path}/${name}`;

  // Send the file as a response
  res.sendFile(filePath, { root: "." }, (err) => {
    if (err) {
      console.error("Error sending file:", err);
      return res.status(404).json({ message: "File not found" });
    }
  });
});

export { media };
