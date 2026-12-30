import { pages } from "../lib/pages";
export default function sitemap() {
  return ["", ...Object.keys(pages)].map((p) => ({
    url: (process.env.SITE_URL || "http://localhost:3000") + "/" + p,
  }));
}
