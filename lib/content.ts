export const schoolUrl = "https://school.openskillnepal.com/";
export const siteUrl = "https://openskillnepal.com";
export const company = "Open Skill Nepal Pvt. Ltd.";
export const navigation = [
  ["Solutions", "/solutions"], ["AI Training", "/ai-training"],
  ["Education & EdTech", "/education"], ["AI Products", "/products"], ["About", "/about"],
] as const;

export const pillars = [
  { icon: "book", title: "AI Education & EdTech", description: "Help schools and learners build practical AI literacy and use educational technology with confidence.", href: "/education" },
  { icon: "people", title: "Professional AI Empowerment", description: "Equip teachers, teams and professionals with practical AI skills they can apply in their everyday work.", href: "/ai-training" },
  { icon: "layers", title: "Institutional AI Transformation", description: "Map real operational needs and design systems that support people, processes and decisions.", href: "/solutions" },
  { icon: "spark", title: "AI Products & Innovation", description: "Explore product concepts for customer communication, workplace knowledge and business insight.", href: "/products" },
] as const;

export const products = [
  { slug: "customer-assistant", name: "Customer Assistant", icon: "chat", status: "Concept", description: "A concept for helping organizations answer routine questions, capture enquiries and hand over complex conversations to staff.", capabilities: ["Organization-specific knowledge", "Nepali and English interaction", "Enquiry capture and human handover"] },
  { slug: "office-assistant", name: "Office Assistant", icon: "layers", status: "Concept", description: "A concept for finding internal information and turning organizational documents into usable reports, drafts and summaries.", capabilities: ["Search across approved documents", "Draft reports, letters and proposals", "Summarize documents and meetings"] },
  { slug: "business-intelligence", name: "Business Intelligence Assistant", icon: "chart", status: "Concept", description: "A concept for exploring operational data and reporting business trends through familiar data sources and questions.", capabilities: ["Explore Excel and CSV data", "Review sales and product performance", "Prepare management summaries"] },
] as const;

export const programmes = [
  { slug: "teachers", title: "Teacher AI Empowerment", description: "Help teachers plan lessons, prepare resources and use AI responsibly in their professional work.", topics: ["AI foundations and prompting", "Lesson planning, assessment and classroom materials", "Research, verification and responsible AI in education"] },
  { slug: "organizations", title: "Organizational AI Empowerment", description: "Help teams apply AI to communication, research and repeatable office work.", topics: ["AI foundations and prompting", "Documents, reports, presentations and analysis", "Workflow productivity and responsible use at work"] },
] as const;

export const solutionAreas = [
  ["Customer communication", "Map repetitive enquiries and define where people should take over. Explore an assistant backed by approved information.", "/products/customer-assistant"],
  ["Internal knowledge", "Help staff find approved procedures and documents without losing the context or source.", "/products/office-assistant"],
  ["Documents and reporting", "Identify repeatable tasks in preparing, summarizing and reviewing organizational documents.", "/products/office-assistant"],
  ["Business data analysis", "Turn routine questions about sales, operations and performance into useful analysis and reporting.", "/products/business-intelligence"],
  ["Workflow automation", "Map approvals, handovers and routine steps, then identify which parts can be automated with review.", "/contact?interest=consultation"],
  ["Custom AI and integrations", "Define a focused use case, integration requirements, data boundaries and a realistic pilot.", "/contact?interest=consultation"],
] as const;

export const industries = [
  ["Education", "Learning technology and institutional training."],
  ["Cooperatives & microfinance", "Member enquiries and internal knowledge."],
  ["Hospitality & tourism", "Guest communication and booking enquiries."],
  ["Trading & distribution", "Sales analysis, support and operational reporting."],
  ["NGOs & development", "Research, reporting and documentation."],
  ["Healthcare administration", "General information, appointments and administrative workflows."],
  ["Professional services", "Research and document workflows."],
  ["Manufacturing", "Operational reporting and inventory information."],
] as const;

export const interests = [
  { id: "consultation", label: "Business consultation" },
  { id: "training", label: "Professional AI training" },
  { id: "teachers", label: "Teacher AI Empowerment" },
  { id: "organizations", label: "Organizational AI Empowerment" },
  ...products.map(product => ({ id: product.slug, label: product.name })),
  { id: "education", label: "Education & EdTech" },
  { id: "other", label: "Other" },
];

export const staticPaths = ["/", "/solutions", "/ai-training", "/education", "/products", "/about", "/contact", "/privacy-policy", "/terms",
  ...products.map(product => `/products/${product.slug}`), ...programmes.map(programme => `/ai-training/${programme.slug}`)];
