// pages/api/auth/login.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';
import bcrypt from 'bcrypt';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Vérifier si l'utilisateur existe
    const userResult = await query(
    `SELECT 
      user_id, 
      first_name AS firstName, 
      last_name AS lastName, 
      email, 
      password, 
      phone, 
      role 
     FROM users 
     WHERE email = ?`,
    [email]
  ) as Array<{
    user_id: number;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string | null;
    role: string;
  }>;

    if (!userResult || userResult.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userResult[0];
    
    // Vérifier le mot de passe
    const passwordMatch = await bcrypt.compare(password, user.password);
    
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Renvoyer les informations utilisateur sans le mot de passe
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userData } = user;
  return res.status(200).json(userData);

  } catch (error: unknown) {
    console.error('Login error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}