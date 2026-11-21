import path from "path";
import { execFile } from "child_process";

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const abstract = req.body?.abstract;
  if (typeof abstract !== "string" || !abstract.trim()) {
    return res.status(400).json({ error: "An abstract is required" });
  }

  const projectRoot = path.resolve(process.cwd(), "..");
  const script =
    "import sys; from inference import Abstract2Title; " +
    "print(Abstract2Title('model')(sys.argv[1]))";

  execFile(
    "python",
    ["-c", script, abstract],
    {
      cwd: projectRoot,
      timeout: 300000,
      maxBuffer: 1024 * 1024,
    },
    (error, stdout, stderr) => {
      if (error) {
        console.error(stderr || error.message);
        return res.status(500).json({
          error: "The local model could not generate a title",
        });
      }

      const title = stdout.trim();
      if (!title) {
        return res.status(500).json({
          error: "The local model returned an empty title",
        });
      }

      return res.status(200).json({ title });
    }
  );
}
