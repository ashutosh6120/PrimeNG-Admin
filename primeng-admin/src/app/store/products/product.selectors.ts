import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProductState } from '../../interfaces/product-state.interface';
import { productFeatureKey } from './product.reducer';

export const selectProductState = createFeatureSelector<ProductState>(productFeatureKey);

export const selectAllProducts = createSelector(selectProductState, (state) => state.products);

export const selectProductsLoading = createSelector(selectProductState, (state) => state.loading);

export const selectProductsError = createSelector(selectProductState, (state) => state.error);

export const selectProductsCount = createSelector(selectAllProducts, (products) => products.length);

export const selectInventoryValue = createSelector(selectAllProducts, (products) =>
  products.reduce((total, p) => total + p.price * p.stock, 0),
);

export const selectInStockCount = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => p.status === 'INSTOCK').length,
);

export const selectLowStockCount = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => p.status === 'LOWSTOCK').length,
);

export const selectOutOfStockCount = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => p.status === 'OUTOFSTOCK').length,
);

export const selectCountByCategory = createSelector(selectAllProducts, (products) =>
  products.reduce<Record<string, number>>((counts, p) => {
    counts[p.category] = (counts[p.category] ?? 0) + 1;
    return counts;
  }, {}),
);