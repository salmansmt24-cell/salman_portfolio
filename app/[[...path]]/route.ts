import { readFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SITE = "https://www.jssalman.online";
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
function makePage(p: typeof pages[number]) {
 const canonical=SITE+"/"+p.slug;
 const schema={"@context":"https://schema.org","@graph":[{"@type":"Person","@id":SITE+"/#person","name":"Md. Salman Dewan","url":SITE+"/","image":IMAGE,"jobTitle":"WordPress Developer and Web Designer","address":{"@type":"PostalAddress","addressLocality":"Dhaka","addressCountry":"BD"}},{"@type":"Service","@id":canonical+"#service","name":p.h1,"serviceType":p.h1,"description":p.description,"url":canonical,"provider":{"@id":SITE+"/#person"},"areaServed":[{"@type":"Country","name":"Bangladesh"},{"@type":"Place","name":"Worldwide"}]},{"@type":"WebPage","@id":canonical+"#webpage","url":canonical,"name":p.title,"description":p.description,"inLanguage":"en"},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":p.h1,"item":canonical}]}]};
 const items=p.items.map(x=>"<li>"+esc(x)+"</li>").join("");
 const faqs=p.faqs.map(x=>"<details><summary>"+esc(x[0])+"</summary><p>"+esc(x[1])+"</p></details>").join("");
 const related=pages.filter(x=>x.slug!==p.slug).map(x=>'<a class="related" href="/'+x.slug+'">'+esc(x.h1)+" →</a>").join("");
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.title)+'</title><meta name="description" content="'+esc(p.description)+'"><meta name="author" content="Md. Salman Dewan"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+canonical+'"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta property="og:type" content="website"><meta property="og:site_name" content="JS Salman Portfolio"><meta property="og:title" content="'+esc(p.title)+'"><meta property="og:description" content="'+esc(p.description)+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+IMAGE+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(p.title)+'"><meta name="twitter:description" content="'+esc(p.description)+'"><meta name="twitter:image" content="'+IMAGE+'"><link href="/assets/css/style.css" rel="stylesheet"><script type="application/ld+json">'+JSON.stringify(schema)+'</script><style>.seo{max-width:1000px;margin:0 auto;padding:100px 24px 60px;color:#152743}.seo h1{font-size:clamp(2.2rem,6vw,4rem);line-height:1.12}.seo .lead{font-size:1.15rem;line-height:1.8;color:#526782;max-width:850px}.seo .panel,.seo details,.related{display:block;background:#fff;border:1px solid #dce7f4;border-radius:15px;padding:20px;margin:12px 0;color:#152743}.seo li{margin:12px 0;line-height:1.6}.seo summary{font-weight:700;cursor:pointer}.seo details p{line-height:1.7;color:#526782}.seo a.cta{display:inline-block;padding:14px 22px;background:#315fe9;color:#fff;border-radius:10px;text-decoration:none;font-weight:700}.related{display:inline-block;margin:6px 8px 6px 0;text-decoration:none}.seo footer{padding-top:35px}@media(max-width:600px){.seo{padding:85px 18px 45px}}</style></head><body><main class="seo"><a href="/">← Md. Salman Dewan</a><p style="margin-top:35px">WEB SERVICES · DHAKA, BANGLADESH</p><h1>'+esc(p.h1)+'</h1><p class="lead">'+esc(p.intro)+'</p><p>I am Md. Salman Dewan, a web professional based in Dhaka, Bangladesh. I work with businesses and individuals on practical website projects and digital support.</p><a class="cta" href="/#contact">Discuss your project</a><h2>What this service can include</h2><section class="panel"><ul>'+items+'</ul></section><h2>Frequently asked questions</h2>'+faqs+'<h2>Explore other services</h2><nav aria-label="Other services">'+related+'</nav><footer><a href="/">Main portfolio</a> · <a href="/#contact">Contact</a></footer></main></body></html>';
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
  const urls=["/"];
  const xml='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>"<url><loc>"+SITE+u+"</loc><changefreq>monthly</changefreq><priority>"+(u==="/"?"1":"0.8")+"</priority></url>").join("")+"</urlset>";
  return new Response(xml,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"public, max-age=3600, s-maxage=3600"}});
 }
 if(pathname==="/robots.txt") return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: "+SITE+"/sitemap.xml\n",{headers:{"content-type":"text/plain; charset=utf-8"}});
 const sectionAnchors:Record<string,string>={about:"about",services:"services",portfolio:"portfolio",experience:"experience",skills:"skills",education:"education",contact:"contact","wordpress-development":"services","woocommerce-development":"services","shopify-store-management":"services","wix-website-design":"services","b2b-lead-generation":"services","website-management":"services"};
 if(pathname!=="/") {
  const anchor=sectionAnchors[pathname.slice(1)];
  return anchor?Response.redirect(SITE+"/#"+anchor,308):new Response("Not Found",{status:404});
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
