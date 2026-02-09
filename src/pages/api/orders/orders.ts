/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // GET: Récupérer les commandes (pour admin ou utilisateur)
    if (req.method === 'GET') {
      const { user_id, admin } = req.query;

      let sqlQuery = `
        SELECT 
          o.order_id, 
          o.user_id, 
          o.order_date, 
          o.total, 
          o.status,
          u.First_name AS username,
          u.email,
          oi.order_item_id, 
          oi.product_id, 
          oi.quantity, 
          oi.unit_price,
          p.product_name, 
          p.image
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.product_id
        LEFT JOIN users u ON o.user_id = u.user_id
      `;

      const params: any[] = [];
      
      if (admin === 'true') {
        // Admin: toutes les commandes
        sqlQuery += ` ORDER BY o.order_date DESC`;
      } else if (user_id) {
        // Utilisateur: seulement ses commandes
        sqlQuery += ` WHERE o.user_id = ? ORDER BY o.order_date DESC`;
        params.push(user_id);
      } else {
        return res.status(400).json({ error: 'Paramètres manquants' });
      }

      const orders = await query(sqlQuery, params) as any[];

      // Structurer les données
      const ordersMap = new Map();
      orders.forEach(row => {
        const orderId = row.order_id;
        if (!ordersMap.has(orderId)) {
          ordersMap.set(orderId, {
            order_id: row.order_id,
            user_id: row.user_id,
            username: row.username,
            email: row.email,
            order_date: row.order_date,
            total: row.total,
            status: row.status,
            items: []
          });
        }

        if (row.order_item_id) {
          ordersMap.get(orderId).items.push({
            order_item_id: row.order_item_id,
            product_id: row.product_id,
            quantity: row.quantity,
            unit_price: row.unit_price,
            product_name: row.product_name,
            image: row.image
          });
        }
      });

      res.status(200).json(Array.from(ordersMap.values()));
    }
    // POST: Créer une nouvelle commande (panier)
    else if (req.method === 'POST') {
      const { user_id } = req.body;

      if (!user_id) {
        return res.status(400).json({ error: 'ID utilisateur manquant' });
      }

      // Vérifier s'il y a déjà un panier actif
      const existingCart = await query(
        `SELECT order_id FROM orders 
         WHERE user_id = ? AND status = 'pending'`,
        [user_id]
      ) as any[];

      if (existingCart.length > 0) {
        return res.status(200).json({ 
          order_id: existingCart[0].order_id,
          message: 'Panier existant récupéré'
        });
      }

      // Créer une nouvelle commande (panier)
      const result = await query(
        `INSERT INTO orders (user_id, total, status) 
         VALUES (?, 0.00, 'pending')`,
        [user_id]
      ) as { insertId: number };

      res.status(201).json({ 
        order_id: result.insertId,
        message: 'Nouveau panier créé'
      });
    }
    // PUT: Mettre à jour une commande (statut)
    else if (req.method === 'PUT') {
      const { order_id, status } = req.body;

      if (!order_id) {
        return res.status(400).json({ error: 'ID commande manquant' });
      }

      // Mise à jour du statut
      await query(
        `UPDATE orders 
         SET status = ?
         WHERE order_id = ?`,
        [status, order_id]
      );

      res.status(200).json({ success: true });
    }  
    // DELETE: Supprimer une commande
    else if (req.method === 'DELETE') {
      const { order_id } = req.body;

      if (!order_id) {
        return res.status(400).json({ error: 'ID commande manquant' });
      }

      // Supprimer d'abord les articles liés
      await query(
        `DELETE FROM order_items WHERE order_id = ?`,
        [order_id]
      );

      // Puis supprimer la commande
      await query(
        `DELETE FROM orders WHERE order_id = ?`,
        [order_id]
      );

      res.status(200).json({ success: true });
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (err) {
    console.error('Erreur API orders:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}