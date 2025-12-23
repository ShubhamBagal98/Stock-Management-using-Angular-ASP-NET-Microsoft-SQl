import { Product } from "../products/product";

export interface Sale {
    saleId: number;
    product: Product;
    productId: number;
    quantity: number;
    unitPrice: number;
    total: number;
    saleDate: Date;
}