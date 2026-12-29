import { Component, computed, inject, OnInit, signal } from '@angular/core';
// import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
// import { ProductService } from '../../services/product.service';
import { Store } from '@ngrx/store';
import { ProductActions } from '../../store/products/product.actions';
import {
  selectAllProducts,
  selectProductsCount,
  selectProductsError,
  selectProductsLoading,
} from '../../store/products/product.selectors';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import {
  LOW_STOCK_THRESHOLD,
  PRODUCT_STATUS_LABEL,
  PRODUCT_STATUS_SEVERITY,
} from '../../constants/product-status.constant';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { Product, ProductStatus } from '../../interfaces/product.interface';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-products',
  imports: [
    CurrencyPipe,
    ProgressSpinnerModule,
    MessageModule,
    TableModule,
    TagModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    ButtonModule,
    ConfirmDialogModule,
    DialogModule,
    InputNumberModule,
    ReactiveFormsModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './products.html',
  styleUrls: ['./products.css'],
})
export class Products implements OnInit {
  // private readonly productService = inject(ProductService);
  // we are using ngrx now
  private readonly store = inject(Store);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly fb = inject(NonNullableFormBuilder);

  // protected readonly products = toSignal(this.productService.getAll(), { initialValue: [] });
  // protected readonly totalCount = computed(() => this.products().length);
  protected readonly products = this.store.selectSignal(selectAllProducts);
  protected readonly tableProducts = computed(() => [...this.products()]);
  protected readonly totalCount = this.store.selectSignal(selectProductsCount);
  protected readonly loading = this.store.selectSignal(selectProductsLoading);
  protected readonly error = this.store.selectSignal(selectProductsError);
  protected readonly statusLabel: Record<string, string> = PRODUCT_STATUS_LABEL;
  protected readonly statusSeverity: Record<string, 'success' | 'warn' | 'danger'> =
    PRODUCT_STATUS_SEVERITY;

  protected readonly dialogVisible = signal(false);
  protected readonly editingProduct = signal<Product | null>(null);
  protected readonly dialogTitle = computed(() =>
    this.editingProduct() ? 'Edit Product' : 'New Product',
  );

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    rating: [0, [Validators.min(0), Validators.max(5)]],
  });

  ngOnInit(): void {
    this.store.dispatch(ProductActions.load());
  }

  protected onSearch(table: Table, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    table.filterGlobal(value, 'contains');
  }

  protected confirmDelete(product: Product): void {
    this.confirmationService.confirm({
      header: 'Delete Product',
      message: `Are you sure you want to delete "${product.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      acceptButtonProps: { label: 'Delete', severity: 'danger' },
      rejectButtonProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      accept: () => this.store.dispatch(ProductActions.deleteProduct({ id: product.id })),
    });
  }

  protected openNew(): void {
    this.editingProduct.set(null);
    this.form.reset();
    this.dialogVisible.set(true);
  }

  protected openEdit(product: Product): void {
    this.editingProduct.set(product);
    this.form.setValue({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      rating: product.rating,
    });
    this.dialogVisible.set(true);
  }

  protected saveProduct(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const status = this.getStatus(value.stock);
    const editing = this.editingProduct();

    if (editing) {
      this.store.dispatch(
        ProductActions.updateProduct({ product: { ...editing, ...value, status } }),
      );
    } else {
      this.store.dispatch(
        ProductActions.createProduct({
          product: { ...value, status, createdAt: new Date().toISOString().slice(0, 10) },
        }),
      );
    }

    this.dialogVisible.set(false);
  }

  private getStatus(stock: number): ProductStatus {
    if (stock === 0) {
      return 'OUTOFSTOCK';
    }
    if (stock < LOW_STOCK_THRESHOLD) {
      return 'LOWSTOCK';
    }
    return 'INSTOCK';
  }
}
