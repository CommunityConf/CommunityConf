import { ArrowUpRight, Mail } from "lucide-react";
import { siteUrl } from "../lib/site";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import "./program.css";
import "./accessibility.css";
import { Nav } from "./widgets";
export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CommunityConf 2027 | Community, DevRel & GTM",
    template: "%s · CommunityConf 2027",
  },
  description:
    "A free virtual gathering for community builders, developer advocates and growth professionals worldwide.",
  icons: { icon: "/icon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <a href="/" className="brand">
              <img src="/icon.svg" alt="" />
              CommunityConf
            </a>
            <div className="links">
              {Object.entries({
                faq: "FAQ",
                contact: "Contact",
                newsletter: "Newsletter",
                privacy: "Privacy",
                "code-of-conduct": "Code of conduct",
                terms: "Terms",
                cfp: "Apply to speak",
                partners: "Become a Partner",
                "partners#sponsor": "Sponsor us",
              }).map(([link, title]) => (
                <a key={link} href={"/" + link}>
                  {title}
                </a>
              ))}
            </div>
            <div
              className="socials"
              role="group"
              aria-label="Connect with CommunityConf"
            >
              {Object.entries({
                X: "https://x.com/joincommunityco",
                LinkedIn: "https://www.linkedin.com/company/communityconf2027",
                Instagram: "https://www.instagram.com/joincommunityconf/",
              }).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              ))}
              <a href="mailto:joincommunityconf@gmail.com">
                <Mail size={18} aria-hidden="true" />
                joincommunityconf@gmail.com
              </a>
            </div>
            © 2027 CommunityConf · An independent virtual conference
          </div>
        </footer>
      </body>
    </html>
  );
}
