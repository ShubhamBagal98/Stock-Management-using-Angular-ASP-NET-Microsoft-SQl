import { Categories } from "../categories/category";

export interface Product {
  productId: number;
  productName: string;
  categoryId: number;
  category: Categories;
  price: number;
  quantityInStock: number;
}