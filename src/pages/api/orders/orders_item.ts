/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // POST: Ajouter ou modifier un produit dans une commande
    if (req.method === 'POST') {
      const { order_id, product_id, quantity } = req.body;

      if (!order_id || !product_id || quantity === undefined) {
        return res.status(400).json({ error: 'Paramètres manquants' });
      }

      // Récupérer le prix actuel du produit
      const productResult = await query(
        `SELECT price FROM products WHERE product_id = ?`,
        [product_id]
      ) as any[];

      if (productResult.length === 0) {
        return res.status(404).json({ error: 'Produit non trouvé' });
      }
      const unit_price = productResult[0].price;

      // Vérifier si l'article existe déjà
      const existingItem = await query(
        `SELECT * FROM order_items 
         WHERE order_id = ? AND product_id = ?`,
        [order_id, product_id]
      ) as any[];

      if (existingItem.length > 0) {
        // Calculer la nouvelle quantité
        const newQuantity = existingItem[0].quantity + quantity;
        
        // Vérifier si la quantité devient nulle ou négative
        if (newQuantity <= 0) {
          // Supprimer l'article si quantité <= 0
          await query(
            `DELETE FROM order_items 
             WHERE order_item_id = ?`,
            [existingItem[0].order_item_id]
          );
        } else {
          // Mettre à jour la quantité
          await query(
            `UPDATE order_items SET quantity = ? 
             WHERE order_item_id = ?`,
            [newQuantity, existingItem[0].order_item_id]
          );
        }
      } else {
        // Vérifier si la quantité est positive
        if (quantity <= 0) {
          return res.status(400).json({ error: 'Quantité invalide' });
        }
        
        // Ajouter un nouvel article
        await query(
          `INSERT INTO order_items 
           (order_id, product_id, quantity, unit_price) 
           VALUES (?, ?, ?, ?)`,
          [order_id, product_id, quantity, unit_price]
        );
      }

      // Mettre à jour le total de la commande
      const totalResult = await query(
        `SELECT SUM(quantity * unit_price) as total 
         FROM order_items 
         WHERE order_id = ?`,
        [order_id]
      ) as any[];

      const total = totalResult[0].total || 0;
      await query(
        `UPDATE orders SET total = ? 
         WHERE order_id = ?`,
        [total, order_id]
      );

      res.status(201).json({ success: true });
    }
    // DELETE: Supprimer un article du panier
    else if (req.method === 'DELETE') {
      const { order_item_id } = req.body;

      if (!order_item_id) {
        return res.status(400).json({ error: 'ID article manquant' });
      }

      // Récupérer l'ID de la commande avant suppression
      const item = await query(
        `SELECT order_id FROM order_items 
         WHERE order_item_id = ?`,
        [order_item_id]
      ) as any[];

      if (item.length === 0) {
        return res.status(404).json({ error: 'Article non trouvé' });
      }

      const order_id = item[0].order_id;

      // Supprimer l'article
      await query(
        `DELETE FROM order_items 
         WHERE order_item_id = ?`,
        [order_item_id]
      );

      // Mettre à jour le total de la commande
      const totalResult = await query(
        `SELECT SUM(quantity * unit_price) as total 
         FROM order_items 
         WHERE order_id = ?`,
        [order_id]
      ) as any[];

      const total = totalResult[0].total || 0;
      await query(
        `UPDATE orders SET total = ? 
         WHERE order_id = ?`,
        [total, order_id]
      );

      res.status(200).json({ success: true });
    } else {
      res.setHeader('Allow', ['POST', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (err) {
    console.error('Erreur API order_items:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}