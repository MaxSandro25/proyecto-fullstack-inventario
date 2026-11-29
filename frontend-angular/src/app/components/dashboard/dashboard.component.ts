import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  stats = { usersCount: 0, productsCount: 0, ordersCount: 0 };
  products: any[] = [];
  orders: any[] = [];
  productForm: FormGroup;
  editingId: string | null = null;
  searchTerm = '';
  adminName = localStorage.getItem('admin_name') || 'Admin';

  constructor(private fb: FormBuilder, private api: ApiService, private router: Router) {
    this.productForm = this.fb.group({
      sku: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      stock: [1, [Validators.required, Validators.min(0)]],
      category: ['Laptops', Validators.required],
      imageUrl: ['https://unsplash.com']
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll() {
    this.api.getStats().subscribe(res => this.stats = res);
    this.loadProducts();
    this.api.getOrders().subscribe(res => this.orders = res);
  }

  loadProducts() {
    this.api.getProducts(this.searchTerm).subscribe(res => this.products = res);
  }

  onSearch(event: Event) {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.loadProducts();
  }

  saveProduct() {
    if (this.productForm.invalid) return;
    if (this.editingId) {
      this.api.updateProduct(this.editingId, this.productForm.value).subscribe(() => {
        this.resetForm();
        this.loadAll();
      });
    } else {
      this.api.createProduct(this.productForm.value).subscribe(() => {
        this.resetForm();
        this.loadAll();
      });
    }
  }

  editProduct(p: any) {
    this.editingId = p._id;
    this.productForm.patchValue(p);
  }

  deleteProduct(id: string) {
    if (confirm('¿Eliminar este producto del inventario?')) {
      this.api.deleteProduct(id).subscribe(() => this.loadAll());
    }
  }

  resetForm() {
    this.editingId = null;
    this.productForm.reset({ price: 0, stock: 1, category: 'Laptops', imageUrl: 'https://unsplash.com' });
  }

  changeStatus(orderId: string, event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.api.updateOrderStatus(orderId, status).subscribe(() => this.loadAll());
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
