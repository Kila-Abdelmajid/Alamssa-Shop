
// src/app/api/products/favorite.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === 'GET') {
      // ... (inchangé)
 const { user_id } = req.query;
      
      if (!user_id) {
        return res.status(400).json({ error: 'ID utilisateur manquant' });
      }

      // Récupérer les produits favoris
      const favorites = await query(
        `SELECT products.*, true as favorite 
         FROM products 
         JOIN favorites ON products.product_id = favorites.product_id 
         WHERE favorites.user_id = ?`,
        [user_id]
      );

      res.status(200).json(favorites);
    } else if (req.method === 'POST') {
      const { user_id, product_id } = req.body;

      if (!user_id) {
        return res.status(401).json({ error: 'Utilisateur non identifié' });
      }

      // Vérifier si le favori existe déjà
      const existingFavorite = await query(
        'SELECT * FROM favorites WHERE user_id = ? AND product_id = ?',
        [user_id, product_id]
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ) as any[];

      if (existingFavorite.length > 0) {
        return res.status(409).json({ 
          error: 'Ce produit est déjà dans vos favoris',
          exists: true
        });
      }

      // Ajouter le favori seulement s'il n'existe pas déjà
      const result = await query(
        'INSERT INTO favorites (favorite, product_id, user_id) VALUES (?, ?, ?)',
        [true, product_id, user_id]
      ) as { insertId: number };

      res.status(201).json({ 
        id: result.insertId, 
        favorite: true, 
        product_id, 
        user_id 
      });

    } else if (req.method === 'DELETE') {
const { user_id, product_id } = req.body;

      if (!user_id) {
        return res.status(401).json({ error: 'Utilisateur non identifié' });
      }

      // Supprimer le favori
      const deleteResult = await query(
        'DELETE FROM favorites WHERE product_id = ? AND user_id = ?',
        [product_id, user_id]
      ) as { affectedRows: number };

      if (deleteResult.affectedRows === 0) {
        return res.status(404).json({ error: 'Favori non trouvé' });
      }

      res.status(200).json({ 
        success: true,
        message: 'Produit supprimé des favoris' 
      });
    } else {
  res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);    }
  } catch (err) {
    console.error('Erreur lors de la gestion des favoris:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}