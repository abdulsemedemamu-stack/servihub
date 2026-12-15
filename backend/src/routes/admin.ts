import { Router } from "express";
import { z } from "zod";
import { pool } from "../lib/db";
import { authenticate, allow } from "../middleware/auth";

const r=Router();
r.use(authenticate,allow("admin"));

r.get("/summary",async(_req,res,next)=>{
 try{
  const q=await pool.query(`SELECT
   (SELECT COUNT(*) FROM users WHERE role='customer')::int AS customers,
   (SELECT COUNT(*) FROM users WHERE role='provider')::int AS provider_accounts,
   (SELECT COUNT(*) FROM provider_profiles)::int AS providers,
   (SELECT COUNT(*) FROM provider_profiles WHERE approval_status='pending')::int AS pending_providers,
   (SELECT COUNT(*) FROM bookings)::int AS bookings,
   (SELECT COUNT(*) FROM bookings WHERE status='completed')::int AS completed_bookings,
   (SELECT COUNT(*) FROM users WHERE active=true)::int AS active_users`);
  return res.json(q.rows[0]);
 }catch(e){return next(e);}
});

r.get("/providers/pending",async(_req,res,next)=>{
 try{
  const q=await pool.query(`SELECT p.*,u.email,u.full_name FROM provider_profiles p
   JOIN users u ON u.id=p.user_id WHERE p.approval_status='pending' ORDER BY p.created_at`);
  return res.json({providers:q.rows});
 }catch(e){return next(e);}
});

r.patch("/providers/:id/review",async(req,res,next)=>{
 try{
  const id=z.string().uuid().parse(req.params.id);
  const v=z.object({status:z.enum(["approved","rejected"])}).parse(req.body);
  const q=await pool.query(`UPDATE provider_profiles SET approval_status=$1,reviewed_at=NOW(),
   reviewed_by=$2,updated_at=NOW() WHERE id=$3 AND approval_status='pending' RETURNING *`,
   [v.status,req.user!.id,id]);
  if(!q.rowCount)return res.status(404).json({error:"Pending provider application not found"});
  const provider=q.rows[0];
  await pool.query("INSERT INTO notifications(user_id,title,body) VALUES($1,$2,$3)",
   [provider.user_id,v.status==="approved"?"Provider application approved":"Provider application rejected",
    v.status==="approved"?"Your ServiHub provider profile is approved. You can now publish services.":"Your provider application was rejected. Please contact support for details."]);
  return res.json({provider});
 }catch(e){return next(e);}
});

r.get("/bookings",async(_req,res,next)=>{
 try{
  const q=await pool.query(`SELECT b.*,u.full_name AS customer_name,p.business_name
   FROM bookings b JOIN users u ON u.id=b.customer_id
   JOIN provider_profiles p ON p.id=b.provider_id ORDER BY b.created_at DESC LIMIT 500`);
  return res.json({bookings:q.rows});
 }catch(e){return next(e);}
});

r.get("/users",async(req,res,next)=>{
 try{
  const role=typeof req.query.role==="string"?req.query.role:null;
  if(role && !["customer","provider","admin"].includes(role))return res.status(400).json({error:"Invalid role filter"});
  const q=await pool.query(`SELECT id,email,role,full_name,phone,active,created_at
   FROM users WHERE ($1::text IS NULL OR role=$1) ORDER BY created_at DESC LIMIT 500`,[role]);
  return res.json({users:q.rows});
 }catch(e){return next(e);}
});

r.patch("/users/:id/active",async(req,res,next)=>{
 try{
  const id=z.string().uuid().parse(req.params.id);
  const v=z.object({active:z.boolean()}).parse(req.body);
  if(id===req.user!.id && !v.active)return res.status(400).json({error:"You cannot deactivate your own admin account"});
  const q=await pool.query("UPDATE users SET active=$1,updated_at=NOW() WHERE id=$2 AND role<>'admin' RETURNING id,email,role,full_name,active",[v.active,id]);
  if(!q.rowCount)return res.status(404).json({error:"User not found or cannot be changed"});
  return res.json({user:q.rows[0]});
 }catch(e){return next(e);}
});

r.get("/categories",async(_req,res,next)=>{
 try{const q=await pool.query("SELECT * FROM service_categories ORDER BY name");return res.json({categories:q.rows});}
 catch(e){return next(e);}
});

r.post("/categories",async(req,res,next)=>{
 try{
  const v=z.object({name:z.string().trim().min(2).max(100),description:z.string().trim().max(1000).optional(),startingPriceEtb:z.number().min(0).max(10000000)}).parse(req.body);
  const q=await pool.query("INSERT INTO service_categories(name,description,starting_price_etb) VALUES($1,$2,$3) RETURNING *",[v.name,v.description||null,v.startingPriceEtb]);
  return res.status(201).json({category:q.rows[0]});
 }catch(e){return next(e);}
});

r.patch("/categories/:id/active",async(req,res,next)=>{
 try{
  const id=z.string().uuid().parse(req.params.id);
  const v=z.object({active:z.boolean()}).parse(req.body);
  const q=await pool.query("UPDATE service_categories SET active=$1 WHERE id=$2 RETURNING *",[v.active,id]);
  if(!q.rowCount)return res.status(404).json({error:"Category not found"});
  return res.json({category:q.rows[0]});
 }catch(e){return next(e);}
});

export default r;
