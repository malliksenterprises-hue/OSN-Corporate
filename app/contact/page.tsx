import { EditorialPhoto } from "../../components/editorial-photo";
import { Heading } from "../../components/site";
import { interests, products } from "../../lib/content";
import { isPublic, pageMeta } from "../../lib/meta";
import Enquiry from "./enquiry";
export const metadata=pageMeta("Contact and consultation","Book a consultation or ask Open Skill Nepal about AI training, products, education or institutional transformation.","/contact");
export default async function Contact({searchParams}:{searchParams:Promise<{interest?:string|string[]}>}){
  const {interest}=await searchParams;
  const intakeOpen = !isPublic || process.env.OSN_CORPORATE_INTAKE_ENABLED === "1";
  const initial=interests.find(item=>item.id===interest)?.id??"consultation";
  const source=products.some(product=>product.slug===initial)?"product":initial==="education"?"education":["training","teachers","organizations"].includes(initial)?"training":"contact";
  return <><Heading label="Contact" title="Tell us what you’re working on." description="Enquire about a consultation, training programme or product concept."/><section className="shell section split"><div className="prose"><h2>Open Skill Nepal Pvt. Ltd.</h2><p>Describe your organization’s needs, the outcome you want, and any important timing. We’ll use your preferred contact method to follow up.</p>{!isPublic&&<p><strong>Isolated preview.</strong> Use sample details. Enquiries are saved for testing and no external notification is sent.</p>}<EditorialPhoto frame="studio"/></div>{intakeOpen ? <Enquiry key={initial} initial={initial} source={source}/> : <section className="card"><h2>Online enquiries are temporarily closed</h2><p>Explore our training, services, and products while enquiries are closed.</p></section>}</section></>;
}
