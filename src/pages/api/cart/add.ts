// pages/api/cart/add.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  const { product_id, user_id, quantity, price } = req.body;

  try {
    // Trouver une commande en cours (panier) pour l'utilisateur
    const existingCart = await query<{ order_id: number }[]>(
      `SELECT order_id FROM orders 
       WHERE user_id = ? AND status = 'panier'`,
      [user_id]
    );

    let orderId;
    if (existingCart.length === 0) {
      // Créer une nouvelle commande "panier"
      const newOrder = await query(
        `INSERT INTO orders (user_id, status, total) 
         VALUES (?, 'panier', 0)`,
        [user_id]
      );
      orderId = (newOrder as { insertId: number }).insertId;
    } else {
      orderId = existingCart[0].order_id;
    }

    // Vérifier si le produit est déjà dans le panier
    const existingItem = await query<{ order_item_id: number; quantity: number; unit_price: number }[]>(
      `SELECT * FROM order_items 
       WHERE order_id = ? AND product_id = ?`,
      [orderId, product_id]
    );

    if (existingItem.length > 0) {
      // Mettre à jour la quantité
      await query(
        `UPDATE order_items SET quantity = quantity + ? 
         WHERE order_item_id = ?`,
        [quantity, existingItem[0].order_item_id]
      );
    } else {
      // Ajouter un nouvel élément
      await query(
        `INSERT INTO order_items 
         (order_id, product_id, quantity, unit_price) 
         VALUES (?, ?, ?, ?)`,
        [orderId, product_id, quantity, price]
      );
    }

    // Mettre à jour le total de la commande
    await query(
      `UPDATE orders SET total = (
        SELECT SUM(quantity * unit_price) 
        FROM order_items 
        WHERE order_id = ?
      ) WHERE order_id = ?`,
      [orderId, orderId]
    );

    res.status(200).json({ success: true, orderId });
  } catch (error) {
    console.error('Erreur DB:', error);
    res.status(500).json({ error: 'Erreur serveur  page add' });
  }
}