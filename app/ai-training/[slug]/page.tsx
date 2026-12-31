import { notFound } from "next/navigation";
import { Button, Heading } from "../../../components/site";
import { programmes } from "../../../lib/content";
import { pageMeta } from "../../../lib/meta";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export const generateStaticParams=()=>programmes.map(({slug})=>({slug}));
export async function generateMetadata({params}:Props){const {slug}=await params;const item=programmes.find(entry=>entry.slug===slug);return item?pageMeta(item.title,item.description,"/ai-training/"+slug):{};}
export default async function TrainingDetail({params}:Props){const {slug}=await params;const item=programmes.find(entry=>entry.slug===slug);if(!item)notFound();return <><Heading label="Professional AI training" title={item.title} description={item.description}/><section className="shell section"><div className="prose"><h2>Learning outcomes</h2><ul>{item.topics.map(topic=><li key={topic}>{topic}</li>)}</ul><h2>Delivery format</h2><p>An approximately five-to-six-hour, on-site programme with practical demonstrations, guided exercises and a core curriculum adapted to your institution.</p><Button href={"/contact?interest="+item.slug}>Request a training proposal</Button></div></section></>}
