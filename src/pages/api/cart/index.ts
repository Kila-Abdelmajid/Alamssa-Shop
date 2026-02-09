// pages/api/cart/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { user_id } = req.query;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    // Trouver la commande "panier" de l'utilisateur
const cartOrder = await query<Array<{ order_id: number }>>(
  `SELECT order_id FROM orders 
   WHERE user_id = ? AND status = 'panier'`,
  [user_id]
);

    if (cartOrder.length === 0) {
      return res.status(200).json({ items: [], orderId: null });
    }

    const orderId = cartOrder[0].order_id;

    // Récupérer les articles du panier
    const items = await query(
      `SELECT oi.order_item_id, oi.product_id, oi.quantity, oi.unit_price as price,
              p.product_name, p.image
       FROM order_items oi
       JOIN products p ON oi.product_id = p.product_id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    res.status(200).json({ items, orderId });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
}