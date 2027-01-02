import Link from "next/link";
import { Heading, Icon, ProductStatus } from "../../components/site";
import { products } from "../../lib/content";
import { pageMeta } from "../../lib/meta";
export const metadata=pageMeta("AI product concepts","Explore Open Skill Nepal’s concepts for customer communication, office productivity and business intelligence.","/products");
export default function Products(){return <><Heading label="AI products & innovation" title="AI product concepts for organizations" description="We’re exploring practical tools for customer communication, workplace knowledge and business insight. Tell us which problems matter to your team."/><section className="shell section grid grid-three" aria-label="Product concepts">{products.map(item=><article className="card" key={item.slug}><div className="card-top"><span className="tile"><Icon name={item.icon}/></span><ProductStatus status={item.status}/></div><h2 style={{fontSize:"1.4rem"}}>{item.name}</h2><p>{item.description}</p><Link className="card-link" href={"/products/"+item.slug}>Explore <span className="sr-only">{item.name}</span><Icon name="arrow"/></Link></article>)}</section></>}
