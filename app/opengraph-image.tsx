import { ImageResponse } from "next/og";
export const alt="Open Skill Nepal, practical AI transformation";
export const size={width:1200,height:630};
export const contentType="image/png";
export default function OpenGraphImage(){
  return new ImageResponse(<div style={{display:"flex",flexDirection:"column",justifyContent:"center",width:"100%",height:"100%",padding:90,background:"#0c1732",color:"white",fontFamily:"sans-serif"}}><div style={{display:"flex",fontSize:29,letterSpacing:6,color:"#a7f4ef"}}>OPEN SKILL NEPAL</div><div style={{display:"flex",fontSize:66,fontWeight:700,marginTop:26}}>AI training and consulting in Nepal</div><div style={{display:"flex",fontSize:34,color:"#c4d1e9",marginTop:20}}>Training · Workflow consulting · School technology</div></div>,size);
}
