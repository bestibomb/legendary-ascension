// The static site remains available alongside a direct-open copy for offline use.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const read = (file) => readFileSync(join("dist", file), "utf8");
const credits = ["LICENSE", "THIRD_PARTY_NOTICES.md"]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
let source = read("index.html").replace(
  "</body>",
  () => "<!--\n" + credits + "\n-->\n</body>",
);
writeFileSync("dist/index.html", source);
const script = source.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/);
const css = source.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/);
if (!script || !css)
  throw Error("Vite output changed. Check the portable page builder.");
const js = read(script[1]).replace(/<\/script/gi, "<\\/script");
const page = source
  .replace(script[0], "")
  .replace(css[0], () => "<style>" + read(css[1]) + "</style>")
  .replace("</body>", () => "<script>" + js + "</script></body>");
writeFileSync("dist/play.html", page);
