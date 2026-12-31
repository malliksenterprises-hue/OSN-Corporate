import Link from "next/link";
import Image from "next/image";
import { Button, Consult, Icon, ProductStatus } from "../components/site";
import { industries, pillars, products, programmes } from "../lib/content";
import { pageMeta } from "../lib/meta";

export const metadata = pageMeta("Practical AI transformation in Nepal", "Explore AI training, institutional transformation, Education & EdTech and AI product concepts from Open Skill Nepal.", "/");
export default function Home() {
  return <>
    <section className="hero"><div className="shell hero-layout"><div className="hero-copy">
      <div className="eyebrow"><span/> AI transformation from Nepal</div>
      <h1>Build what’s next.<br/><em>Put AI to work.</em></h1>
      <p>Open Skill Nepal helps organizations build AI skills, improve everyday workflows and explore technology that fits the way they work.</p>
      <div className="actions"><Button href="/solutions">Explore our solutions</Button><Button href="/contact?interest=consultation" secondary>Book a consultation</Button></div>
    </div><div className="hero-art"><Image src="/editorial/kathmandu-team.webp" alt="" width={1536} height={1024} preload unoptimized/></div></div></section>
    <section className="shell section compact"><header className="section-head"><div className="eyebrow">What we do</div><h2>Four ways we help.</h2></header>
      <div className="grid grid-four">{pillars.map(pillar=><Link className="card pillar-card" href={pillar.href} key={pillar.href}><span className="tile"><Icon name={pillar.icon}/></span><h3>{pillar.title}</h3><p>{pillar.description}</p><span className="card-link">Explore <span className="sr-only">{pillar.title}</span><Icon name="arrow"/></span></Link>)}</div>
    </section>
    <section className="tint"><div className="shell section"><header className="section-head"><div className="eyebrow">AI products</div><h2>Ideas for everyday business.</h2><p>Explore the problems we’re designing for and tell us what your team needs.</p></header><div className="grid grid-three">{products.map(product=><article className="card" key={product.slug}><div className="card-top"><span className="tile"><Icon name={product.icon}/></span><ProductStatus status={product.status}/></div><h3><Link href={"/products/"+product.slug}>{product.name}</Link></h3><p>{product.description}</p><Link className="card-link" href={"/products/"+product.slug}>Explore <span className="sr-only">{product.name}</span><Icon name="arrow"/></Link></article>)}</div></div></section>
    <section className="shell section split"><header className="section-head"><div className="eyebrow">Professional AI training</div><h2>Build skills your team can use.</h2><p>Practical, hands-on programmes for teachers and organizational teams.</p><Button href="/ai-training">Explore AI training</Button></header><div className="stack">{programmes.map(item=><Link href={"/ai-training/"+item.slug} className="card" key={item.slug}><h3>{item.title}</h3><p>{item.description}</p><span className="card-link">View programme <span className="sr-only">{item.title}</span><Icon name="arrow"/></span></Link>)}</div></section>
    <section className="tint"><div className="shell section"><header className="section-head"><div className="eyebrow">Industries</div><h2>Start with your industry.</h2></header><div className="grid grid-four">{industries.map(([name,description])=><article className="industry" key={name}><h3>{name}</h3><p>{description}</p></article>)}</div></div></section>
    <section className="shell section"><header className="section-head"><div className="eyebrow">How we work</div><h2>From discovery to delivery.</h2></header><ol className="process grid grid-four">{[["Discover","Understand the people, processes and outcomes that matter."],["Design","Define the workflow, data boundaries and a way to measure progress."],["Implement","Deliver training, a focused pilot or an agreed integration."],["Support","Review adoption and refine the solution with your team."]].map(([name,detail])=><li key={name}><h3>{name}</h3><p>{detail}</p></li>)}</ol></section>
    <Consult/>
  </>;
}
