import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "node:path";
import fs from "node:fs";
import db from "./db.js";
import "./seed.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const SECRET = process.env.JWT_SECRET || "dev-only-change-this-secret-before-deploying";
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: "2mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15*60*1000, limit: 30 }));
const authLimit = rateLimit({ windowMs: 60*1000, limit: 5 });

function auth(req,res,next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i,"");
  try { req.admin = jwt.verify(token,SECRET); next(); }
  catch { res.status(401).json({error:"Please log in again."}); }
}
const clean = v => String(v ?? "").trim();
app.get("/api/health",(_req,res)=>res.json({ok:true,service:"Zaware API"}));
app.get("/api/public/pages/:slug",(req,res)=>{
  const page=db.prepare("SELECT slug,title,html,updated_at FROM pages WHERE slug=?").get(req.params.slug);
  if(!page) return res.status(404).json({error:"Page not found"});
  res.json(page);
});
app.get("/api/public/items/:type",(req,res)=>{
  if(!["clients","services","insights"].includes(req.params.type)) return res.status(400).json({error:"Invalid content type"});
  res.json(db.prepare("SELECT * FROM items WHERE type=? AND published=1 ORDER BY id DESC").all(req.params.type));
});
app.post("/api/public/enquiries",rateLimit({windowMs:15*60*1000,limit:5}), (req,res)=>{
  const {name,email,topic,message,website}=req.body||{};
  if(website) return res.json({ok:true});
  if(!clean(name)||!clean(email)||!clean(message)) return res.status(422).json({error:"Please complete name, email and message."});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(email))) return res.status(422).json({error:"Please enter a valid email address."});
  if(clean(name).length>100||clean(email).length>150||clean(message).length>5000) return res.status(422).json({error:"One or more fields are too long."});
  db.prepare("INSERT INTO enquiries(name,email,topic,message) VALUES(?,?,?,?)")
    .run(clean(name),clean(email),clean(topic)||"General",clean(message));
  res.status(201).json({ok:true,message:"Thank you. Your enquiry has been received."});
});
app.post("/api/auth/login",authLimit,(req,res)=>{
  const {username,password}=req.body||{};
  const admin=db.prepare("SELECT * FROM admins WHERE username=?").get(clean(username));
  if(!admin || !bcrypt.compareSync(String(password||""),admin.password_hash)) return res.status(401).json({error:"Incorrect username or password."});
  const token=jwt.sign({id:admin.id,username:admin.username},SECRET,{expiresIn:"8h"});
  res.json({token,username:admin.username});
});
app.get("/api/admin/summary",auth,(req,res)=>{
  res.json({
    enquiries:db.prepare("SELECT COUNT(*) n FROM enquiries").get().n,
    newEnquiries:db.prepare("SELECT COUNT(*) n FROM enquiries WHERE status='New'").get().n,
    clients:db.prepare("SELECT COUNT(*) n FROM items WHERE type='clients'").get().n,
    services:db.prepare("SELECT COUNT(*) n FROM items WHERE type='services'").get().n,
    insights:db.prepare("SELECT COUNT(*) n FROM items WHERE type='insights'").get().n,
    pages:db.prepare("SELECT COUNT(*) n FROM pages").get().n
  });
});
app.get("/api/admin/enquiries",auth,(_req,res)=>res.json(db.prepare("SELECT * FROM enquiries ORDER BY id DESC").all()));
app.patch("/api/admin/enquiries/:id",auth,(req,res)=>{
  const status=clean(req.body.status);
  if(!["New","In Progress","Replied","Closed"].includes(status)) return res.status(400).json({error:"Invalid status"});
  const result=db.prepare("UPDATE enquiries SET status=? WHERE id=?").run(status,Number(req.params.id));
  res.json({ok:result.changes>0});
});
app.delete("/api/admin/enquiries/:id",auth,(req,res)=>{
  db.prepare("DELETE FROM enquiries WHERE id=?").run(Number(req.params.id));res.json({ok:true});
});
app.get("/api/admin/pages",auth,(_req,res)=>res.json(db.prepare("SELECT slug,title,updated_at FROM pages ORDER BY slug").all()));
app.get("/api/admin/pages/:slug",auth,(req,res)=>{
  const p=db.prepare("SELECT * FROM pages WHERE slug=?").get(req.params.slug);
  if(!p)return res.status(404).json({error:"Page not found"});res.json(p);
});
app.put("/api/admin/pages/:slug",auth,(req,res)=>{
  const {title,html}=req.body||{};
  if(typeof html!=="string"||html.length>500000)return res.status(422).json({error:"Page HTML is missing or too large."});
  db.prepare("UPDATE pages SET title=?,html=?,updated_at=CURRENT_TIMESTAMP WHERE slug=?").run(clean(title)||req.params.slug,html,req.params.slug);
  res.json({ok:true});
});
app.get("/api/admin/items/:type",auth,(req,res)=>{
  if(!["clients","services","insights"].includes(req.params.type))return res.status(400).json({error:"Invalid content type"});
  res.json(db.prepare("SELECT * FROM items WHERE type=? ORDER BY id DESC").all(req.params.type));
});
app.post("/api/admin/items/:type",auth,(req,res)=>{
  if(!["clients","services","insights"].includes(req.params.type))return res.status(400).json({error:"Invalid content type"});
  const b=req.body||{}; if(!clean(b.title))return res.status(422).json({error:"Title is required."});
  const result=db.prepare(`INSERT INTO items(type,title,subtitle,description,url,category,image,published) VALUES(?,?,?,?,?,?,?,?)`)
    .run(req.params.type,clean(b.title),clean(b.subtitle),clean(b.description),clean(b.url),clean(b.category),clean(b.image),b.published===false?0:1);
  res.status(201).json({id:result.lastInsertRowid,ok:true});
});
app.put("/api/admin/items/:id",auth,(req,res)=>{
  const b=req.body||{};if(!clean(b.title))return res.status(422).json({error:"Title is required."});
  const result=db.prepare(`UPDATE items SET title=?,subtitle=?,description=?,url=?,category=?,image=?,published=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
   .run(clean(b.title),clean(b.subtitle),clean(b.description),clean(b.url),clean(b.category),clean(b.image),b.published===false?0:1,Number(req.params.id));
  res.json({ok:result.changes>0});
});
app.delete("/api/admin/items/:id",auth,(req,res)=>{
  db.prepare("DELETE FROM items WHERE id=?").run(Number(req.params.id));res.json({ok:true});
});
app.post("/api/admin/change-password",auth,(req,res)=>{
  const {currentPassword,newPassword}=req.body||{};
  const a=db.prepare("SELECT * FROM admins WHERE id=?").get(req.admin.id);
  if(!a||!bcrypt.compareSync(String(currentPassword||""),a.password_hash))return res.status(400).json({error:"Current password is incorrect."});
  if(String(newPassword||"").length<10)return res.status(422).json({error:"New password must be at least 10 characters."});
  db.prepare("UPDATE admins SET password_hash=? WHERE id=?").run(bcrypt.hashSync(newPassword,12),a.id);
  res.json({ok:true});
});
app.get("/api/admin/users",auth,(_req,res)=>{
  res.json(db.prepare("SELECT id,username,created_at FROM admins ORDER BY id").all());
});
app.post("/api/admin/users",auth,(req,res)=>{
  const username=clean(req.body?.username),password=String(req.body?.password||"");
  if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username))return res.status(422).json({error:"Username must be 3–40 characters (letters, numbers, dot, dash or underscore)."});
  if(password.length<10)return res.status(422).json({error:"Password must be at least 10 characters."});
  try{const result=db.prepare("INSERT INTO admins(username,password_hash) VALUES(?,?)").run(username,bcrypt.hashSync(password,12));res.status(201).json({id:result.lastInsertRowid,username});}
  catch{return res.status(409).json({error:"That username already exists."});}
});
app.delete("/api/admin/users/:id",auth,(req,res)=>{
  const id=Number(req.params.id);
  if(id===req.admin.id)return res.status(400).json({error:"You cannot delete the account you are currently using."});
  const total=db.prepare("SELECT COUNT(*) n FROM admins").get().n;
  if(total<=1)return res.status(400).json({error:"At least one admin account must remain."});
  db.prepare("DELETE FROM admins WHERE id=?").run(id);res.json({ok:true});
});
const dist=path.resolve("dist");
if(fs.existsSync(dist)){
  app.use(express.static(dist));
  app.get("*",(req,res)=>res.sendFile(path.join(dist,"index.html")));
}
app.listen(PORT,()=>console.log(`Zaware API running at http://localhost:${PORT}`));
