import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';

import fs from 'fs';
import path from 'path';
import { IncomingForm, Fields, Files, File } from 'formidable';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  let uploadedFiles: File[] = [];
  
  try {
    // GET - Récupérer les produits
    if (req.method === 'GET') {
      const { id } = req.query;
      
      let sql = `
        SELECT 
          p.*,
          c.name_category AS category_name,
          CONCAT(u.First_name, ' ', u.Last_name) AS user_name
        FROM products p
        JOIN categories c ON p.category_id = c.category_id
        JOIN users u ON p.user_id = u.user_id
      `;
      
      const params: (string | number)[] = [];
      
      if (id) {
        sql += ' WHERE p.product_id = ?';
        params.push(id as string);
      }
      
      sql += ' ORDER BY p.created_at DESC';
      
      const results = await query(sql, params);
      return res.status(200).json(results);
    }

    // POST - Créer un nouveau produit
    if (req.method === 'POST') {
      // Créer le dossier d'upload
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'products');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Solution définitive pour Formidable
      const form = new IncomingForm({
        uploadDir,
        keepExtensions: true,
        multiples: true,
        maxFileSize: 5 * 1024 * 1024, // 5MB
      });

      const { fields, files } = await new Promise<{ fields: Fields; files: Files }>(
        (resolve, reject) => {
          form.parse(req, (err, fields, files) => {
            if (err) {
              console.error('Formidable error:', err);
              reject(new Error('Failed to parse form data'));
              return;
            }
            resolve({ fields, files });
          });
        }
      );

      // Stocker les fichiers pour nettoyage en cas d'erreur
      if (files.main_image) {
        uploadedFiles = Array.isArray(files.main_image) 
          ? [...files.main_image] 
          : [files.main_image];
      }
      
      if (files.additional_images) {
        const additional = Array.isArray(files.additional_images) 
          ? files.additional_images 
          : [files.additional_images];
        uploadedFiles = [...uploadedFiles, ...additional];
      }

      // Validation des champs
      const requiredFields = ['product_name', 'price', 'category_id', 'description', 'stock'];
      for (const field of requiredFields) {
        const value = fields[field];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          throw new Error(`Le champ ${field} est requis`);
        }
      }

      // Vérifier l'image principale
      if (!files.main_image) {
        throw new Error('Image principale requise');
      }

      // Préparer les données
      const getFirstValue = (value: string | string[]): string => {
        return Array.isArray(value) ? value[0] : value;
      };

      const product = {
        product_name: getFirstValue(fields.product_name!),
        price: parseFloat(getFirstValue(fields.price!)),
        old_price: fields.old_price ? parseFloat(getFirstValue(fields.old_price)) : null,
        description: getFirstValue(fields.description!),
        category_id: getFirstValue(fields.category_id!),
        user_id: 2,
        isNew: getFirstValue(fields.isNew!) === 'true',
        stock: parseInt(getFirstValue(fields.stock!), 10),
      };

      // Traiter l'image principale
      const mainImage = Array.isArray(files.main_image) 
        ? files.main_image[0] 
        : files.main_image;
        
      const mainImageName = path.basename(mainImage.filepath);
      const mainImageUrl = `/uploads/products/${mainImageName}`;

      // Insérer le produit
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const productResult: any = await query(
        `INSERT INTO products (product_name, price, old_price, image, isNew, description, category_id, user_id, created_at, Stock) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
        [
          product.product_name,
          product.price,
          product.old_price,
          mainImageUrl,
          product.isNew,
          product.description,
          product.category_id,
          product.user_id,
          product.stock
        ]
      );

      const productId = productResult.insertId;

      // Traiter les images supplémentaires
      if (files.additional_images) {
        const additionalImages = Array.isArray(files.additional_images) 
          ? files.additional_images 
          : [files.additional_images];

        for (const image of additionalImages) {
          const imageName = path.basename(image.filepath);
          const imageUrl = `/uploads/products/${imageName}`;
          await query(
            `INSERT INTO product_images (product_id, image_url) VALUES (?, ?)`,
            [productId, imageUrl]
          );
        }
      }

      // Traiter les tailles
      if (fields.sizes) {
        const sizes = Array.isArray(fields.sizes) 
          ? fields.sizes 
          : [fields.sizes];
        
        for (const size of sizes) {
          await query(
            `INSERT INTO product_sizes (product_id, size) VALUES (?, ?)`,
            [productId, size]
          );
        }
      }

      return res.status(201).json({ message: 'Produit créé avec succès', productId });
    }

    // DELETE - Supprimer un produit
    if (req.method === 'DELETE') {
      const { product_id } = req.body;

      if (!product_id) {
        return res.status(400).json({ error: 'ID produit requis' });
      }

      await query('DELETE FROM products WHERE product_id = ?', [product_id]);
      return res.status(200).json({ message: 'Produit supprimé' });
    }

    return res.status(405).json({ error: 'Méthode non autorisée' });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error('API error:', error);
    
    // Nettoyer les fichiers uploadés en cas d'erreur
    uploadedFiles.forEach(file => {
      try {
        if (fs.existsSync(file.filepath)) {
          fs.unlinkSync(file.filepath);
          console.log(`Deleted file: ${file.filepath}`);
        }
      } catch (cleanError) {
        console.error('File cleanup error:', cleanError);
      }
    });

    const errorMessage = error.message || 'Erreur inconnue';
    return res.status(500).json({ 
      error: 'Internal server error',
      details: errorMessage
    });
  }
}