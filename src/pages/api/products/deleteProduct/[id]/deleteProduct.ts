// pages/api/products/[id].ts (nouveau nom de fichier)
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'ID produit requis' });
    }

    await query('DELETE FROM products WHERE product_id = ?', [id]);
    return res.status(200).json({ message: 'Produit supprimé' });
    
  } catch (error: unknown) {
    console.error('Erreur API:', error);
    return res.status(500).json({ 
      error: 'Erreur base de données',
      details: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
}