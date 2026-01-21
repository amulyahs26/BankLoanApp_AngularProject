import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  activeTab: 'login' | 'register' = 'login';
  activeRole: 'customer' | 'banker' = 'customer';

  loginForm!: FormGroup;
  registerForm!: FormGroup;

  constructor(
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.loginForm = this.fb.group({
      identifier: ['', [Validators.required, this.emailOrMobileValidator]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group(
      {
        fullName: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]]
      },
      { validators: [this.passwordMatchValidator] }
    );
  }

  setTab(tab: 'login' | 'register'): void {
    this.activeTab = tab;
  }

  setRole(role: 'customer' | 'banker'): void {
    this.activeRole = role;
  }

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const identifier = String(this.loginForm.value.identifier || '').trim();
    const password = String(this.loginForm.value.password || '');

    try {
      if (this.activeRole === 'banker') {
        this.authService.loginBanker(identifier, password);
        this.router.navigate(['/bankerlist']);
        return;
      }

      this.authService.loginCustomer(identifier, password);
      this.router.navigate(['/home']);
    } catch (e: any) {
      alert(e?.message || 'Login failed');
    }
  }

  submitRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    try {
      const fullName = String(this.registerForm.value.fullName || '').trim();
      const email = String(this.registerForm.value.email || '').trim();
      const mobile = String(this.registerForm.value.mobile || '').trim();
      const password = String(this.registerForm.value.password || '');

      this.authService.registerCustomer({
        fullName,
        email,
        mobile,
        password
      });

      this.authService.loginCustomer(email, password);
      this.router.navigate(['/home']);
    } catch (e: any) {
      alert(e?.message || 'Registration failed');
    }
  }

  private emailOrMobileValidator(control: AbstractControl): ValidationErrors | null {
    const value = String(control.value || '').trim();
    if (!value) return null;

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const mobileOk = /^[6-9]\d{9}$/.test(value);
    return emailOk || mobileOk ? null : { emailOrMobile: true };
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;
    if (!password || !confirm) return null;
    return password === confirm ? null : { passwordMismatch: true };
  }
}
