import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, RegisteredUser } from '../../service/auth.service';

@Component({
  selector: 'app-manage-bankers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './manage-bankers.component.html',
  styleUrl: './manage-bankers.component.css'
})
export class ManageBankersComponent {
  bankers: RegisteredUser[] = [];

  form!: FormGroup;

  constructor(
    private auth: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.bankers = this.auth.getRegisteredBankers().slice().sort((a, b) => a.id - b.id);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    try {
      this.auth.addBanker({
        fullName: String(this.form.value.fullName || '').trim(),
        email: String(this.form.value.email || '').trim(),
        mobile: String(this.form.value.mobile || '').trim(),
        password: String(this.form.value.password || '')
      });

      this.form.reset();
      this.refresh();
    } catch (e: any) {
      alert(e?.message || 'Failed to add banker');
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
