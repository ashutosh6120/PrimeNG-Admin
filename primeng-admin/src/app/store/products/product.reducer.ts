import { createReducer, on } from '@ngrx/store';
import { ProductActions } from './product.actions';
import { ProductState } from '../../interfaces/product-state.interface';

export const productFeatureKey = 'products';

export const initialProductState: ProductState = {
  products: [],
  loading: false,
  error: null,
};

export const productReducer = createReducer(
  initialProductState,
  on(ProductActions.load, (state) => ({ ...state, loading: true, error: null })),
  on(ProductActions.loadSuccess, (state, { products }) => ({ ...state, products, loading: false })),
  on(ProductActions.loadFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(ProductActions.deleteProductSuccess, (state, { id }) => ({
    ...state,
    products: state.products.filter((p) => p.id !== id),
  })),
  on(ProductActions.deleteProductFailure, (state, { error }) => ({ ...state, error })),
  on(ProductActions.createProductSuccess, (state, { product }) => ({
    ...state,
    products: [...state.products, product],
  })),
  on(ProductActions.createProductFailure, (state, { error }) => ({ ...state, error })),
  on(ProductActions.updateProductSuccess, (state, { product }) => ({
    ...state,
    products: state.products.map((p) => (p.id === product.id ? product : p)),
  })),
  on(ProductActions.updateProductFailure, (state, { error }) => ({ ...state, error })),
);
