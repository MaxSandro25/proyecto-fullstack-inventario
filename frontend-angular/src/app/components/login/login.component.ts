import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMsg = '';

  constructor(private fb: FormBuilder, private api: ApiService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['admin@inventario.com', [Validators.required, Validators.email]],
      password: ['Password123', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.api.login(this.loginForm.value).subscribe({
      next: (res) => {
        if (res.user.role !== 'admin') {
          this.errorMsg = 'Acceso denegado: Solo administradores pueden ingresar.';
          return;
        }
        localStorage.setItem('admin_token', res.token);
        localStorage.setItem('admin_role', res.user.role);
        localStorage.setItem('admin_name', res.user.name);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Error al iniciar sesión';
      }
    });
  }
}
