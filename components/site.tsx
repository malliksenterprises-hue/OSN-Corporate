import Link from "next/link";
import Image from "next/image";
import { MobileNavigation } from "./mobile-navigation";
import { navigation, schoolUrl } from "../lib/content";
import type { ReactNode } from "react";

const paths: Record<string,string> = {
  arrow:"M4 12h15m-6-6 6 6-6 6", diagonal:"M6 18 18 6M8 6h10v10",
  book:"M4 5h5a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4zm16 0h-5a3 3 0 0 0-3 3v12a3 3 0 0 1 3-3h5z",
  people:"M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-5-8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm5 4a4 4 0 0 0 0-8",
  layers:"m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
  spark:"M12 2v20M2 12h20M5 5l14 14m0-14L5 19",
  chat:"M20 11c0 4-4 7-8 7H9l-5 3v-5a7 7 0 0 1-2-5c0-4 4-8 9-8s9 4 9 8Zm-13 0h.01m4 0h.01m4 0h.01",
  chart:"M3 3v18h18M8 15l4-5 4 3 5-7",
};
export function Icon({name}:{name:string}) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export function Brand() {
  return <Link href="/" className="brand" aria-label="Open Skill Nepal home"><span className="brand-mark"><Image src="/osn-icon.png" width={54} height={54} alt="" unoptimized/></span><span>OPEN SKILL<span className="brand-country">NEPAL</span></span></Link>;
}
export function Header() {
  return <header className="site-header"><div className="shell header-inner"><Brand/><nav className="desktop-nav" aria-label="Main">{navigation.map(([title,path])=><Link key={path} href={path}>{title}</Link>)}<Link href="/contact">Contact</Link></nav><Link className="button nav-cta" href="/contact?interest=consultation">Book a consultation <Icon name="diagonal"/></Link><MobileNavigation/></div></header>;
}
export function Footer() {
  return <footer className="site-footer"><div className="shell"><div className="footer-main"><div className="footer-brand"><Brand/><p>Empowering people. Transforming institutions.<br/>Building the future with AI.</p></div><nav aria-label="Footer">{navigation.map(([title,path])=><Link key={path} href={path}>{title}</Link>)}<Link href="/contact">Contact</Link></nav><div><a className="school-link" href={schoolUrl}>School platform <Icon name="diagonal"/></a></div></div><div className="footer-bottom"><span>Open Skill Nepal Pvt. Ltd.</span><div><Link href="/privacy-policy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/enquiries">Staff sign-in</Link></div></div></div></footer>;
}
export function Button({href,children,secondary=false}:{href:string;children:ReactNode;secondary?:boolean}) {
  return <Link className={secondary?"button secondary":"button"} href={href}>{children}<Icon name="arrow"/></Link>;
}
export function Heading({label,title,description}:{label:string;title:string;description:string}) {
  return <section className="page-heading"><div className="shell"><div className="eyebrow">{label}</div><h1>{title}</h1><p>{description}</p></div></section>;
}
export function Consult({title="Let’s explore what could work for your organization."}:{title?:string}) {
  return <section className="shell section"><div className="consult"><h2>{title}</h2><Button href="/contact?interest=consultation">Book a consultation</Button></div></section>;
}
export function ProductStatus({status}:{status:string}) {
  return <span className="status"><span aria-hidden="true"/> {status}</span>;
}
