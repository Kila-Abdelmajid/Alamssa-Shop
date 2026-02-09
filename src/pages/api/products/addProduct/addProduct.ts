// pages/api/products/addProduct.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const {
      product_name,
      price,
      old_price,
      image,
      isNew,
      Favorite,
      Description,
      size,
      Stock,
      category_id,
      user_id
    } = req.body;

    if (!product_name || !price || !Stock || !category_id || !user_id) {
      return res.status(400).json({ error: 'Champs requis manquants' });
    }

    const sql = `
      INSERT INTO products (
        product_name, price, old_price, image, 
        isNew, Favorite, Description, size, 
        Stock, category_id, user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      product_name,
      parseFloat(price),
      old_price ? parseFloat(old_price) : null,
      image || null,
      isNew ? 1 : 0,
      Favorite ? 1 : 0,
      Description || null,
      size || null,
      parseInt(Stock),
      parseInt(category_id),
      parseInt(user_id)
    ];

    const result = await query(sql, params) as { insertId: number };
    return res.status(201).json({ 
      message: 'Produit créé', 
      product_id: result.insertId 
    });
  } catch (error: unknown) {
    console.error('Erreur API:', error);
    return res.status(500).json({ 
      error: 'Erreur base de données',
      details: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
}