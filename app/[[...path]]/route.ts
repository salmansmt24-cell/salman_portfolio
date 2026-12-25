import { readFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { blogSeedPosts } from "@/lib/blog-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SITE = "https://jssalman.online";
const IMAGE = SITE + "/assets/images/salman-profile.png";
function esc(v: unknown) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!)); }
function validValue(v: string,t: string,f: string) {
  if(t==="image") return /^(assets\/images\/|uploads\/)[a-zA-Z0-9_./-]+$/.test(v)&&!v.includes("..")?v:f;
  if(t==="url") { if(v.startsWith("mailto:")) return v; try { const u=new URL(v); return ["http:","https:"].includes(u.protocol)?v:f; } catch { return f; } }
  return v;
}
const pages = [
 {slug:"wordpress-development",title:"WordPress Developer in Dhaka | Md. Salman Dewan",h1:"WordPress Website Development",description:"WordPress website development in Dhaka, Bangladesh by Md. Salman Dewan. Responsive business websites, redesigns, Elementor builds and website improvements.",intro:"I build and improve WordPress websites with clear structure, responsive layouts and practical functionality. Whether you need a new business website, a redesign or help improving an existing WordPress site, the work starts with your goals and required features.",items:["Custom WordPress website design and development","Responsive layouts for desktop, tablet and mobile","Elementor and page-builder implementation where suitable","WooCommerce setup and store improvements","Website speed and on-page SEO fundamentals","Content updates, troubleshooting and ongoing management"],faqs:[["Can you build a new WordPress business website?","Yes. I can create a business website based on your required pages, content, design direction and functionality."],["Can you redesign an existing WordPress website?","Yes. I can review the current site and implement agreed layout, content, responsive and usability improvements."],["Will the website work on mobile?","Responsive behavior is included and should be checked across desktop, tablet and mobile before handover."]]},
 {slug:"woocommerce-development",title:"WooCommerce Developer | Online Store Setup",h1:"WooCommerce Store Development",description:"WooCommerce store setup and improvements by Md. Salman Dewan. Responsive WordPress online stores with product, checkout and store-management essentials.",intro:"I help set up and improve WooCommerce stores around your products, customer journey and operational requirements, keeping the shopping experience clear and practical.",items:["WooCommerce installation and store configuration","Product categories, product pages and shop navigation","Responsive product and shop layouts","Checkout and contact-flow configuration","Store content and product-management support","Performance and on-page SEO fundamentals"],faqs:[["Can you set up a new WooCommerce store?","Yes. Scope can include store configuration, product structure, design and agreed checkout setup."],["Can you improve an existing store?","Yes. I can review usability, product pages, navigation and technical issues, then implement agreed improvements."],["Do I need to provide payment gateway details?","You should provide the payment provider account through a secure method. Never share passwords in public messages."]]},
 {slug:"shopify-store-management",title:"Shopify Store Setup & Management | Md. Salman Dewan",h1:"Shopify Store Setup and Management",description:"Shopify store setup, website management and storefront improvements by Md. Salman Dewan for businesses that want a clear, responsive online shop.",intro:"I support Shopify store owners with storefront setup, content and product updates, layout improvements and day-to-day website management. The goal is to keep the store organized, easy to browse and aligned with your brand.",items:["Shopify storefront setup and theme customization","Product, collection and page content updates","Navigation and storefront layout improvements","Responsive design checks","Basic on-page SEO fields and image alt text","Ongoing store content and website management"],faqs:[["Can you manage an existing Shopify store?","Yes. I can help with agreed product, collection, page, navigation and storefront updates."],["Can you customize a Shopify theme?","Yes, within the theme capabilities and agreed scope. Complex custom functionality may need separate planning."],["Can you help upload products?","Yes. Product entry and organization can be included when product information and images are supplied."]]},
 {slug:"wix-website-design",title:"Wix Website Designer | Responsive Wix Website Design",h1:"Wix Website Design and Management",description:"Responsive Wix website design and website management by Md. Salman Dewan, helping businesses present their services clearly online.",intro:"A good Wix website should make it easy for visitors to understand your business and take the next step. I help create, update and manage Wix websites with clear page structure, consistent content and responsive layouts.",items:["Wix website design and page setup","Existing Wix website redesign and content updates","Responsive layout and navigation improvements","Service, contact and landing pages","Image, heading and metadata optimization","Ongoing Wix website management"],faqs:[["Can you redesign my current Wix website?","Yes. I can review the existing pages and implement agreed design and content improvements."],["Can you create a landing page in Wix?","Yes. The landing page can be structured around one clear goal, relevant content and a visible call to action."],["Can you update the content after launch?","Ongoing content and website management can be arranged as a separate scope."]]},
 {slug:"b2b-lead-generation",title:"B2B Lead Generation & Web Research | Md. Salman Dewan",h1:"B2B Lead Generation and Web Research",description:"B2B lead generation, targeted prospect research and data entry support by Md. Salman Dewan for organized business outreach workflows.",intro:"Useful B2B prospect research starts with a clear target audience and consistent data standards. I help organize prospect lists and business research based on the criteria, fields and sources agreed for your project.",items:["Targeted company and prospect research","Lead list building using agreed criteria","Data entry, cleanup and spreadsheet formatting","Business contact research where publicly available","Duplicate checks and structured data delivery","Website and online business research support"],faqs:[["What information is needed to start?","Please provide target industries, locations, job titles, company size and the fields you need in the final list."],["Can you follow a custom spreadsheet?","Yes. I can work with your existing template or an agreed column structure."],["Do you guarantee that every lead will convert?","No. Research can improve targeting and organization, but outcomes depend on your offer, outreach and market."]]},
 {slug:"website-management",title:"Website Management & Maintenance | WordPress, Shopify, Wix",h1:"Website Management and Maintenance",description:"Website management for WordPress, Shopify and Wix, including content updates, page improvements and routine website support by Md. Salman Dewan.",intro:"Websites need regular attention after launch. I provide practical website management support for content updates, page improvements, store maintenance tasks and agreed troubleshooting across common website platforms.",items:["Website content and page updates","WordPress, Shopify and Wix management","Image, link and navigation updates","Routine visual and responsive checks","Basic on-page SEO maintenance","Task-based website troubleshooting and support"],faqs:[["Which platforms can you manage?","My website-management work includes WordPress, Shopify and Wix, depending on the task and access."],["Can you provide ongoing support?","Yes. Ongoing support can be arranged around an agreed task list, response expectations and monthly workload."],["Do you work directly on a live website?","A staging or preview environment is preferable when available, followed by review and approval before publishing."]]}
];

pages.push(
 {slug:"web-design",title:"Website Design & Redesign Services | Md. Salman Dewan",h1:"Website Design and Redesign",description:"Responsive website design and redesign services by Md. Salman Dewan, focused on clear page structure, visual consistency, accessibility and mobile usability.",intro:"A business website should explain what you offer and help visitors take the next step. I plan and improve website layouts around your content, audience and practical business goals, with a consistent experience across desktop and mobile.",items:["Website structure and page-layout planning","Responsive business website and landing-page design","Existing website redesign and visual cleanup","Navigation, typography, spacing and content hierarchy improvements","Image preparation, accessibility and mobile usability checks","Implementation support and post-launch content updates"],faqs:[["What do you need before starting a website design project?","A short business overview, the intended audience, the pages you need, brand assets and examples of styles you like are a useful starting point."],["Can you redesign an existing website?","Yes. I can review the current structure and agree a focused scope for layout, content hierarchy, mobile usability and visual improvements."],["Will the design work on mobile devices?","Responsive layouts and checks across common screen sizes are part of the agreed design and implementation process."]]},
 {slug:"lead-generation",title:"B2B Lead Generation Services | Md. Salman Dewan",h1:"B2B Lead Generation and Prospect Research",description:"B2B lead generation and prospect research support by Md. Salman Dewan, with agreed targeting criteria, structured research and organized spreadsheet delivery.",intro:"A useful prospect list begins with a well-defined audience. I help research and organize business prospects using the industry, location, role and company criteria agreed before work begins. The focus is on clear sourcing and consistent data, not unsupported promises about conversions.",items:["Target-market and ideal-customer-profile research","Company and business prospect identification","Publicly available business contact research","Lead list building using agreed filters and fields","Duplicate checks, data cleanup and spreadsheet formatting","Source notes and structured delivery for outreach workflows"],faqs:[["What details should I provide?","Share target industries, locations, company size, job titles, required fields and any exclusions or source preferences."],["Can you use my spreadsheet template?","Yes. I can follow an existing spreadsheet or agree a clear column structure before research begins."],["Do you guarantee that leads will convert into customers?","No. Research can help organize relevant prospects, but conversion depends on your offer, outreach, timing and market."]]},
 {slug:"data-entry-online-research",title:"Data Entry & Online Research Services | Md. Salman Dewan",h1:"Data Entry and Online Research",description:"Accurate data entry, web research and spreadsheet organization by Md. Salman Dewan for businesses that need structured information and careful data handling.",intro:"Good research and data entry work should be organized, consistent and easy to review. I help collect and format information from agreed sources, follow your instructions and deliver structured files that are easier to use in daily business workflows.",items:["Online research using agreed topics and source criteria","Data entry into Excel, Google Sheets or supplied templates","Data collection and structured spreadsheet preparation","Data cleanup, formatting and duplicate checks","Product, company and website information research","Quality checks against the agreed fields and instructions"],faqs:[["Which file formats can you work with?","I can work with common spreadsheet formats and supplied templates, including Excel and Google Sheets."],["Can you follow custom research instructions?","Yes. Clear criteria, examples and required fields help keep the research consistent with your needs."],["How do you handle incomplete information?","I follow the agreed rules for missing data and can leave fields blank or add source notes rather than inventing information."]]},
 {slug:"ecommerce-management",title:"Ecommerce Website Management Services | Md. Salman Dewan",h1:"Ecommerce Website Management",description:"Ecommerce website management support for product content, store pages, navigation and routine storefront updates across common online store platforms.",intro:"An online store needs clear product information, predictable navigation and regular content maintenance. I help organize agreed store updates and improve the customer-facing experience while respecting the platform and access permissions already in place.",items:["Product and category content entry or updates","Product descriptions, images and basic metadata","Collection, category and navigation organization","Store page and promotional content updates","Responsive storefront and customer-journey checks","Routine ecommerce content maintenance and support"],faqs:[["Which ecommerce platforms can you support?","The scope can include WooCommerce and Shopify, depending on the store setup and the tasks agreed."],["Do I need to provide product information?","Yes. Accurate product details, pricing, images and policies should be supplied or approved by the store owner."],["Can you change checkout or payment settings?","Only when specifically agreed and with the store owner's secure access and payment-provider instructions. Never send passwords in public messages."]]},
 {slug:"fiverr-platform-support",title:"Fiverr Profile & Gig Support | Md. Salman Dewan",h1:"Fiverr Profile and Gig Support",description:"Fiverr profile and gig content support by Md. Salman Dewan, including profile presentation, service descriptions, portfolio organization and marketplace research.",intro:"A clear freelancer profile helps potential clients understand the services offered and the type of work they can request. I can help review and organize profile information and gig content using accurate details supplied by the account owner.",items:["Fiverr profile text and service-positioning review","Gig title, description and FAQ editing","Service package and requirement wording support","Portfolio image and project presentation organization","Competitor and marketplace listing research","Profile consistency and content proofreading"],faqs:[["Can you guarantee Fiverr rankings or orders?","No. Marketplace visibility and orders are controlled by Fiverr systems and buyer demand. I can help improve clarity and presentation, but cannot guarantee rankings or sales."],["Will you need my Fiverr password?","No password should be shared in chat. Use Fiverr's approved account permissions and keep account security under your control."],["Can you write gig descriptions?","Yes. I can draft and refine descriptions based on your real service scope, deliverables and working process."]]}
);



function markdownToHtml(markdown: string) {
 const lines=String(markdown||"").replace(/\r/g,"").split("\n"),out:string[]=[];let paragraph:string[]=[],list:string[]=[];
 const flushP=()=>{if(paragraph.length){out.push("<p>"+paragraph.map(esc).join("<br>")+"</p>");paragraph=[];}};
 const flushL=()=>{if(list.length){out.push("<ul>"+list.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>");list=[];}};
 for(const raw of lines){const line=raw.trim();if(!line){flushP();flushL();continue;}if(line.startsWith("### ")){flushP();flushL();out.push("<h3>"+esc(line.slice(4))+"</h3>");continue;}if(line.startsWith("## ")||line.startsWith("# ")){flushP();flushL();out.push("<h2>"+esc(line.replace(/^#{1,2}\s+/,""))+"</h2>");continue;}if(/^[-*]\s+/.test(line)){flushP();list.push(line.replace(/^[-*]\s+/,""));continue;}flushL();paragraph.push(line);}
 flushP();flushL();return out.join("\n");
}
async function siteShell(content:string,meta:{title:string;description:string;canonical:string;image?:string;type?:string;schema?:unknown},blogActive=false) {
 const [template,defaultsRaw]=await Promise.all([readFile(path.join(process.cwd(),"public/template.html"),"utf8"),readFile(path.join(process.cwd(),"public/defaults.json"),"utf8")]);
 const defaults=JSON.parse(defaultsRaw) as Array<{key:string;value:string;type?:string}>,byKey=new Map(defaults.map(x=>[x.key,x]));
 let values:Record<string,string>={};
 if(process.env.DATABASE_URL){try{const sql=neon(process.env.DATABASE_URL);const rows=await sql`SELECT content_key,content_value FROM cms_content`;values=Object.fromEntries(rows.map((r:any)=>[String(r.content_key),String(r.content_value)]));}catch(error){console.error("Site shell CMS lookup failed",error);}}
 const filled=template.replace(/\{\{CMS:([a-zA-Z0-9_-]+)\}\}/g,(_m,key:string)=>{const entry=byKey.get(key);return entry?esc(validValue(String(values[key]??entry.value??""),entry.type??"text",String(entry.value??""))):"";});
 let head=filled.match(/<head>([\s\S]*?)<\/head>/i)?.[1]??"";
 head=head.replace(/<title>[\s\S]*?<\/title>/i,"<title>"+esc(meta.title)+"</title>");
 head=head.replace(/<meta name="description"[^>]*>/i,'<meta name="description" content="'+esc(meta.description)+'"/>');
 head=head.replace(/<link rel="canonical"[^>]*>/i,'<link rel="canonical" href="'+esc(meta.canonical)+'"/>');
 head=head.replace(/<meta property="og:type"[^>]*>/i,'<meta property="og:type" content="'+(meta.type==="article"?"article":"website")+'"/>');
 head=head.replace(/<meta property="og:title"[^>]*>/i,'<meta property="og:title" content="'+esc(meta.title)+'"/>');
 head=head.replace(/<meta property="og:description"[^>]*>/i,'<meta property="og:description" content="'+esc(meta.description)+'"/>');
 head=head.replace(/<meta property="og:url"[^>]*>/i,'<meta property="og:url" content="'+esc(meta.canonical)+'"/>');
 head=head.replace(/<meta property="og:image"[^>]*>/i,'<meta property="og:image" content="'+esc(meta.image||IMAGE)+'"/>');
 head=head.replace(/<meta name="twitter:card"[^>]*>/i,'<meta name="twitter:card" content="summary_large_image"/>');
 head=head.replace(/<meta name="twitter:title"[^>]*>/i,'<meta name="twitter:title" content="'+esc(meta.title)+'"/>');
 head=head.replace(/<meta name="twitter:description"[^>]*>/i,'<meta name="twitter:description" content="'+esc(meta.description)+'"/>');
 head=head.replace(/<meta name="twitter:image"[^>]*>/i,'<meta name="twitter:image" content="'+esc(meta.image||IMAGE)+'"/>');
 head=head.replace(/<meta name="robots"[^>]*>/i,'<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"/>');
 head=head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi,"").replace('href="assets/css/style.css"','href="/assets/css/style.css"');
 if(meta.schema){const json=JSON.stringify(meta.schema).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026");head+='<script type="application/ld+json">'+json+'</script>';}
 let nav=filled.match(/<nav class="navbar navbar-expand-lg fixed-top nav-main"[\s\S]*?<\/nav>/i)?.[0]??"";
 nav=nav.replace(/href="#(home|about|services|portfolio|experience|skills|education|contact)"/g,'href="/#$1"').replace('href="/#home"','href="/"').replace(/ class="nav-link active"/g,' class="nav-link"');
 if(blogActive)nav=nav.replace('class="nav-link" href="/blog"','class="nav-link active" href="/blog"');
 let footer=filled.match(/<footer class="portfolio-footer">[\s\S]*?<\/footer>/i)?.[0]??"";
 footer=footer.replace(/href="#([^"]*)"/g,'href="/#$1"');
 const css='<style>.site-content{padding:118px 0 64px;min-height:55vh;color:#142746}.site-content .container{max-width:1120px}.site-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;font-weight:800;color:#4673bf}.site-content h1{font-family:"Space Grotesk",sans-serif;font-size:clamp(2.15rem,5vw,3.75rem);line-height:1.12;letter-spacing:-.035em;color:#102344;margin:12px 0 18px}.site-content h2{font-family:"Space Grotesk",sans-serif;font-size:clamp(1.35rem,3vw,2rem);color:#13294c;margin:34px 0 14px}.site-content h3{font-size:1.08rem;color:#18345e}.site-lead{font-size:clamp(1rem,2vw,1.18rem);line-height:1.8;color:#526782;max-width:850px}.site-panel{background:#fff;border:1px solid #dfe8f4;border-radius:18px;padding:clamp(18px,3vw,28px);box-shadow:0 10px 32px rgba(24,54,100,.045)}.site-content p,.site-content li{line-height:1.8;color:#50627d}.site-content li{margin:8px 0}.site-cta{display:inline-flex;align-items:center;gap:9px;border-radius:10px;padding:13px 19px;background:linear-gradient(110deg,#3267e8,#6b56d9);color:#fff!important;text-decoration:none;font-weight:700;margin-top:12px}.site-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:18px}.site-post-card{height:100%;overflow:hidden;border:1px solid #e0e8f3;border-radius:16px;background:#fff;box-shadow:0 8px 28px rgba(22,47,88,.045)}.site-post-card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#eaf0f8}.site-post-card-body{padding:18px}.site-post-card h2{font-size:1.22rem;line-height:1.35;margin:8px 0}.site-post-card a{color:#17345e;text-decoration:none}.site-post-meta{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:#7888a0}.site-article{max-width:900px;margin:0 auto}.site-article-cover{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:20px;display:block;background:#eaf0f8;margin:18px 0 24px}.site-article-content{font-size:16px;line-height:1.9}.site-article-content h2{margin-top:36px}.site-article-content h3{margin-top:26px}.site-article-content p{margin:14px 0}.site-article-content ul{padding-left:24px}.site-breadcrumb{font-size:12px;color:#7a8ba4;margin-bottom:16px}.site-breadcrumb a{color:#416cb6;text-decoration:none}.site-faq details{background:#fff;border:1px solid #dfe8f4;border-radius:12px;padding:16px 18px;margin:10px 0}.site-faq summary{font-weight:700;color:#20385d;cursor:pointer}.site-faq details p{margin:10px 0 0}@media(max-width:767px){.site-content{padding-top:100px}.site-content .container{padding-left:18px;padding-right:18px}.site-article-cover{border-radius:13px}}</style>';
 return '<!DOCTYPE html><html lang="en"><head>'+head+css+'</head><body>'+nav+content+footer+'<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" defer></script></body></html>';
}
async function getPublishedPosts() {
 if(!process.env.DATABASE_URL)return [];
 try{
  const sql=neon(process.env.DATABASE_URL);
  await sql`CREATE TABLE IF NOT EXISTS cms_blog_posts(id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,title VARCHAR(220) NOT NULL,slug VARCHAR(240) NOT NULL UNIQUE,excerpt TEXT NOT NULL DEFAULT '',content_markdown TEXT NOT NULL DEFAULT '',featured_image TEXT NOT NULL DEFAULT '',image_alt TEXT NOT NULL DEFAULT '',author_name VARCHAR(160) NOT NULL DEFAULT 'Md. Salman Dewan',status VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),published_at TIMESTAMPTZ,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS cms_blog_meta(meta_key VARCHAR(100) PRIMARY KEY,meta_value TEXT NOT NULL DEFAULT '',created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  const marker=await sql`SELECT meta_key FROM cms_blog_meta WHERE meta_key='starter_posts_seeded_v2' LIMIT 1` as any[];
  if(!marker.length){
   for(const article of blogSeedPosts){
    const content=article.sections.map((section:any)=>"## "+section[0]+"\n\n"+section.slice(1).join("\n\n")).join("\n\n");
    await sql`INSERT INTO cms_blog_posts(title,slug,excerpt,content_markdown,featured_image,image_alt,author_name,status,published_at)
     VALUES(${article.title},${article.slug},${article.excerpt},${content},${article.image},${article.imageAlt},${"Md. Salman Dewan"},${"published"},NOW()) ON CONFLICT(slug) DO UPDATE SET featured_image=EXCLUDED.featured_image,image_alt=EXCLUDED.image_alt`;
   }
   await sql`INSERT INTO cms_blog_meta(meta_key,meta_value) VALUES('starter_posts_seeded_v2','yes') ON CONFLICT(meta_key) DO NOTHING`;
  }
  return await sql`SELECT id,title,slug,excerpt,content_markdown,featured_image,image_alt,author_name,status,published_at,updated_at FROM cms_blog_posts WHERE status='published' AND published_at<=NOW() ORDER BY published_at DESC,id DESC` as any[];
 }catch(error){console.error("Published blog lookup failed",error);return [];}
}
function dateText(value:unknown){const d=new Date(String(value??""));return Number.isNaN(d.getTime())?"":d.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"});}
function renderBlogIndex(posts:any[]) {
 const cards=posts.map(p=>'<article class="site-post-card"><a href="/blog/'+esc(p.slug)+'"><img loading="lazy" src="'+esc(p.featured_image||IMAGE)+'" alt="'+esc(p.image_alt||p.title)+'"></a><div class="site-post-card-body"><div class="site-post-meta"><span>'+esc(dateText(p.published_at))+'</span><span>By '+esc(p.author_name||"Md. Salman Dewan")+'</span></div><h2><a href="/blog/'+esc(p.slug)+'">'+esc(p.title)+'</a></h2><p>'+esc(p.excerpt)+'</p><a href="/blog/'+esc(p.slug)+'">Read article →</a></div></article>').join("");
 return '<main class="site-content"><div class="container"><div class="site-eyebrow">Insights · Tutorials · Website Guides</div><h1>Blog &amp; Website Guides</h1><p class="site-lead">Practical articles about WordPress, website design, ecommerce, SEO and online business workflows.</p><div class="site-grid" style="margin-top:30px">'+(cards||'<div class="site-panel"><h2>No articles published yet</h2><p>New guides will appear here when they are published.</p></div>')+'</div></div></main>';
}
function renderBlogPost(p:any,allPosts:any[]) {
 const canonical=SITE+"/blog/"+p.slug,image=String(p.featured_image||IMAGE);
 const published=new Date(p.published_at||Date.now()).toISOString(),updated=new Date(p.updated_at||p.published_at||Date.now()).toISOString();
 const schema={"@context":"https://schema.org","@type":"BlogPosting","headline":p.title,"description":p.excerpt,"image":[image],"datePublished":published,"dateModified":updated,"author":{"@type":"Person","name":p.author_name||"Md. Salman Dewan","url":SITE+"/"},"publisher":{"@type":"Person","name":"Md. Salman Dewan","url":SITE+"/"},"mainEntityOfPage":canonical,"inLanguage":"en"};
 const content='<main class="site-content"><article class="container site-article"><div class="site-breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a> / '+esc(p.title)+'</div><div class="site-eyebrow">Article · Website Guides</div><h1>'+esc(p.title)+'</h1><p class="site-lead">'+esc(p.excerpt)+'</p><div class="site-post-meta"><span>Published '+esc(dateText(p.published_at))+'</span><span>By '+esc(p.author_name||"Md. Salman Dewan")+'</span><span>Updated '+esc(dateText(p.updated_at||p.published_at))+'</span></div><img class="site-article-cover" src="'+esc(image)+'" alt="'+esc(p.image_alt||p.title)+'"><div class="site-panel site-article-content">'+markdownToHtml(p.content_markdown)+'</div><div class="site-panel" style="margin-top:24px"><strong>About the author</strong><p>'+esc(p.author_name||"Md. Salman Dewan")+' writes practical website guides about web development and website management.</p><a class="site-cta" href="/#contact">Discuss a project →</a></div><section class="site-panel" style="margin-top:24px"><h2 style="margin-top:0">Related Services</h2><p>Need help applying these ideas to a live website? Explore the relevant service pages:</p><ul><li><a href="/wordpress-development">WordPress website development</a></li><li><a href="/woocommerce-development">WooCommerce store development</a></li><li><a href="/website-management">Website management and maintenance</a></li><li><a href="/web-design">Responsive website design</a></li></ul></section><section style="margin-top:28px"><h2>More Website Guides</h2><div class="site-grid">'+allPosts.filter((item:any)=>item.slug!==p.slug).slice(0,3).map((item:any)=>'<article class="site-panel"><h3><a href="/blog/'+esc(item.slug)+'">'+esc(item.title)+'</a></h3><p>'+esc(item.excerpt)+'</p><a href="/blog/'+esc(item.slug)+'">Read guide →</a></article>').join("")+'</div></section><p style="margin-top:24px"><a href="/blog">← Back to all articles</a></p></article></main>';
 return {content,schema};
}
function makePage(p: typeof pages[number]) {
 const canonical=SITE+"/"+p.slug;
 const faq=p.faqs.map(x=>'<details><summary>'+esc(x[0])+'</summary><p>'+esc(x[1])+'</p></details>').join("");
 const related=pages.filter(x=>x.slug!==p.slug).map(x=>'<article class="site-panel"><h3>'+esc(x.h1)+'</h3><p>'+esc(x.description)+'</p><a href="/'+esc(x.slug)+'">Explore service →</a></article>').join("");
 const schema={"@context":"https://schema.org","@graph":[{"@type":"Service","@id":canonical+"#service","name":p.h1,"serviceType":p.h1,"description":p.description,"url":canonical,"provider":{"@type":"Person","name":"Md. Salman Dewan","url":SITE+"/"},"areaServed":[{"@type":"Country","name":"Bangladesh"},{"@type":"Place","name":"Worldwide"}]},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Services","item":SITE+"/#services"},{"@type":"ListItem","position":3,"name":p.h1,"item":canonical}]},{"@type":"FAQPage","mainEntity":p.faqs.map(x=>({"@type":"Question","name":x[0],"acceptedAnswer":{"@type":"Answer","text":x[1]}}))}]};
 const content='<main class="site-content"><div class="container"><div class="site-breadcrumb"><a href="/">Home</a> / <a href="/#services">Services</a> / '+esc(p.h1)+'</div><div class="site-eyebrow">Professional website services · Dhaka, Bangladesh · Worldwide</div><h1>'+esc(p.h1)+'</h1><p class="site-lead">'+esc(p.intro)+'</p><a class="site-cta" href="/#contact">Discuss your project →</a><section style="margin-top:34px"><h2>How I can help</h2><div class="site-grid">'+p.items.map((item:string,i:number)=>'<article class="site-panel"><div class="site-eyebrow">SERVICE '+String(i+1).padStart(2,"0")+'</div><h3>'+esc(item)+'</h3><p>Scope and priorities are agreed before work begins so the deliverable is clear and suitable for your project.</p></article>').join("")+'</div></section><section style="margin-top:34px"><h2>My working process</h2><div class="site-grid"><article class="site-panel"><h3>01 · Understand</h3><p>Review your goals, existing website or source material, audience and required outcome.</p></article><article class="site-panel"><h3>02 · Plan</h3><p>Confirm the scope, required content, access, milestones and review points before implementation.</p></article><article class="site-panel"><h3>03 · Deliver</h3><p>Complete the agreed work, check the result and share it for your review.</p></article><article class="site-panel"><h3>04 · Improve</h3><p>Apply agreed feedback and provide handover notes or follow-up support where included.</p></article></div></section><section class="site-faq" style="margin-top:34px"><h2>Frequently asked questions</h2>'+faq+'</section><section style="margin-top:34px"><h2>Explore related services</h2><div class="site-grid">'+related+'</div></section><section class="site-panel" style="margin-top:34px"><h2>Let’s discuss your project</h2><p>Share your requirements, expected outcome and timeline. I can review the details and help define a practical scope.</p><a class="site-cta" href="/#contact">Contact Md. Salman Dewan →</a></section></div></main>';
 return {content,schema};
}
const legalPages:Record<string,{title:string;description:string;heading:string;sections:Array<[string,string]>}> = {
 "/privacy-policy":{title:"Privacy Policy | Md. Salman Dewan",description:"Privacy information for visitors who use the jssalman.online portfolio and contact form.",heading:"Privacy Policy",sections:[["Information you provide","If you contact this website, the information you submit may include your name, email address, service enquiry and message. Please do not include passwords, payment card details or other sensitive account credentials in a contact form."],["How information is used","Information submitted through the contact form is used to respond to enquiries, discuss requested services and maintain relevant business communications. It is not offered for sale."],["Technical information and analytics","The hosting provider may process technical request data such as IP address, browser information and server logs to operate and protect the website. Where analytics tools are enabled, they may collect usage information such as page visits, device or browser details and approximate location. You can manage cookies through your browser settings."],["Third-party services and external links","This website may link to third-party platforms or use third-party services for hosting, analytics, fonts, media or communication. Those providers process information under their own privacy terms. Review their policies before using their services."],["Data security and retention","Reasonable measures are used to protect information handled through this website. Enquiry information is retained only as needed for communication, business records, security or legal obligations. No internet transmission or storage method can be guaranteed completely secure."],["Your choices and contact","You may request access to, correction of or deletion of personal information you submitted, subject to applicable record-keeping requirements. Use the contact section on the homepage to make a request."]]},
 "/terms-and-conditions":{title:"Terms & Conditions | Md. Salman Dewan",description:"Terms for using the jssalman.online portfolio, website guides and service information.",heading:"Terms &amp; Conditions",sections:[["Website information","This website provides portfolio information, educational articles and descriptions of services. Content is general information and may be updated without notice. It is not a substitute for a project-specific assessment or professional advice."],["Service scope and agreements","A service description is an overview, not a binding quotation or promise that every listed task is included. Project scope, deliverables, timeline, fees, access requirements and revisions should be agreed in writing before work begins."],["Accuracy and availability","Reasonable care is taken to keep information useful and current, but errors, omissions or temporary interruptions may occur. No guarantee is made that the website will always be available or that information is suitable for every situation."],["Intellectual property","Unless otherwise stated, original text, layout and materials on this website are protected by applicable intellectual-property laws. You may not copy or republish substantial material without permission. Client-owned materials remain subject to the rights and permissions of their owners."],["External websites","Links to external websites are provided for convenience. Their content, availability, security and privacy practices are controlled by their respective owners."],["Limitation and changes","To the extent permitted by applicable law, use of this website is at your own discretion. These terms may be updated when the website or services change. Continued use after an update indicates acceptance of the revised terms."]]}}
function renderLegal(path:string) {
 const page=legalPages[path];const body=page.sections.map(s=>'<section class="site-panel" style="margin-top:14px"><h2>'+esc(s[0])+'</h2><p>'+esc(s[1])+'</p></section>').join("");
 return {content:'<main class="site-content"><div class="container" style="max-width:900px"><div class="site-eyebrow">Website information</div><h1>'+page.heading+'</h1><p class="site-lead">'+esc(page.description)+'</p>'+body+'</div></main>',meta:{title:page.title,description:page.description,canonical:SITE+path,schema:{"@context":"https://schema.org","@type":"WebPage","name":page.title,"url":SITE+path,"inLanguage":"en"}}};
}

export async function GET(request: Request) {
 const pathname=new URL(request.url).pathname.replace(/\/+$/,"")||"/";
 // Permanently consolidate legacy file-style URLs onto the matching homepage sections.
 if (pathname === "/index.html") return Response.redirect(SITE + "/", 301);
 const legacyAnchors: Record<string,string> = {
  "/about.html": "about",
  "/contact.html": "contact",
  "/experience.html": "experience",
  "/portfolio.html": "portfolio",
  "/services.html": "services"
 };
 if (legacyAnchors[pathname]) return Response.redirect(SITE + "/#" + legacyAnchors[pathname], 301);
 // This default CMS starter article has no equivalent portfolio content.
 if (pathname === "/hello-world") return new Response("Gone", { status: 410, headers: { "content-type": "text/plain; charset=utf-8" } });
 if(pathname==="/sitemap.xml") {
  const posts=await getPublishedPosts();
  const urls=["/","/blog","/privacy-policy","/terms-and-conditions",...pages.map(p=>"/"+p.slug),...posts.map((p:any)=>"/blog/"+p.slug)];
  const xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>"<url><loc>"+SITE+u+"</loc><changefreq>"+(u==="/"?"monthly":"yearly")+"</changefreq><priority>"+(u==="/"?"1":u==="/blog"?"0.8":"0.7")+"</priority></url>").join("")+"</urlset>";
  return new Response(xml,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"public, max-age=1800, s-maxage=1800"}});
 }
 if(pathname==="/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: "+SITE+"/sitemap.xml\n",{headers:{"content-type":"text/plain; charset=utf-8"}});
 const sectionAnchors:Record<string,string>={about:"about",services:"services",portfolio:"portfolio",experience:"experience",skills:"skills",education:"education",contact:"contact"};
 if(pathname==="/blog") {
  const posts=await getPublishedPosts();
  const content=renderBlogIndex(posts);
  const html=await siteShell(content,{title:"Blog & Website Guides | Md. Salman Dewan",description:"Practical articles about WordPress, website design, ecommerce, SEO and online business workflows by Md. Salman Dewan.",canonical:SITE+"/blog",image:IMAGE},true);
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff","cache-control":"public, max-age=300"}});
 }
 if(pathname.startsWith("/blog/")) {
  const slug=pathname.slice("/blog/".length),posts=await getPublishedPosts(),post=posts.find((item:any)=>item.slug===slug);
  if(!post)return new Response("Not Found",{status:404,headers:{"content-type":"text/plain; charset=utf-8","x-robots-tag":"noindex"}});
  const rendered=renderBlogPost(post,posts);
  const html=await siteShell(rendered.content,{title:post.title+" | JS Salman",description:post.excerpt,canonical:SITE+"/blog/"+post.slug,image:post.featured_image||IMAGE,type:"article",schema:rendered.schema},true);
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff","cache-control":"public, max-age=300"}});
 }
 const service=pages.find(item=>pathname==="/"+item.slug);
 if(service) {
  const rendered=makePage(service),html=await siteShell(rendered.content,{title:service.title,description:service.description,canonical:SITE+"/"+service.slug,image:IMAGE,schema:rendered.schema});
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff","cache-control":"public, max-age=300"}});
 }
 if(legalPages[pathname]) {
  const rendered=renderLegal(pathname),html=await siteShell(rendered.content,rendered.meta);
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff","cache-control":"public, max-age=300"}});
 }
 if(pathname!=="/") {
  const anchor=sectionAnchors[pathname.slice(1)];
  return anchor?Response.redirect(SITE+"/#"+anchor,308):new Response("Not Found",{status:404,headers:{"x-robots-tag":"noindex"}});
 }
 const [template,defaultsRaw]=await Promise.all([readFile(path.join(process.cwd(),"public/template.html"),"utf8"),readFile(path.join(process.cwd(),"public/defaults.json"),"utf8")]);
 const defaults=JSON.parse(defaultsRaw) as Array<{key:string;value:string;type?:string}>;
 const byKey=new Map(defaults.map(x=>[x.key,x]));
 let values:Record<string,string>={};
 let collections:Array<{module:string;title:string;description:string;subtitle:string;image_path:string;link_url:string}>=[];
 if(process.env.DATABASE_URL) {
  const sql=neon(process.env.DATABASE_URL);
  try {
   const rows=await sql`SELECT content_key, content_value FROM cms_content`;
   values=Object.fromEntries(rows.map((r:any)=>[r.content_key,r.content_value]));
   collections=await sql`SELECT module,title,description,subtitle,image_path,link_url FROM cms_items WHERE is_published = TRUE ORDER BY sort_order,id` as any;
  } catch(error) { console.error("Portfolio database read failed",error); }
 }
 let html=template.replace(/\{\{CMS:([a-zA-Z0-9_-]+)\}\}/g,(_m,key:string)=>{
  const entry=byKey.get(key); if(!entry) return "";
  const value=String(values[key]??entry.value??"");
  return esc(validValue(value,entry.type??"text",String(entry.value??"")));
 });

 // Publish answer-ready structured data using the same visible CMS content.
 const seoText=(key:string)=>String(values[key]??byKey.get(key)?.value??"").trim();
 const serviceDefinitions=[
  {slug:"wordpress-development",nameKeys:["services_text_0056","services_text_0057"],descriptionKey:"services_text_0058"},
  {slug:"web-design",nameKeys:["services_text_0061"],descriptionKey:"services_text_0062"},
  {slug:"lead-generation",nameKeys:["services_text_0065"],descriptionKey:"services_text_0066"},
  {slug:"data-entry-online-research",nameKeys:["services_text_0069","services_text_0070"],descriptionKey:"services_text_0071"},
  {slug:"ecommerce-management",nameKeys:["services_text_0074"],descriptionKey:"services_text_0075"},
  {slug:"fiverr-platform-support",nameKeys:["services_text_0078"],descriptionKey:"services_text_0079"}
 ];
 const serviceNodes=serviceDefinitions.map(item=>{
  const name=item.nameKeys.map(seoText).filter(Boolean).join(" ").replace(/\s+/g," ");
  const description=seoText(item.descriptionKey);
  return name&&description?{"@type":"Service","@id":SITE+"/#service-"+item.slug,name,description,provider:{"@id":SITE+"/#person"},areaServed:[{"@type":"Country","name":"Bangladesh"},{"@type":"Place","name":"Worldwide"}]}:null;
 }).filter(Boolean);
 const faqPairs=[
  ["faq_text_0189","faq_text_0190"],
  ["faq_text_0191","faq_text_0192"],
  ["faq_text_0193","faq_text_0194"],
  ["faq_text_0195","faq_text_0196"]
 ].map(([questionKey,answerKey])=>({question:seoText(questionKey),answer:seoText(answerKey)})).filter(item=>item.question&&item.answer);
 const answerReadyGraph={"@context":"https://schema.org","@graph":[
  {"@type":"ProfilePage","@id":SITE+"/#profile","url":SITE+"/","name":"Md. Salman Dewan | WordPress Developer in Dhaka, Bangladesh","mainEntity":{"@id":SITE+"/#person"},"isPartOf":{"@id":SITE+"/#website"},"inLanguage":"en"},
  ...serviceNodes,
  {"@type":"FAQPage","@id":SITE+"/#faq","url":SITE+"/#faq","mainEntity":faqPairs.map(item=>({"@type":"Question","name":item.question,"acceptedAnswer":{"@type":"Answer","text":item.answer}}))}
 ]};
 const safeStructuredData=JSON.stringify(answerReadyGraph).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026");
 html=html.replace("</head>",'<script type="application/ld+json">'+safeStructuredData+'</script>\n</head>');
 html=html.replaceAll('href="index.html"','href="/"').replaceAll('href="about.html"','href="/about"').replaceAll('href="services.html"','href="/services"').replaceAll('href="portfolio.html"','href="/portfolio"').replaceAll('href="experience.html"','href="/experience"').replaceAll('href="contact.html"','href="/contact"');
 const grouped=new Map<string,typeof collections>();
 for(const row of collections) grouped.set(row.module,[...(grouped.get(row.module)??[]),row]);
 for(const module of ["services","portfolio","testimonials","faq","skills","experience","education"]) {
  const rows=grouped.get(module); if(!rows?.length) continue;
  const cards=rows.map(r=>{
   const image=r.image_path&&/^(assets\/images\/|uploads\/)[a-zA-Z0-9_./-]+$/.test(r.image_path)&&!r.image_path.includes("..")?'<img loading="lazy" style="max-width:100%;height:160px;object-fit:cover;border-radius:12px;margin-bottom:12px" src="/'+esc(r.image_path)+'" alt="'+esc(r.title)+'">':"";
   const link=r.link_url?(()=>{try{const u=new URL(r.link_url);return ["http:","https:"].includes(u.protocol)?'<p><a style="color:#4179ff" target="_blank" rel="noopener noreferrer" href="'+esc(r.link_url)+'">View details ↗</a></p>':"";}catch{return "";}})():"";
   return '<article style="background:#fff;color:#152743;padding:24px;border:1px solid #dce7f4;border-radius:18px;min-width:0">'+image+'<small>'+esc(r.subtitle)+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.description).replace(/\n/g,"<br>")+'</p>'+link+"</article>";
  }).join("");
  const block='<div class="container" style="margin-top:36px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:20px">'+cards+"</div></div>";
  const pattern=new RegExp('(<section[^>]*id="'+module+'"[^>]*>[\\s\\S]*?)(</section>)','i');
  html=html.replace(pattern,(_m,a,b)=>a+block+b);
 }

 return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff","content-security-policy":"frame-ancestors 'self'","cache-control":"no-store"}});
}
