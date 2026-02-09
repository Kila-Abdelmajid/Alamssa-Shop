/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextApiRequest, NextApiResponse } from 'next';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // إعداد الـ headers أولاً
  res.setHeader('Content-Type', 'application/json');

  try {
    // التحقق من طريقة الطلب
    if (req.method !== 'POST') {
      return res.status(405).json({ 
        success: false, 
        error: 'Method not allowed' 
      });
    }

    // التحقق من وجود البيانات
    if (!req.body) {
      return res.status(400).json({
        success: false,
        error: 'Missing request body'
      });
    }

    const { firstName, lastName, email, phone, password } = req.body;

    // التحقق من الحقول الإجبارية
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'All required fields must be filled' 
      });
    }

    const connection = await pool.getConnection();
    
    // التحقق من البريد الإلكتروني
    const [existing] = await connection.query(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      connection.release();
      return res.status(409).json({
        success: false,
        error: 'Email already exists'
      });
    }

    // تشفير كلمة المرور
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // إدراج المستخدم الجديد
    const [result] = await connection.query(
      `INSERT INTO users 
      (First_name, Last_name, Email, Phone, Password)
      VALUES (?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone || null, hashedPassword]
    );

    connection.release();

    return res.status(201).json({
      success: true,
      userId: (result as any).insertId
    });

  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}