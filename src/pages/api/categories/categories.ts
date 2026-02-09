import { NextApiRequest, NextApiResponse } from 'next';
import { query } from '@/lib/db';
import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = { api: { bodyParser: false } };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseForm = (req: NextApiRequest) => new Promise<{ fields: any, files: any }>((resolve, reject) => {
  const form = new IncomingForm();
  form.parse(req, (err, fields, files) => {
    if (err) reject(err);
    resolve({ fields, files });
  });
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseJsonBody = (req: NextApiRequest) => new Promise<any>((resolve) => {
    let data = '';
    req.on('data', chunk => data += chunk);
    req.on('end', () => resolve(JSON.parse(data)));
});


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const results = await query('SELECT * FROM categories');
      res.status(200).json(results);
    } catch (error) {
      console.error('Database error:', error);
      res.status(500).json({ error: 'Database error' });
    }
  }

else if (req.method === 'DELETE') {
        try {
            const body = await parseJsonBody(req);
            const { category_id } = body;
            
            if (!category_id) {
                return res.status(400).json({ error: 'ID category requis' });
            }
            
            await query('DELETE FROM categories WHERE category_id = ?', [category_id]);
            return res.status(200).json({ message: 'Category supprimée' });
            
        } catch (error) {
            console.error('Erreur DELETE:', error);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
    }

    else if (req.method === 'POST') {
    try {
      const { fields, files } = await parseForm(req);
      
      // Validation des données
      if (!fields.name_category?.[0] || !files.image_category?.[0]) {
        return res.status(400).json({ error: 'Tous les champs sont requis' });
      }

      // Gestion de l'upload d'image
      const file = files.image_category[0];
      const uploadDir = path.join(process.cwd(), 'public/uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
      
      const uniqueName = Date.now() + '_' + file.originalFilename;
      const filePath = path.join(uploadDir, uniqueName);
      fs.writeFileSync(filePath, fs.readFileSync(file.filepath));

      // Insertion dans la base de données
      await query(
        'INSERT INTO categories (name_category, image_category) VALUES (?, ?)',
        [fields.name_category[0], `/uploads/${uniqueName}`]
      );

      res.status(201).json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
   else if (req.method === 'PUT') {
    try {
        const { fields, files } = await parseForm(req);
        const { category_id } = fields;

        if (!category_id?.[0]) {
            return res.status(400).json({ error: 'ID category requis' });
        }

        // Récupérer l'ancienne image
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const [oldCategory]: any = await query(
            'SELECT image_category FROM categories WHERE category_id = ?',
            [category_id[0]]
        );

        let imagePath = oldCategory.image_category;

        // Si nouvelle image est uploadée
        if (files.image_category?.[0]) {
            const file = files.image_category[0];
            const uploadDir = path.join(process.cwd(), 'public/uploads');
            
            // Supprimer l'ancienne image
            if (oldCategory.image_category) {
                const oldPath = path.join(process.cwd(), 'public', oldCategory.image_category);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }

            // Upload nouvelle image
            const uniqueName = Date.now() + '_' + file.originalFilename;
            const filePath = path.join(uploadDir, uniqueName);
            fs.writeFileSync(filePath, fs.readFileSync(file.filepath));
            imagePath = `/uploads/${uniqueName}`;
        }

        // Mise à jour dans la base
        await query(
            'UPDATE categories SET name_category = ?, image_category = ? WHERE category_id = ?',
            [fields.name_category?.[0], imagePath, category_id[0]]
        );

        res.status(200).json({ success: true });
    } catch (error) {
        console.error('Erreur PUT:', error);
        res.status(500).json({ error: 'Erreur de mise à jour' });
    }
}
  
   else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}



