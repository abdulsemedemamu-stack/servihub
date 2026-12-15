
import { Router } from 'express';
import { pool } from '../lib/db';

const r = Router();

// Get active service categories
r.get('/categories', async (_req, res, next) => {
  try {
    const q = await pool.query(`
      SELECT
        id,
        name,
        description,
        starting_price_etb
      FROM service_categories
      WHERE active = true
      ORDER BY name
    `);

    res.json({ categories: q.rows });
  } catch (e) {
    next(e);
  }
});

// Get approved providers, including their category information
r.get('/providers', async (req, res, next) => {
  try {
    const q = await pool.query(`
      SELECT
        p.id,
        p.business_name,
        p.category_id,
        c.name AS category_name,
        p.location,
        p.description,
        p.average_rating,
        p.review_count,
        u.full_name,
        (SELECT MIN(ps.price_etb) FROM provider_services ps WHERE ps.provider_id=p.id AND ps.active=true) AS min_service_price_etb,
        (SELECT COUNT(*)::int FROM provider_services ps WHERE ps.provider_id=p.id AND ps.active=true) AS active_service_count
      FROM provider_profiles p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN service_categories c ON c.id = p.category_id
      WHERE
        p.approval_status = 'approved'
        AND EXISTS (SELECT 1 FROM provider_services ps WHERE ps.provider_id=p.id AND ps.active=true)
        AND ($1::text IS NULL OR p.location ILIKE '%' || $1 || '%')
      ORDER BY p.average_rating DESC
    `, [
      typeof req.query.location === 'string'
        ? req.query.location
        : null
    ]);

    res.json({ providers: q.rows });
  } catch (e) {
    next(e);
  }
});

// Get one approved provider
r.get('/providers/:id', async (req, res, next) => {
  try {
    const q = await pool.query(`
      SELECT
        p.id,
        p.business_name,
        p.category_id,
        c.name AS category_name,
        p.location,
        p.description,
        p.average_rating,
        p.review_count,
        u.full_name,
        (SELECT MIN(ps.price_etb) FROM provider_services ps WHERE ps.provider_id=p.id AND ps.active=true) AS min_service_price_etb,
        (SELECT COUNT(*)::int FROM provider_services ps WHERE ps.provider_id=p.id AND ps.active=true) AS active_service_count
      FROM provider_profiles p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN service_categories c ON c.id = p.category_id
      WHERE
        p.id = $1
        AND p.approval_status = 'approved'
    `, [req.params.id]);

    if (!q.rowCount) {
      return res.status(404).json({
        error: 'Provider not found'
      });
    }

    res.json({ provider: q.rows[0] });
  } catch (e) {
    next(e);
  }
});

export default r;
