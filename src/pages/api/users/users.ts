'use server';
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';
import bcrypt from 'bcrypt';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Gestion de la méthode GET
  if (req.method === 'GET') {
    try {
      const results = await query(`
        SELECT 
          user_id,
          First_name,
          Last_name,
          Email,
          role,
          Phone,
          created_at,
          updated_at
        FROM users
        ORDER BY created_at DESC
      `);

      // Conversion en tableau
      const data = Array.isArray(results) ? results : [results];
      
      return res.status(200).json(data);

    } catch (error: unknown) {
      return res.status(500).json({ 
        error: 'Database error',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // Gestion de la méthode POST existante
  if (req.method === 'POST') {
    const { firstName, lastName, email, phone, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const sql = `
        INSERT INTO users 
          (First_name, Last_name, Email, Phone, Password) 
        VALUES (?, ?, ?, ?, ?)
      `;

      interface QueryResult {
        insertId: number;
      }

      const result = await query(sql, [
        firstName,
        lastName,
        email,
        phone || null,
        hashedPassword
      ]) as QueryResult;

      return res.status(201).json({ 
        message: 'User created successfully', 
        userId: result.insertId 
      });

    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ 
        error: 'Database error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
   else if(req.method === 'DELETE'){
        const {user_id} = req.body;
         if (!user_id) {
        return res.status(400).json({ error: 'ID user requis' });
      }
        await query('DELETE FROM users where user_id =?',[user_id]);

        return res.status(200).json({ message: 'user supprimé' });

    }

  return res.status(405).json({ error: 'Method not allowed' });
}