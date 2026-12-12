import 'dotenv/config'; import { readFileSync } from 'node:fs'; import { pool } from './lib/db';
async function main(){await pool.query(readFileSync('sql/seed.sql','utf8'));console.log('Seed data applied');await pool.end();}main().catch(e=>{console.error(e);process.exit(1)});
