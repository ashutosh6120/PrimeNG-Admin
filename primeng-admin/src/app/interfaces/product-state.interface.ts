import { Product } from './product.interface';

export interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
}