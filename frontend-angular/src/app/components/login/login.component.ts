import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMsg = '';
  loading = false;

  constructor(private fb: FormBuilder, private api: ApiService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['admin@inventario.com', [Validators.required, Validators.email]],
      password: ['Password123', Validators.required]
    });
  }

  get email(): AbstractControl {
    return this.loginForm.controls['email'];
  }

  get password(): AbstractControl {
    return this.loginForm.controls['password'];
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.errorMsg = '';
    this.loading = true;

    this.api.login(this.loginForm.getRawValue()).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.user.role !== 'admin') {
          this.errorMsg = 'Acceso denegado: solo los administradores pueden ingresar.';
          return;
        }
        localStorage.setItem('admin_token', res.token);
        localStorage.setItem('admin_role', res.user.role);
        localStorage.setItem('admin_name', res.user.name);
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        if (err.status === 0) {
          this.errorMsg = 'No se pudo conectar con el servidor. Si acaba de iniciar, espera unos segundos e inténtalo de nuevo.';
        } else {
          this.errorMsg = err.error?.message || 'Credenciales incorrectas. Revisa tu correo y contraseña.';
        }
      }
    });
  }
}
