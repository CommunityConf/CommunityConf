import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { Nav } from "./widgets";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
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
              }).map(([link, title]) => (
                <a key={link} href={"/" + link}>
                  {title}
                </a>
              ))}
            </div>
            © 2027 CommunityConf · An independent virtual conference
          </div>
        </footer>
      </body>
    </html>
  );
}
