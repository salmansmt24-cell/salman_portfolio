import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function db() {
  if (!process.env.DATABASE_URL) throw new Error("Database is not configured");
  return neon(process.env.DATABASE_URL);
}
function ipOf(req: NextRequest) {
  return (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim().slice(0, 100);
}
function hashIp(ip: string) {
  return createHash("sha256").update((process.env.ADMIN_SESSION_SECRET || "site-chat-rate-limit") + ":" + ip).digest("hex");
}
async function rateLimit(sql: any, hash: string, kind: string, limit: number, minutes: number) {
  await sql`CREATE TABLE IF NOT EXISTS cms_public_rate_limits(key_hash CHAR(64) NOT NULL,kind VARCHAR(20) NOT NULL,window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),request_count INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(key_hash,kind))`;
  const interval = minutes + " minutes";
  const rows = await sql`INSERT INTO cms_public_rate_limits(key_hash,kind,window_start,request_count) VALUES(${hash},${kind},NOW(),1)
    ON CONFLICT(key_hash,kind) DO UPDATE SET
      window_start=CASE WHEN cms_public_rate_limits.window_start<NOW()-${interval}::interval THEN NOW() ELSE cms_public_rate_limits.window_start END,
      request_count=CASE WHEN cms_public_rate_limits.window_start<NOW()-${interval}::interval THEN 1 ELSE cms_public_rate_limits.request_count+1 END
    RETURNING request_count`;
  return Number(rows[0]?.request_count || 0) <= limit;
}

type Knowledge = { title: string; keywords: string[]; answerEn: string; answerBn: string };
const KNOWLEDGE: Knowledge[] = [
 {title:"WordPress",keywords:["wordpress","wp","ওয়ার্ডপ্রেস","ওয়েবসাইট তৈরি"],answerEn:"WordPress services include website development, redesign, Elementor customization, WooCommerce setup, bug fixing, speed optimization, security updates and ongoing website management. Share your website URL and requirements through the Contact Form for a project-specific quote.",answerBn:"WordPress সেবার মধ্যে website development, redesign, Elementor customization, WooCommerce setup, bug fixing, speed optimization, security update ও website management রয়েছে। আপনার ওয়েবসাইটের URL এবং প্রয়োজন Contact Form-এ পাঠালে কাজ অনুযায়ী quotation দেওয়া যাবে।"},
 {title:"WooCommerce",keywords:["woocommerce","woo commerce","online shop","ecommerce","ইকমার্স","অনলাইন দোকান"],answerEn:"WooCommerce work can include store setup, product and category structure, payment/shipping configuration, checkout fixes, theme customization and maintenance. Final scope and price depend on the features and existing store.",answerBn:"WooCommerce store setup, product/category সাজানো, payment/shipping configuration, checkout fix, theme customization ও maintenance করা যায়। খরচ ও সময় ফিচার এবং বর্তমান store-এর অবস্থার ওপর নির্ভর করে।"},
 {title:"Shopify",keywords:["shopify","শপিফাই"],answerEn:"Shopify support includes store setup, theme customization, product/store management, app configuration and troubleshooting. Send the store URL and a list of required changes through the Contact Form.",answerBn:"Shopify store setup, theme customization, product/store management, app configuration ও troubleshooting-এর জন্য যোগাযোগ করতে পারেন। Store URL ও কী কী পরিবর্তন দরকার তা Contact Form-এ দিন।"},
 {title:"Wix, Squarespace, Kajabi and GHL",keywords:["wix","squarespace","kajabi","gohighlevel","go high level"," ghl"," ghl ","ghl","ওয়িক্স"],answerEn:"Website setup and management enquiries for Wix, Squarespace, Kajabi and GoHighLevel (GHL) can be discussed. Please mention the platform, website URL and exact task so the scope can be reviewed.",answerBn:"Wix, Squarespace, Kajabi ও GoHighLevel (GHL) website setup/management নিয়ে আলোচনা করা যায়। Platform, website URL এবং নির্দিষ্ট কাজটি Contact Form-এ উল্লেখ করুন।"},
 {title:"B2B Lead Generation",keywords:["lead generation","b2b leads","prospect list","লিড জেনারেশন","লিড খোঁজা"],answerEn:"B2B lead generation and web research services can help build targeted prospect lists. Please specify industry, target countries, decision-maker roles, required fields and whether verified business emails are needed.",answerBn:"B2B lead generation ও web research-এর মাধ্যমে target prospect list তৈরি করা যায়। Industry, target country, decision-maker role, প্রয়োজনীয় data fields এবং verified business email লাগবে কি না জানালে কাজের scope বোঝা যাবে।"},
 {title:"Data Entry and Web Research",keywords:["data entry","web research","data collection","ডাটা এন্ট্রি","তথ্য সংগ্রহ"],answerEn:"Data entry, web research, spreadsheet cleanup, data collection and website data management are available project enquiries. Share the sample, volume, source and output format to receive an accurate estimate.",answerBn:"Data entry, web research, spreadsheet cleanup, data collection ও website data management-এর কাজ নেওয়া যায়। Sample, data volume, source এবং output format দিলে সঠিক estimate দেওয়া সম্ভব।"},
 {title:"Website Management",keywords:["website management","website manager","maintenance","site update","ওয়েবসাইট ম্যানেজ"],answerEn:"Website management may include content updates, product uploads, plugin/theme updates, backups, routine checks and small fixes. Monthly support availability and scope should be confirmed for each project.",answerBn:"Website management-এ content update, product upload, plugin/theme update, backup, routine check ও ছোটখাটো fix থাকতে পারে। Monthly support-এর scope ও availability project অনুযায়ী নিশ্চিত করতে হবে।"},
 {title:"Pricing and Quote",keywords:["price","pricing","cost","budget","quote","quotation","how much","rate","দাম","কত টাকা","খরচ","বাজেট","কোটেশন"],answerEn:"There is no single fixed price for every project. Pricing depends on the platform, page count, features, integrations, content readiness and deadline. Send the scope, budget and preferred delivery date through the Contact Form for a tailored quote.",answerBn:"সব project-এর জন্য এক দাম নয়। Platform, page সংখ্যা, feature, integration, content প্রস্তুত কি না এবং deadline অনুযায়ী মূল্য নির্ধারণ হয়। Scope, budget ও delivery date Contact Form-এ পাঠালে নির্দিষ্ট quotation দেওয়া যাবে।"},
 {title:"Delivery and Process",keywords:["delivery","timeline","how long","deadline","process","কত দিন","সময় লাগবে","কাজের ধাপ"],answerEn:"A typical process is: review requirements, confirm scope and quote, agree on milestones, build on the agreed platform, review changes, then hand over. Delivery time is confirmed after the scope is clear.",answerBn:"সাধারণ workflow: requirement review → scope ও quotation confirm → milestone ঠিক করা → website তৈরি → review/revision → handover। Scope পরিষ্কার হওয়ার পর delivery time নিশ্চিত করা হয়।"},
 {title:"Revisions and Support",keywords:["revision","revisions","support","after delivery","warranty","সাপোর্ট","রিভিশন"],answerEn:"Revision and post-delivery support depend on the agreed project scope and offer. Please confirm the included revision count, support period and any ongoing maintenance before starting.",answerBn:"Revision ও delivery-পরবর্তী support project-এর agreed scope অনুযায়ী হয়। কাজ শুরুর আগে revision সংখ্যা, support period এবং ongoing maintenance অন্তর্ভুক্ত কি না নিশ্চিত করুন।"},
 {title:"Experience",keywords:["experience","years","background","skills","অভিজ্ঞতা","কত বছর"],answerEn:"The portfolio presents Salman as a web and digital services professional with 7+ years of experience across website work and online business support. Please check the Experience and Portfolio sections for project details.",answerBn:"Portfolio অনুযায়ী Salman-এর website ও digital services-এ ৭+ বছরের অভিজ্ঞতা রয়েছে। নির্দিষ্ট কাজের উদাহরণ দেখতে Experience ও Portfolio section দেখুন।"},
 {title:"Location and Remote Work",keywords:["location","address","where are you","country","remote","বাংলাদেশ","কোথায় থাকেন","ঠিকানা"],answerEn:"Salman is based in Bangladesh and can discuss remote projects with clients internationally. Project communication and schedule can be agreed before starting.",answerBn:"Salman বাংলাদেশে অবস্থান করেন এবং আন্তর্জাতিক client-এর সঙ্গে remote project করতে পারেন। কাজ শুরুর আগে communication ও schedule ঠিক করা যায়।"},
 {title:"Contact and Hiring",keywords:["contact","email","hire","work with you","message","যোগাযোগ","কাজ দিতে চাই","নিয়োগ"],answerEn:"To enquire or hire, use the Contact Form on this portfolio. Include your name, email, platform, project requirements, budget and desired deadline. The message is saved for follow-up; this form does not promise instant email delivery.",answerBn:"কাজের জন্য portfolio-এর Contact Form ব্যবহার করুন। নাম, email, platform, project requirement, budget ও deadline দিন। Message follow-up-এর জন্য website database-এ save হয়; instant email পাঠানো হবে এমন নিশ্চয়তা নেই।"},
 {title:"Portfolio and Projects",keywords:["portfolio","projects","work samples","case study","কাজের নমুনা","প্রজেক্ট"],answerEn:"You can browse the Portfolio section for work samples and project types. If you have a reference website, share its URL and explain which parts you want to achieve.",answerBn:"কাজের নমুনা ও project type দেখতে Portfolio section দেখুন। আপনার reference website থাকলে URL পাঠিয়ে কোন অংশটি পছন্দ তা উল্লেখ করুন।"},
 {title:"Languages",keywords:["language","bangla","bengali","english","বাংলা","ভাষা"],answerEn:"You can send your project enquiry in Bangla or English. The portfolio assistant recognizes common questions in both languages, but it is a limited website FAQ helper rather than a fully general AI model.",answerBn:"বাংলা বা English—দুই ভাষাতেই project enquiry পাঠাতে পারেন। Website assistant দুই ভাষার সাধারণ FAQ বুঝতে পারে, তবে এটি সীমিত FAQ helper; unrestricted AI নয়।"},
 {title:"Greeting",keywords:["hello","hi","hey","good morning","assalamu alaikum","হ্যালো","আসসালামু আলাইকুম"],answerEn:"Hello! I'm the free portfolio assistant. I can help with Salman’s website services, project process, portfolio and contact details.",answerBn:"হ্যালো! আমি portfolio-এর free assistant। Salman-এর website services, project process, portfolio ও যোগাযোগ বিষয়ে সাহায্য করতে পারি।"},
 {title:"Admin Login",keywords:["admin login","admin panel","login option","লগইন","এডমিন"],answerEn:"The administrator sign-in page is available at /admin/login. This is a private dashboard; only the site administrator should sign in.",answerBn:"Administrator login page /admin/login ঠিকানায়। এটি private dashboard—শুধু site administrator sign in করবেন।"}
];

const STOP = new Set(["the","a","an","and","or","for","to","of","is","are","can","you","i","my","your","please","what","how","do","does","with","in","on","about","me","tell","আমার","আপনি","কি","কী","কেমন","হবে","করতে","এর","একটি","দিয়ে","জন্য"]);
function words(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(w=>w.length>1&&!STOP.has(w));
}
function scoreText(question: string, doc: string, keywords: string[] = []) {
  const q=question.toLowerCase(), d=doc.toLowerCase();
  let score=0;
  for(const key of keywords) if(key.trim() && q.includes(key.toLowerCase().trim())) score+=4+Math.min(3,key.trim().split(/\s+/).length);
  const qWords=new Set(words(question)), dWords=new Set(words(doc));
  let overlap=0; for(const w of qWords) if(dWords.has(w)) overlap++;
  score+=overlap*1.5;
  if(qWords.size) score+=overlap/qWords.size*3;
  return score;
}
function isBanglaQuestion(question: string, context = "") {
 const q=(question+" "+context).toLowerCase();
 return /[\u0980-\u09ff]/.test(question) || /\b(amake|amar|amra|ami|apni|tumi|tomar|tomake|kivabe|kibhabe|ki vabe|ki ki|korte paro|korben|korbo|korbe|chai|lagbe|dorkar|koto|dam|kaj|kajer|seba|jogajog|bangla|bhalo|ache|ase|hobe|hoy|den|bolun|janan|parben|koren|korcho|kortesi|hocche|hoche)\b/.test(q);
}
function helpIntent(question: string) {
 const q=question.toLowerCase();
 return /how can (you|i) help|what can you do|how do you help|help me|amake.*help|ami.*help|tumi.*help|tomar.*help|kivabe.*help|ki vabe.*help|ki ki.*help|কি.*সাহায্য|কীভাবে.*সাহায্য|কিভাবে.*সাহায্য|কী কী.*করতে পারো|কি কি.*করতে পারো/.test(q);
}
function servicesIntent(question: string) {
 const q=question.toLowerCase();
 return /what services|list.*services|your services|services.*offer|what do you do|ki ki kaj|ki ki service|ki ki services|ki dhoroner kaj|কী কী সেবা|কি কি সেবা|কোন কোন সেবা|কী কী কাজ|কি কি কাজ|কী ধরনের কাজ/.test(q);
}
function b2bIntent(question: string) {
 const q=question.toLowerCase();
 return /b2b|lead generation|lead gen|prospect|লিড/.test(q);
}
function b2bAnswer(question: string, bangla: boolean) {
 const q=question.toLowerCase();
 const asksBenefit=/benefit|advantage|value|help my business|grow|increase sales|কী লাভ|লাভ কী|উপকার|সুবিধা|কেন দরকার|কেন করব/.test(q);
 const asksProcess=/process|workflow|steps|how.*work|how.*start|কীভাবে কাজ|কাজের ধাপ|প্রক্রিয়া|কিভাবে শুরু|কীভাবে শুরু/.test(q);
 if(asksBenefit) return bangla
  ? "B2B lead generation-এর মাধ্যমে আপনার business-এর সম্ভাব্য customer খুঁজে sales team-কে targeted prospect list দেওয়া যায়। এতে:\\n\\n১. আপনার ideal customer profile অনুযায়ী company ও decision-maker খুঁজে পাওয়া যায়।\\n২. এলোমেলো outreach-এর বদলে নির্দিষ্ট industry ও country-তে focus করা যায়।\\n৩. সময় বাঁচে—এক জায়গায় company name, website, contact person, role ও publicly available business contact সাজানো থাকে।\\n৪. Sales outreach, partnership ও market research শুরু করা সহজ হয়।\\n\\nতবে lead list বিক্রি নিশ্চিত করে না; ফল নির্ভর করে offer, data quality, outreach ও follow-up-এর ওপর। আপনার industry এবং target country বললে কী ধরনের lead list উপযোগী হবে বুঝিয়ে দিতে পারি।"
  : "B2B lead generation helps your business identify companies and decision-makers who are more likely to need your product or service. Benefits include:\\n\\n1. A focused prospect list based on your ideal customer profile.\\n2. Better targeting by industry, location and decision-maker role instead of random outreach.\\n3. Less manual research, with company names, websites, contacts, titles and relevant business details organized in one sheet.\\n4. A stronger starting point for sales outreach, partnerships and market research.\\n\\nA lead list does not guarantee sales; results depend on your offer, data quality, outreach and follow-up. Tell me your industry and target countries and I can suggest a suitable lead-list structure.";
 if(asksProcess) return bangla
  ? "B2B lead generation-এর কাজ সাধারণত এভাবে করা হয়:\\n\\n১. **Target ঠিক করা:** আপনার product/service, ideal company size, industry ও target country বোঝা।\\n২. **Decision-maker নির্ধারণ:** Owner, Founder, CEO, Marketing Manager বা আপনার প্রয়োজনীয় role নির্বাচন।\\n৩. **Prospect research:** নির্ভরযোগ্য public business sources থেকে উপযুক্ত company খোঁজা।\\n৪. **Data collection:** Company name, website, contact person, job title, location ও আপনার চাওয়া fields সংগ্রহ।\\n৫. **Quality check:** Duplicate বাদ, website/role যাচাই এবং missing data চিহ্নিত।\\n৬. **Delivery:** Google Sheets/Excel/CSV-তে agreed format অনুযায়ী list দেওয়া।\\n\\nশুরু করতে industry, target country, decision-maker role, কতটি lead এবং কোন কোন data field চান—এগুলো জানালেই scope নির্ধারণ করা যাবে। Verified email প্রয়োজন হলে সেটিও আগে উল্লেখ করবেন।"
  : "A typical B2B lead-generation project follows these steps:\\n\\n1. **Define the target:** Understand your product, ideal company size, industry and target countries.\\n2. **Choose decision-makers:** Identify roles such as Owner, Founder, CEO or Marketing Manager.\\n3. **Research prospects:** Find relevant companies using reliable public business sources.\\n4. **Collect fields:** Organize company name, website, contact person, job title, location and the fields you request.\\n5. **Quality-check:** Remove duplicates, review company/role relevance and flag missing information.\\n6. **Deliver:** Share the agreed list in Google Sheets, Excel or CSV.\\n\\nTo scope your project, share the industry, target countries, decision-maker roles, lead quantity and required fields. Mention separately if verified business emails are required.";
 return bangla
  ? "B2B lead generation-এ আপনার জন্য targeted company ও decision-maker list তৈরি করা হয়। আপনি চাইলে আমি process, business benefits, data fields, quality checking বা project শুরু করার requirements ব্যাখ্যা করতে পারি। কোন দিকটি জানতে চান?"
  : "B2B lead generation builds a targeted list of relevant companies and decision-makers. I can explain the workflow, business benefits, data fields, quality checks or project requirements. Which part would you like to explore?";
}
function websiteBenefitsIntent(question: string) {
 const q=question.toLowerCase();
 return /benefit|advantage|why.*website|website.*help|business.*website|website.*business|online presence|customer|sales|grow|উপকার|সুবিধা|লাভ|ওয়েবসাইট.*কেন|ওয়েবসাইট.*কেন|ওয়েবসাইট.*সুবিধা|ওয়েবসাইট.*সুবিধা|ওয়েবসাইট.*লাভ|ওয়েবসাইট.*লাভ|ওয়েবসাইট.*বানালে|ওয়েবসাইট.*বানালে|website banale|web site banale|website korle|web site korle/.test(q);
}
function identityIntent(question: string) {
 const q=question.toLowerCase().trim();
 return /^(who is|who's|tell me about|about salman|md\.?\s*salman|salman ke|salm(an)?\s*ke|who.*salman|পরিচয়|সালমান কে|সালমান সম্পর্কে|মোঃ? সালমান কে)/.test(q) || /who is md\.?\s*salman|md\.?\s*salman ke|সালমান কে/.test(q);
}
function websiteBenefitsAnswer(bangla: boolean) {
 return bangla
 ? "একটি professional website আপনার business-কে ২৪/৭ online presence দেয়। এর মাধ্যমে আপনি:\n\n১. **বিশ্বাসযোগ্যতা বাড়াতে পারেন:** আপনার service, কাজের নমুনা, review ও contact information এক জায়গায় দেখাতে পারবেন।\n২. **নতুন customer পেতে পারেন:** Google search ও social media থেকে মানুষ আপনার website-এ এসে service জানতে ও enquiry করতে পারবে।\n৩. **নিজের মতো করে business উপস্থাপন করতে পারেন:** Brand, portfolio, pricing approach, FAQ ও case study সাজাতে পারবেন।\n৪. **সময় বাঁচাতে পারেন:** Contact form, appointment request, product catalogue ও common প্রশ্নের উত্তর স্বয়ংক্রিয়ভাবে দেখানো যায়।\n৫. **Online sale করতে পারেন:** WooCommerce/Shopify-এর মতো platform দিয়ে product, cart, checkout ও order management করা যায়।\n৬. **ফলাফল মাপতে পারেন:** Analytics দিয়ে visitor, popular page ও enquiry track করা যায়।\n\nতবে website বানালেই customer বা sales নিশ্চিত হয় না—ভালো content, SEO, marketing, user experience ও নিয়মিত maintenance দরকার। Salman আপনার লক্ষ্য অনুযায়ী WordPress/WooCommerce বা উপযুক্ত platform সাজেস্ট করতে পারেন। আপনার business কী ধরনের?"
 : "A professional website gives your business an always-available online presence. It can help you:\n\n1. **Build credibility:** Present your services, work samples, reviews and contact details in one place.\n2. **Attract potential customers:** People from Google and social media can learn about your offer and send enquiries.\n3. **Control your brand presentation:** Organize your portfolio, service pages, FAQs and case studies around your business.\n4. **Save time:** Use contact forms, appointment requests, product catalogues and helpful FAQs to handle routine enquiries.\n5. **Sell online:** Platforms such as WooCommerce or Shopify support product listings, carts, checkout and order management.\n6. **Measure performance:** Analytics can show visits, popular pages and enquiry activity.\n\nA website alone does not guarantee customers or sales; useful content, SEO, marketing, good user experience and ongoing maintenance matter too. Salman can discuss WordPress/WooCommerce or another suitable platform based on your goal. What kind of business do you run?";
}
function fallback(question: string, bangla = isBanglaQuestion(question)) {
 return bangla
  ? "আমি Salman-এর portfolio ও website services বিষয়ে সাহায্য করতে পারি। WordPress, Shopify, website management, lead generation, pricing, project process বা যোগাযোগ সম্পর্কে প্রশ্ন করুন। অন্য বিষয়ে নিশ্চিত উত্তর না দিয়ে Contact Form ব্যবহার করতে বলব।"
  : "I can help with Salman’s portfolio and website services, including WordPress, Shopify, website management, lead generation, pricing process and contact details. For unrelated questions or anything I cannot verify, I’ll direct you to the Contact Form rather than guess.";
}
async function answerQuestion(sql: any, question: string, context: string, preferredLanguage = "auto") {
 const query=(question+" "+context).slice(-1800);
 const bangla=preferredLanguage==="bn" || (preferredLanguage==="auto" && isBanglaQuestion(question));
 if(websiteBenefitsIntent(question)) return websiteBenefitsAnswer(bangla);
 if(identityIntent(question)) return bangla
  ? "Md. Salman Dewan একজন Bangladesh-based web ও digital services professional। তাঁর portfolio-তে WordPress ও WooCommerce development, website design/maintenance, Shopify ও Wix management, B2B lead generation এবং web research/data entry service তুলে ধরা হয়েছে। তাঁর নির্দিষ্ট কাজের নমুনা Portfolio section-এ দেখতে পারেন; project enquiry-এর জন্য Contact Form ব্যবহার করুন।"
  : "Md. Salman Dewan is a Bangladesh-based web and digital services professional. His portfolio highlights WordPress and WooCommerce development, website design and maintenance, Shopify and Wix management, B2B lead generation, and web research/data entry. You can review work samples in the Portfolio section or use the Contact Form for a project enquiry.";
 if(helpIntent(question)) {
  return bangla
   ? "আমি আপনাকে এই বিষয়গুলোতে সাহায্য করতে পারি:\n\n১. WordPress website তৈরি, redesign ও Elementor customization\n২. WooCommerce ও Shopify store setup/management\n৩. Wix website design ও maintenance\n৪. Website speed, SEO basics ও troubleshooting\n৫. B2B lead generation, web research ও data entry\n৬. Project scope, কাজের ধাপ, সম্ভাব্য timeline ও quotation process\n৭. Portfolio, কাজের নমুনা ও যোগাযোগের তথ্য\n\nশুরু করতে পারেন এভাবে: “আমার একটি WordPress website দরকার”, “Shopify store update করতে হবে”, অথবা “B2B lead list তৈরি করতে চাই”। আপনার requirement বলুন, আমি পরবর্তী ধাপ বুঝিয়ে দেব।"
   : "I can help you with:\n\n1. WordPress website builds, redesigns and Elementor customization\n2. WooCommerce and Shopify store setup or management\n3. Wix website design and maintenance\n4. Website speed, SEO basics and troubleshooting\n5. B2B lead generation, web research and data entry\n6. Project scope, workflow, estimated timelines and the quote process\n7. Portfolio examples and contact details\n\nTry asking: “I need a WordPress website”, “I need help updating my Shopify store”, or “I need a targeted B2B lead list”. Tell me your goal and I’ll guide you to the next step.";
 }
 if(servicesIntent(question)) {
  return bangla
   ? "Salman-এর প্রধান service:\n• WordPress ও WooCommerce website development\n• Website design, redesign ও maintenance\n• Shopify ও Wix store/website management\n• B2B lead generation ও prospect research\n• Data entry, web research ও spreadsheet cleanup\n\nকোন service দরকার এবং আপনার project-এর লক্ষ্য কী—বলুন।"
   : "Salman’s main services include:\n• WordPress and WooCommerce development\n• Website design, redesign and maintenance\n• Shopify and Wix store or website management\n• B2B lead generation and prospect research\n• Data entry, web research and spreadsheet cleanup\n\nTell me which service you need and what you want to achieve.";
 }
 if(b2bIntent(question)) return b2bAnswer(question,bangla);
 const ranked=KNOWLEDGE.map(item=>({item,score:scoreText(question,item.title+" "+item.keywords.join(" "),item.keywords)})).sort((a,b)=>b.score-a.score);
 const best=ranked[0];
 if(best && best.score>=7) return bangla?best.item.answerBn:best.item.answerEn;
 try {
  const [contentRows,itemRows]=await Promise.all([
   sql`SELECT content_key,content_value FROM cms_content LIMIT 600`,
   sql`SELECT module,title,description,subtitle FROM cms_items WHERE is_published=TRUE ORDER BY sort_order,id LIMIT 180`
  ]);
  const docs:Array<{title:string;body:string;module?:string}>=[];
  for(const row of contentRows) if(row.content_value) docs.push({title:String(row.content_key||"Portfolio content"),body:String(row.content_value)});
  for(const row of itemRows) docs.push({title:String(row.title||row.module||"Portfolio item"),body:[row.subtitle,row.description].filter(Boolean).join(". "),module:String(row.module||"")});
  if(servicesIntent(question) || /service|সেবা|কী কী কাজ|what do you do/i.test(question)) {
   const services=docs.filter(d=>d.module==="services"&&d.title&&d.body).slice(0,12);
   if(services.length) return (bangla?"Portfolio-এ উল্লেখিত service গুলো:\n":"Services listed in the portfolio:\n")+services.map(d=>"• "+d.title+": "+d.body.slice(0,280)).join("\n");
  }
  const matches=docs.map(d=>({d,score:scoreText(query,d.title+" "+d.body)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  if(matches.length&&matches[0].score>=5) {
   const top=matches[0].d;
   return (bangla?"Portfolio content অনুযায়ী":"According to the portfolio content")+": "+top.title+" — "+top.body.replace(/\s+/g," ").slice(0,650);
  }
 } catch(error) { console.error("Chat knowledge retrieval failed",error); }
 try {
  const apiKey=process.env.AI_GATEWAY_API_KEY;
  if(apiKey) {
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),20000);
   try {
    const response=await fetch("https://ai-gateway.vercel.sh/v1/chat/completions",{
     method:"POST",
     headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
     signal:controller.signal,
     body:JSON.stringify({
      model:"google/gemini-3-flash",
      temperature:0.35,
      max_tokens:650,
      messages:[
       {role:"system",content:"You are Salman’s helpful portfolio and website-services assistant for https://jssalman.online, representing Md. Salman Dewan in Bangladesh. Understand natural follow-up questions in Bangla, Banglish (Bangla written with Latin letters), and English. Answer relevant questions conversationally, not only exact FAQ keywords. You may explain general, well-established benefits and workflows of websites, WordPress, WooCommerce, Shopify, Wix, website design, maintenance, SEO basics, lead generation, web research and data entry, while clearly distinguishing general guidance from Salman’s confirmed services. If a visitor shares an external URL such as a reference website, acknowledge it and explain how it can be used as a design/functionality reference; do not claim Salman built, owns, manages or has verified that site unless the portfolio knowledge explicitly confirms it. Do not invent prices, clients, credentials, availability, guarantees, contact details, or project outcomes. If asked for an unverified personal or project-specific fact, say you cannot confirm it and direct the visitor to the Contact Form. Never claim to have submitted a form or contacted Salman. Explain benefits realistically; never guarantee traffic, rankings, customers or sales. Be concise, useful, and ask one relevant follow-up question when helpful. Reply in "+(bangla?"Bangla (natural Bangla with common technical English terms)":"English")+". Use the previous conversation only to understand follow-up questions. Portfolio knowledge: "+KNOWLEDGE.map(k=>k.title+": "+k.answerEn).join("\\n")},
       ...(context ? [{role:"user",content:"Earlier conversation context: "+context.slice(0,1200)}] : []),
       {role:"user",content:question}
      ]
     })
    });
    if(response.ok) {
     const payload=await response.json();
     const generated=payload?.choices?.[0]?.message?.content;
     const answer=typeof generated==="string"?generated.trim():"";
     if(answer) return answer.slice(0,5000);
    } else {
     console.error("AI Gateway returned",response.status);
    }
   } finally { clearTimeout(timeout); }
  }
 } catch(error) { console.error("AI generation unavailable; using FAQ fallback",error); }
 return fallback(question,bangla);
}

export async function POST(req: NextRequest) {
  let body:any; try { body=await req.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const messages=Array.isArray(body.messages)?body.messages.slice(-10).filter((m:any)=>m&&["user","assistant"].includes(m.role)&&typeof m.content==="string").map((m:any)=>({role:m.role,content:m.content.slice(0,1200)})):[];
  const last=[...messages].reverse().find((m:any)=>m?.role==="user");
  const question=typeof last?.content==="string"?last.content.trim().slice(0,1200):"";
  if(!question) return NextResponse.json({error:"Please enter a question."},{status:400});
  const context=messages.filter((m:any)=>m?.role==="user"&&typeof m.content==="string").slice(-5,-1).map((m:any)=>m.content.slice(0,350)).join(" ");
  try {
    const sql=db();
    if(!(await rateLimit(sql,hashIp(ipOf(req)),"chat",10,10))) return NextResponse.json({error:"You've sent many questions. Please wait a few minutes and try again."},{status:429});
    if(!(await rateLimit(sql,hashIp("global"),"chat-global",100,1440))) return NextResponse.json({error:"The website chat has reached its daily usage limit. Please use the contact form."},{status:429});
    const preferredLanguage=["bn","en","auto"].includes(body.language)?body.language:"auto";
    const answer=await answerQuestion(sql,question,context,preferredLanguage);
    return NextResponse.json({ok:true,answer,mode:"free-portfolio-knowledge"});
  } catch(error) {
    console.error("Free chat request failed",error);
    return NextResponse.json({error:"The assistant is temporarily unavailable. Please use the Contact Form."},{status:503});
  }
}
