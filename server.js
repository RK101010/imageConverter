import express from "express";
import sharp from "sharp";

const app = express();
app.use(express.raw({ type: "*/*", limit: "15mb" }));

const API_KEY = process.env.CONVERTER_API_KEY || "";

app.use((req, res, next) => {
  if (!API_KEY) return next();
  const incoming = req.header("x-api-key") || "";
  if (incoming !== API_KEY) return res.status(401).json({ error: "Unauthorized" });
  next();
});

app.get("/", (_req, res) => res.status(200).send("ok"));

app.post("/to-webp", async (req, res) => {
  try {
    if (!req.body || !(req.body instanceof Buffer) || req.body.length === 0) {
      return res.status(400).json({ error: "No input bytes" });
    }

    const webp = await sharp(req.body)
      .rotate()
      .webp({ quality: 80 })
      .toBuffer();

    res.setHeader("Content-Type", "image/webp");
    res.status(200).send(webp);
  } catch (e) {
    res.status(500).json({ error: e?.message ?? "Conversion failed" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Converter listening on :${port}`));
