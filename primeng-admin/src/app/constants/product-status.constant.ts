import { ProductStatus } from '../interfaces/product.interface';

export const PRODUCT_STATUS_LABEL: Record<ProductStatus, string> = {
  INSTOCK: 'In Stock',
  LOWSTOCK: 'Low Stock',
  OUTOFSTOCK: 'Out of Stock',
};

export const PRODUCT_STATUS_SEVERITY: Record<ProductStatus, 'success' | 'warn' | 'danger'> = {
  INSTOCK: 'success',
  LOWSTOCK: 'warn',
  OUTOFSTOCK: 'danger',
};

export const LOW_STOCK_THRESHOLD = 15;