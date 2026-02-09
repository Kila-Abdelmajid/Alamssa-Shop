// pages/api/cart/remove.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  const { order_item_id } = req.query;

  try {
    // Supprimer l'article
    await query(
      `DELETE FROM order_items WHERE order_item_id = ?`,
      [order_item_id]
    );

    // Mettre à jour le total de la commande
    const order = await query(
      `SELECT order_id FROM order_items WHERE order_item_id = ?`,
      [order_item_id]
    ) as { order_id: number }[];

    if (order.length > 0) {
      const orderId = order[0].order_id;
      await query(
        `UPDATE orders SET total = (
          SELECT SUM(quantity * unit_price) 
          FROM order_items 
          WHERE order_id = ?
        ) WHERE order_id = ?`,
        [orderId, orderId]
      );
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Erreur DB:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}