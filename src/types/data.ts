


export interface Product {
  product_id: number;
  product_name: string;
  price: number;
  old_price?: number;
  image: string;
  isNew: boolean;
  Description: string;
  category: string;
  Stock: number;
  category_id: number;
  user_id: number;
}

export const products: Product[] = [
  {
    product_id: 1,
    product_name: 'Trendy Brown Coat',
    price: 75.0,
    old_price: 150.0,
    category: 'Womens',
    image: '/products/image.png',
    isNew: true,
    Stock: 20,
    Description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    category_id: 1,
    user_id: 1
  },
  // Add more products as needed
];
