"use client";
import { useEffect } from "react";
export function Metrics(){
  useEffect(()=>{
    function click(event:MouseEvent){
      const element=event.target instanceof Element?event.target.closest("a[href]"):null;
      if(!element)return;
      const url=new URL(element.getAttribute("href")??"",location.href);
      const category=url.hostname==="school.openskillnepal.com"?"school":url.origin===location.origin&&url.pathname==="/contact"&&url.searchParams.get("interest")==="consultation"?"consultation":null;
      if(category)void fetch("/api/metrics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({category}),keepalive:true}).catch(()=>undefined);
    }
    document.addEventListener("click",click);
    return ()=>document.removeEventListener("click",click);
  },[]);
  return null;
}
