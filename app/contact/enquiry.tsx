"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { industries, interests } from "../../lib/content";
import { Icon } from "../../components/site";

export default function Enquiry({initial,source}:{initial:string;source:string}){
  const [sending,setSending]=useState(false);
  const [error,setError]=useState("");
  const [reference,setReference]=useState("");
  const pending=useRef<{body:string;key:string}|null>(null);
  const locked=useRef(false);
  const result=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(reference)result.current?.focus();},[reference]);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(locked.current)return;
    locked.current=true;
    setError("");
    setSending(true);
    try{
      const fields=new FormData(event.currentTarget);
      const body=JSON.stringify({...Object.fromEntries(fields),consent:fields.get("consent")==="on",source});
      if(pending.current?.body!==body)pending.current={body,key:crypto.randomUUID()};
      const response=await fetch("/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json","Idempotency-Key":pending.current.key},body});
      const data=await response.json();
      if(!response.ok){
        if(response.status===409)pending.current=null;
        setError(data.error||"We could not send your enquiry. Please try again.");
      }else{
        setReference(data.reference);
      }
    }catch{
      setError("We could not confirm your enquiry. Please try again. A retry will reuse the same submission.");
    }finally{
      setSending(false);
      locked.current=false;
    }
  }
  if(reference)return <section className="receipt" aria-labelledby="receipt-heading">
    <h2 id="receipt-heading" tabIndex={-1} ref={result}>Enquiry received</h2>
    <p>Your reference is <strong>{reference}</strong>.</p><p>Keep this reference if you need to follow up.</p>
  </section>;
  return <form className="enquiry" method="post" action="/api/enquiries" onSubmit={submit} aria-label="Corporate enquiry" aria-busy={sending}>
    <noscript><p>Enable JavaScript to send an enquiry through this form.</p></noscript><div className="grid grid-two">
      <label>Full name <input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
      <label>Work email <input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
      <label>Organization <input name="organization" autoComplete="organization" required minLength={2} maxLength={160}/></label>
      <label>Job title (optional) <input name="role" autoComplete="organization-title" maxLength={120}/></label>
      <label>Industry (optional) <select name="industry" defaultValue=""><option value="">Select an industry</option>{industries.map(([name])=><option key={name}>{name}</option>)}<option>Other</option></select></label>
      <label>Service or product <select name="interest" defaultValue={initial} required>{interests.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label>Preferred contact method <select name="preferred" defaultValue="email"><option value="email">Email</option><option value="phone">Phone</option></select></label>
      <label>Phone number <input name="phone" type="tel" autoComplete="tel" required maxLength={45} aria-describedby="phone-format"/><span className="field-hint" id="phone-format">Include the country code for international numbers.</span></label>
      <label className="field-wide">What would you like to discuss? <textarea name="message" required minLength={15} maxLength={2500}/></label>
      <div className="trap" aria-hidden="true"><label>Fax <input name="fax" tabIndex={-1} autoComplete="off"/></label></div>
      <label className="check field-wide"><input name="consent" type="checkbox" required/><span>I have read the <Link href="/privacy-policy">enquiry privacy notice</Link> and agree that OSN can use these details to respond.</span></label>
      {error&&<p role="alert" className="error field-wide">{error}</p>}
      <button className="button field-wide" type="submit" disabled={sending}>{sending?"Sending enquiry…":"Send enquiry"} <Icon name="arrow"/></button>
    </div>
  </form>;
}
