import { siteUrl } from "../lib/site";
import { pages } from "../lib/pages";
export default function sitemap() {
  return ["", ...Object.keys(pages)].map((p) => ({
    url: siteUrl + "/" + p,
  }));
}
