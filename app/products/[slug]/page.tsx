import { notFound } from "next/navigation";
import { Button, Heading, ProductStatus } from "../../../components/site";
import { products } from "../../../lib/content";
import { pageMeta } from "../../../lib/meta";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export const generateStaticParams=()=>products.map(({slug})=>({slug}));
export async function generateMetadata({params}:Props){const {slug}=await params;const product=products.find(entry=>entry.slug===slug);return product?pageMeta(product.name+" concept",product.description,"/products/"+slug):{};}
export default async function Product({params}:Props){const {slug}=await params;const product=products.find(item=>item.slug===slug);if(!product)notFound();return <><Heading label="AI product concept" title={product.name} description={product.description}/><div className="shell section"><div className="prose"><ProductStatus status={product.status}/><h2>Capabilities we’re exploring</h2><ul>{product.capabilities.map(item=><li key={item}>{item}</li>)}</ul><p>Tell us how your organization would use this concept and what requirements matter most.</p><Button href={"/contact?interest="+product.slug}>Enquire about {product.name}</Button></div></div></>}
