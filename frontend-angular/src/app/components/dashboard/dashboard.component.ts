import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Order, Product, ProductPayload, Stats } from '../../models/models';

type Tab = 'inventario' | 'pedidos';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80';
const PLACEHOLDER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#f1f5f9"/>' +
  '<path d="M14 32l8-9 6 6 4-4 6 7z" fill="#cbd5e1"/><circle cx="19" cy="18" r="3" fill="#cbd5e1"/></svg>';
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(PLACEHOLDER_SVG);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: Stats | null = null;
  products: Product[] = [];
  orders: Order[] = [];

  productForm: FormGroup;
  searchCtrl = new FormControl<string>('', { nonNullable: true });
  editingId: string | null = null;
  searchTerm = '';
  tab: Tab = 'inventario';
  showForm = false;

  loadingStats = false;
  loadingProducts = false;
  loadingOrders = false;
  saving = false;
  slow = false;
  errorMsg = '';

  readonly categories = ['Laptops', 'Periféricos', 'Monitores', 'Audio'];
  readonly skeletonRows = [1, 2, 3, 4, 5];
  adminName = localStorage.getItem('admin_name') || 'Admin';

  private slowTimer?: ReturnType<typeof setTimeout>;

  constructor(private fb: FormBuilder, private api: ApiService, private router: Router) {
    this.productForm = this.fb.group({
      sku: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      stock: [1, [Validators.required, Validators.min(0)]],
      category: ['Laptops', Validators.required],
      imageUrl: [DEFAULT_IMAGE]
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  ngOnDestroy(): void {
    clearTimeout(this.slowTimer);
  }

  /* ---------- Estado derivado (datos reales de la API) ---------- */
  get isLoading(): boolean {
    return this.loadingStats || this.loadingProducts || this.loadingOrders;
  }

  get initial(): string {
    return (this.adminName.charAt(0) || 'A').toUpperCase();
  }

  get lowStockCount(): number {
    return this.products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  }

  get completedRevenue(): number {
    return this.orders
      .filter((o) => this.normalize(o.status) === 'completado')
      .reduce((acc, o) => acc + Number(o.total || 0), 0);
  }

  /* ---------- Carga de datos ---------- */
  loadAll(): void {
    this.errorMsg = '';
    this.slow = false;
    clearTimeout(this.slowTimer);
    this.slowTimer = setTimeout(() => (this.slow = this.isLoading), 4000);
    this.loadStats();
    this.loadProducts();
    this.loadOrders();
  }

  loadStats(): void {
    this.loadingStats = true;
    this.api.getStats().subscribe({
      next: (res) => { this.stats = res; this.loadingStats = false; },
      error: (err: HttpErrorResponse) => { this.loadingStats = false; this.handleError(err); }
    });
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.api.getProducts(this.searchTerm).subscribe({
      next: (res) => { this.products = res; this.loadingProducts = false; },
      error: (err: HttpErrorResponse) => { this.loadingProducts = false; this.handleError(err); }
    });
  }

  loadOrders(): void {
    this.loadingOrders = true;
    this.api.getOrders().subscribe({
      next: (res) => { this.orders = res; this.loadingOrders = false; },
      error: (err: HttpErrorResponse) => { this.loadingOrders = false; this.handleError(err); }
    });
  }

  private handleError(err: HttpErrorResponse): void {
    if (err.status === 401 || err.status === 403) {
      this.logout();
      return;
    }
    this.errorMsg = err.status === 0
      ? 'No se pudo conectar con el servidor. Si recién despertó, vuelve a intentarlo en unos segundos.'
      : (err.error?.message || 'Ocurrió un error al consultar la API.');
  }

  /* ---------- Búsqueda ---------- */
  onSearch(): void {
    this.searchTerm = this.searchCtrl.value;
    this.loadProducts();
  }

  clearSearch(): void {
    this.searchCtrl.setValue('');
    this.onSearch();
  }

  /* ---------- CRUD de productos ---------- */
  openNew(): void {
    this.resetForm();
    this.showForm = true;
  }

  saveProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    const raw = this.productForm.getRawValue();
    const payload: ProductPayload = {
      sku: String(raw.sku).trim(),
      name: String(raw.name).trim(),
      description: String(raw.description).trim(),
      price: Number(raw.price),
      stock: Number(raw.stock),
      category: raw.category,
      imageUrl: String(raw.imageUrl || '').trim() || DEFAULT_IMAGE
    };

    this.saving = true;
    const request$ = this.editingId
      ? this.api.updateProduct(this.editingId, payload)
      : this.api.createProduct(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.resetForm();
        this.showForm = false;
        this.loadStats();
        this.loadProducts();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.handleError(err);
      }
    });
  }

  editProduct(p: Product): void {
    this.editingId = p._id;
    this.showForm = true;
    this.productForm.patchValue(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteProduct(id: string): void {
    if (!confirm('¿Eliminar este producto del inventario?')) return;
    this.api.deleteProduct(id).subscribe({
      next: () => { this.loadStats(); this.loadProducts(); },
      error: (err: HttpErrorResponse) => this.handleError(err)
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.productForm.reset({ price: 0, stock: 1, category: 'Laptops', imageUrl: DEFAULT_IMAGE });
  }

  cancelForm(): void {
    this.resetForm();
    this.showForm = false;
  }

  /* ---------- Pedidos ---------- */
  changeStatus(orderId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    this.api.updateOrderStatus(orderId, status).subscribe({
      next: () => { this.loadStats(); this.loadOrders(); },
      error: (err: HttpErrorResponse) => { this.loadOrders(); this.handleError(err); }
    });
  }

  private normalize(status: string): string {
    return String(status || '').toLowerCase();
  }

  statusLabel(status: string): string {
    switch (this.normalize(status)) {
      case 'completado': return 'Completado';
      case 'cancelado': return 'Cancelado';
      default: return 'Pendiente';
    }
  }

  statusClass(status: string): string {
    switch (this.normalize(status)) {
      case 'completado': return 'badge-ok';
      case 'cancelado': return 'badge-bad';
      default: return 'badge-warn';
    }
  }

  /* ---------- Stock ---------- */
  stockLabel(stock: number): string {
    if (stock <= 0) return 'Agotado';
    if (stock <= 5) return 'Stock bajo';
    return 'Disponible';
  }

  stockClass(stock: number): string {
    if (stock <= 0) return 'badge-bad';
    if (stock <= 5) return 'badge-warn';
    return 'badge-ok';
  }

  /* ---------- Utilidades de vista ---------- */
  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.dataset['fallback']) return;
    img.dataset['fallback'] = '1';
    img.src = PLACEHOLDER;
  }

  trackById(_index: number, item: { _id: string }): string {
    return item._id;
  }

  setTab(tab: Tab): void {
    this.tab = tab;
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
