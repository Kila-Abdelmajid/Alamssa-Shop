/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/categories/[slug]/route.ts
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;
    // Convertir le slug en nom de catégorie
    const categoryName = decodeURIComponent(slug).replace(/-/g, ' ');

    // Récupérer directement les produits avec jointure
    const products = await query<any[]>(
      `SELECT 
        p.product_id,
        p.product_name,
        p.price,
        p.old_price,
        p.image,
        p.is_new AS isNew,
        p.description AS Description,
        p.stock AS Stock,
        p.category_id,
        p.user_id,
        p.created_at,
        c.name_category AS category_name
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      WHERE c.name_category = ?`,
      [categoryName]
    );

    if (products.length === 0) {
      return NextResponse.json(
        { error: 'Catégorie non trouvée ou aucun produit disponible' },
        { status: 404 }
      );
    }

    // Ajouter favorite: false par défaut
    const productsWithFavorite = products.map(product => ({
      ...product,
      favorite: false,
      // Formater les dates pour le frontend
      created_at: new Date(product.created_at).toISOString()
    }));

    return NextResponse.json(productsWithFavorite);
  } catch (error: any) {
    console.error('Database Error:', error);
    return NextResponse.json(
      { error: error.message || 'Erreur de base de données' },
      { status: 500 }
    );
  }
}