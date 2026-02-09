// pages/api/gallery/gallery.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    try {
      const { photos, product_id } = req.body;

      // Validation des données
      if (!photos || !product_id) {
        return res.status(400).json({
          error: 'Missing required fields: photos and product_id',
          details: {
            received: {
              photos: !!photos,
              product_id: !!product_id
            }
          }
        });
      }

      // Vérification des types
      if (typeof photos !== 'string' || isNaN(Number(product_id))) {
        return res.status(400).json({
          error: 'Invalid data types',
          details: {
            photos_type: typeof photos,
            product_id_type: typeof product_id
          }
        });
      }

      const result = await query(
        `INSERT INTO gallery (photos, product_id) VALUES (?, ?)`,
        [photos, product_id]
      ) as { insertId: number };

      res.status(201).json({
        success: true,
        gallery_id: result.insertId
      });
      
    } catch (error) {
      console.error('Database error:', error);
      res.status(500).json({
        error: 'Database operation failed',
        details: (error as { message: string; sqlState?: string }).message,
        sqlState: (error as { message: string; sqlState?: string }).sqlState
      });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).json({
      error: `Method ${req.method} Not Allowed`,
      allowedMethods: ['POST']
    });
  }
}