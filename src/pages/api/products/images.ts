import { NextApiRequest, NextApiResponse } from 'next'
import { query } from '@/lib/db'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { product_id } = req.query

  if (!product_id) {
    return res.status(400).json({ error: 'product_id is required' })
  }

  try {
    const results = await query(
      'SELECT image_url FROM product_images WHERE product_id = ?',
      [product_id]
    )
    
    return res.status(200).json(results)
  } catch (error) {
    console.error('Error fetching images:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}