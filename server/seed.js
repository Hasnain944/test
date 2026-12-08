import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import db from "./db.js";

const pages = [
  ["home","Home","index.html"],["about","About","about.html"],
  ["services","Services","services.html"],["clients","Our Clients","clients.html"],
  ["insights","Insights","insights.html"],["partner","Partner With Us","partner.html"],
  ["contact","Contact","contact.html"]
];
const upsert = db.prepare(`INSERT OR IGNORE INTO pages(slug,title,html) VALUES(?,?,?)`);
for (const [slug,title,file] of pages) {
  const full = path.resolve("legacy",file);
  if (!fs.existsSync(full)) continue;
  const source = fs.readFileSync(full,"utf8");
  const match = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let html = match ? match[1] : source;
  html = html.replace(/<form([^>]*)action=["'][^"']*["']/gi,'<form$1');
  upsert.run(slug,title,html);
}
const adminCount = db.prepare("SELECT COUNT(*) n FROM admins").get().n;
if (!adminCount) {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  db.prepare("INSERT INTO admins(username,password_hash) VALUES(?,?)")
    .run(username,bcrypt.hashSync(password,12));
  console.log(`Created first admin: ${username}`);
  if (!process.env.ADMIN_PASSWORD) console.log("Temporary password: ChangeMe123! (change it after first login)");
}
const count = db.prepare("SELECT COUNT(*) n FROM items").get().n;
if (!count) {
  const add = db.prepare("INSERT INTO items(type,title,subtitle,description,url,category,published) VALUES(?,?,?,?,?,?,1)");
  const read = file => fs.existsSync(path.resolve("legacy",file)) ? fs.readFileSync(path.resolve("legacy",file),"utf8") : "";
  const extractCards = (html, cardClass, type) => {
    const cards = [...html.matchAll(new RegExp(`<article\\b[^>]*class=[\"'] [^\"']*\\b${cardClass}\\b[^\"']*[\"'][^>]*>([\\s\\S]*?)<\\/article>`.replace(`class=[\"'] `,`class=[\"']`),"gi"))];
    for (const card of cards) {
      const htmlCard = card[1];
      const title = (htmlCard.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1] || "").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();
      if (!title) continue;
      const subtitle = (htmlCard.match(/<small[^>]*>([\s\S]*?)<\/small>/i)?.[1] || "").replace(/<[^>]+>/g,"").trim();
      let description = (htmlCard.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || "").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();
      const features = [...htmlCard.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>m[1].replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim()).filter(Boolean);
      if(features.length) description += "\n" + features.join(" | ");
      const url = htmlCard.match(/<a[^>]+href=[\"']([^\"']+)[\"']/i)?.[1] || "";
      add.run(type,title,subtitle,description,url,subtitle.split("·")[0].trim());
    }
  };
  extractCards(read("clients.html"),"ven","clients");
  extractCards(read("insights.html"),"in","insights");
  // Services cards are represented by the original homepage ecosystem cards.
  const home = read("index.html");
  for (const card of home.matchAll(/<a[^>]*class=[\"'][^\"']*\beco\b[^\"']*[\"'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const h = card[1], title=(h.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1]||"").replace(/<[^>]+>/g,"").trim();
    const description=(h.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]||"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();
    if(title) add.run("services",title,"",description,"",title);
  }
}
console.log("Database ready. Original HTML pages imported from legacy source.");
