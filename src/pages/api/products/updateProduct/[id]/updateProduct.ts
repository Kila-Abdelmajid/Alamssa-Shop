// pages/api/products/updateProduct.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { product_id, ...updateFields } = req.body;

    if (!product_id) {
      return res.status(400).json({ error: 'ID produit requis' });
    }

    const validFields = [
      'product_name', 'price', 'old_price', 'image', 
      'isNew', 'Favorite', 'Description', 'size', 
      'Stock', 'category_id', 'user_id'
    ];

    const setClauses = [];
    const params = [];

    for (const [key, value] of Object.entries(updateFields)) {
      if (validFields.includes(key)) {
        switch(key) {
          case 'price':
          case 'old_price':
            setClauses.push(`${key} = ?`);
            params.push(parseFloat(value as string));
            break;
          case 'Stock':
          case 'category_id':
          case 'user_id':
            setClauses.push(`${key} = ?`);
            params.push(parseInt(value as string));
            break;
          case 'isNew':
          case 'Favorite':
            setClauses.push(`${key} = ?`);
            params.push(value ? 1 : 0);
            break;
          case 'size':
            if (!['S', 'M', 'L', 'XL', 'XXL'].includes(value as string)) {
              return res.status(400).json({ error: 'Taille invalide' });
            }
            setClauses.push(`${key} = ?`);
            params.push(value);
            break;
          default:
            setClauses.push(`${key} = ?`);
            params.push(value);
        }
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'Aucun champ valide à mettre à jour' });
    }

    params.push(product_id);

    const sql = `
      UPDATE products 
      SET ${setClauses.join(', ')} 
      WHERE product_id = ?
    `;

    await query(sql, params);
    return res.status(200).json({ message: 'Produit mis à jour' });
  } catch (error: unknown) {
    console.error('Erreur API:', error);
    return res.status(500).json({ 
      error: 'Erreur base de données',
      details: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
}