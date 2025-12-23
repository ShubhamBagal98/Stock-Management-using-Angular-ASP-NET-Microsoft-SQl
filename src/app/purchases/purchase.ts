import { Product } from "../products/product";
import { Supplier } from "../suppliers/supplier";

export interface Purchase{
    purchaseId: number;
    productId: number;
    product:Product;
    supplierId: number;
    supplier: Supplier;
    purchaseDate: Date;
    quantity: number;
    unitPrice: number;
    total: number;
}