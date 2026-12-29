import { Component, computed, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { ProductActions } from '../../store/products/product.actions';
import {
  selectCountByCategory,
  selectInStockCount,
  selectInventoryValue,
  selectLowStockCount,
  selectOutOfStockCount,
  selectProductsCount,
} from '../../store/products/product.selectors';
import { StatCard } from '../../interfaces/stat-card.interface';
import { ChartModule } from 'primeng/chart';
import { ThemeService } from '../../services/theme.service';
import { CATEGORY_CHART_COLORS, STATUS_CHART_COLORS } from '../../constants/chart-colors.constant';
import { PRODUCT_STATUS_LABEL } from '../../constants/product-status.constant';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, ChartModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly store = inject(Store);
  private readonly themeService = inject(ThemeService);

  private readonly totalProducts = this.store.selectSignal(selectProductsCount);
  private readonly inventoryValue = this.store.selectSignal(selectInventoryValue);
  private readonly lowStockCount = this.store.selectSignal(selectLowStockCount);
  private readonly outOfStockCount = this.store.selectSignal(selectOutOfStockCount);
  private readonly inStockCount = this.store.selectSignal(selectInStockCount);
  private readonly countByCategory = this.store.selectSignal(selectCountByCategory);

  protected readonly statCards = computed<StatCard[]>(() => [
    {
      label: 'Total Products',
      value: this.totalProducts(),
      icon: 'pi pi-box',
      iconClass: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
    },
    {
      label: 'Inventory Value',
      value: this.inventoryValue(),
      icon: 'pi pi-indian-rupee',
      iconClass: 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400',
      isCurrency: true,
    },
    {
      label: 'Low Stock',
      value: this.lowStockCount(),
      icon: 'pi pi-exclamation-triangle',
      iconClass: 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400',
    },
    {
      label: 'Out of Stock',
      value: this.outOfStockCount(),
      icon: 'pi pi-times-circle',
      iconClass: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400',
    },
  ]);

  protected readonly categoryChartData = computed(() => {
    const counts = this.countByCategory();
    return {
      labels: Object.keys(counts),
      datasets: [{ data: Object.values(counts), backgroundColor: CATEGORY_CHART_COLORS }],
    };
  });

  protected readonly statusChartData = computed(() => ({
    labels: [
      PRODUCT_STATUS_LABEL.INSTOCK,
      PRODUCT_STATUS_LABEL.LOWSTOCK,
      PRODUCT_STATUS_LABEL.OUTOFSTOCK,
    ],
    datasets: [
      {
        label: 'Products',
        data: [this.inStockCount(), this.lowStockCount(), this.outOfStockCount()],
        backgroundColor: STATUS_CHART_COLORS,
      },
    ],
  }));

  private readonly textColor = computed(() => (this.themeService.isDark() ? '#e5e7eb' : '#374151'));
  private readonly gridColor = computed(() => (this.themeService.isDark() ? '#374151' : '#e5e7eb'));

  protected readonly doughnutOptions = computed(() => ({
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: this.textColor() } },
    },
  }));

  protected readonly barOptions = computed(() => ({
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { ticks: { color: this.textColor() }, grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: { color: this.textColor(), precision: 0 },
        grid: { color: this.gridColor() },
      },
    },
  }));

  ngOnInit(): void {
    this.store.dispatch(ProductActions.load());
  }
}