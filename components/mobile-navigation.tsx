"use client";
import Link from "next/link";
import { useRef } from "react";
import { navigation } from "../lib/content";
export function MobileNavigation(){
  const panel=useRef<HTMLDetailsElement>(null);
  const trigger=useRef<HTMLElement>(null);
  function close(){if(panel.current)panel.current.open=false;}
  return <details ref={panel} className="mobile-nav" onKeyDown={event=>{
    if(event.key==="Escape"&&panel.current?.open){event.preventDefault();close();trigger.current?.focus();}
  }}><summary ref={trigger}>Menu</summary><nav aria-label="Mobile">
    {navigation.map(([title,path])=><Link key={path} href={path} onClick={close}>{title}</Link>)}
    <Link href="/contact" onClick={close}>Contact</Link><Link href="/contact?interest=consultation" onClick={close}>Book a consultation</Link>
  </nav></details>;
}
