const express = require("express");
const cors = require("cors");
const youtubedl = require("yt-dlp-exec"); // ✅ npm version of yt-dlp

const app = express();
const PORT = 4000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/download-movie", async (req, res) => {
  const { imdbID } = req.query;
  if (!imdbID) return res.status(400).send("imdbID required");

  const embedUrl = `https://vidsrc.xyz/embed/${imdbID}`;

  try {
    // Run yt-dlp and stream to response
    const video = youtubedl.exec(embedUrl, {
      o: "-",
      f: "best",
    });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${imdbID}.mp4"`
    );
    res.setHeader("Content-Type", "video/mp4");

    video.stdout.pipe(res);

    video.stderr.on("data", (data) => console.log("yt-dlp:", data.toString()));

    req.on("close", () => video.kill("SIGKILL"));
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).send("Error downloading video");
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
