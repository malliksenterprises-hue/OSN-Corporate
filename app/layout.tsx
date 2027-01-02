import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer, Header } from "../components/site";
import { company, siteUrl } from "../lib/content";
import { isPublic } from "../lib/meta";
import "./style.css";
import { Metrics } from "../components/metrics";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Open Skill Nepal | AI Training and Consulting", template: "%s | Open Skill Nepal" },
  description: "AI training, institutional transformation, EdTech and AI product innovation from Nepal.",
  robots: { index: isPublic, follow: isPublic },
};
export default function RootLayout({children}:{children:ReactNode}) {
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to main content</a>
    <Header/>
    <main id="main" tabIndex={-1}>{children}</main>
    <Footer/><Metrics/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Organization","@id":siteUrl+"/#organization",name:company,url:siteUrl,logo:siteUrl+"/osn-icon.png"})}}/>
  </body></html>;
}
