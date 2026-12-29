import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, mergeMap, concatMap, tap } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { ProductActions } from './product.actions';
import { MessageService } from 'primeng/api';

@Injectable()
export class ProductEffects {
  private readonly actions$ = inject(Actions);
  private readonly productService = inject(ProductService);
  private readonly messageService = inject(MessageService);

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.load), // a filter, out of all actions only load is allowed through
      switchMap(() =>
        // when load is arrived, switch to http call
        this.productService.getAll().pipe(
          map((products) => ProductActions.loadSuccess({ products })),
          catchError((error) => of(ProductActions.loadFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  deleteProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.deleteProduct),
      mergeMap(({ id }) =>
        this.productService.delete(id).pipe(
          map(() => ProductActions.deleteProductSuccess({ id })),
          catchError((error) => of(ProductActions.deleteProductFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  createProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.createProduct),
      concatMap(({ product }) =>
        this.productService.create(product).pipe(
          map((created) => ProductActions.createProductSuccess({ product: created })),
          catchError((error) => of(ProductActions.createProductFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  updateProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductActions.updateProduct),
      concatMap(({ product }) =>
        this.productService.update(product).pipe(
          map((updated) => ProductActions.updateProductSuccess({ product: updated })),
          catchError((error) => of(ProductActions.updateProductFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  successToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ProductActions.createProductSuccess,
          ProductActions.updateProductSuccess,
          ProductActions.deleteProductSuccess,
        ),
        tap((action) => {
          let detail = 'Product deleted';
          if (action.type === ProductActions.createProductSuccess.type) {
            detail = `"${action.product.name}" was added`;
          } else if (action.type === ProductActions.updateProductSuccess.type) {
            detail = `"${action.product.name}" was updated`;
          }
          this.messageService.add({ severity: 'success', summary: 'Success', detail });
        }),
      ),
    // this effect only does a side job (like showing a toast). Don't dispatch whatever comes out of it
    { dispatch: false },
  );

  errorToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ProductActions.loadFailure,
          ProductActions.createProductFailure,
          ProductActions.updateProductFailure,
          ProductActions.deleteProductFailure,
        ),
        tap(({ error }) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Something went wrong',
            detail: error,
          });
        }),
      ),
    { dispatch: false },
  );
}
