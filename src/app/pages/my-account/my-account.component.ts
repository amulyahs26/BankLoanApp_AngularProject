import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, RegisteredUser } from '../../service/auth.service';
import { CustomerNavbarComponent } from '../../components/customer-navbar/customer-navbar.component';

@Component({
  selector: 'app-my-account',
  standalone: true,
  imports: [CommonModule, CustomerNavbarComponent],
  templateUrl: './my-account.component.html',
  styleUrl: './my-account.component.css'
})
export class MyAccountComponent implements OnInit {
  profile: RegisteredUser | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.profile = this.authService.getCurrentProfile();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
