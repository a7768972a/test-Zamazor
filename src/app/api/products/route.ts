import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// ============================================================
// GET /api/products — List all products
// ============================================================
export async function GET() {
  try {
    const products = await db.product.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

// ============================================================
// POST /api/products — Create a product
// ============================================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title, titleAr, description, descriptionAr, brand,
      price, originalPrice, stock, category, imageUrl, rating, reviewCount, isActive,
    } = body;

    if (!title || price == null) {
      return NextResponse.json({ error: 'Title and price are required' }, { status: 400 });
    }

    const product = await db.product.create({
      data: {
        title,
        titleAr: titleAr || '',
        description: description || '',
        descriptionAr: descriptionAr || '',
        brand: brand || '',
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : 0,
        stock: parseInt(stock) || 0,
        category: category || 'electronics',
        imageUrl: imageUrl || '',
        images: typeof body.images === 'string' ? body.images : JSON.stringify(body.images || []),
        specifications: typeof body.specifications === 'string' ? body.specifications : JSON.stringify(body.specifications || []),
        rating: parseFloat(rating) || 4.5,
        reviewCount: parseInt(reviewCount) || 0,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
