import { Injectable } from '@angular/core';

export type UserRole = 'banker' | 'customer';

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
}

export interface RegisteredUser {
  id: number;
  role: UserRole;
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'bank_current_user';
  private readonly usersKey = 'bank_registered_users';

  private readonly bankersKey = 'bank_registered_bankers';

  login(username: string, role: UserRole): AuthUser {
    const user: AuthUser = {
      id: this.computeUserId(username, role),
      username,
      role
    };

    localStorage.setItem(this.storageKey, JSON.stringify(user));
    return user;
  }

  getCustomerFullName(): string {
    return this.getCurrentProfile()?.fullName || '';
  }

  getRegisteredBankers(): RegisteredUser[] {
    const raw = localStorage.getItem(this.bankersKey);
    if (!raw) {
      this.ensureSeedBankers();
      const seeded = localStorage.getItem(this.bankersKey);
      if (!seeded) return [];
      try {
        return (JSON.parse(seeded) as RegisteredUser[]).filter(u => u.role === 'banker');
      } catch {
        return [];
      }
    }
    try {
      return (JSON.parse(raw) as RegisteredUser[]).filter(u => u.role === 'banker');
    } catch {
      return [];
    }
  }

  saveRegisteredBankers(bankers: RegisteredUser[]): void {
    localStorage.setItem(this.bankersKey, JSON.stringify(bankers));
  }

  addBanker(profile: Omit<RegisteredUser, 'id' | 'role'>): RegisteredUser {
    this.ensureSeedBankers();
    const email = profile.email.trim().toLowerCase();
    const mobile = profile.mobile.trim();
    const fullName = profile.fullName.trim();

    const bankers = this.getRegisteredBankers();
    const exists = bankers.some(b => b.email.toLowerCase() === email || b.mobile === mobile);
    if (exists) throw new Error('Banker already exists with this email/mobile');

    const nextId = Math.max(...bankers.map(b => b.id), 0) + 1;
    const banker: RegisteredUser = {
      id: nextId,
      role: 'banker',
      fullName,
      email,
      mobile,
      password: profile.password
    };

    bankers.push(banker);
    this.saveRegisteredBankers(bankers);
    return banker;
  }

  private ensureSeedBankers(): void {
    const raw = localStorage.getItem(this.bankersKey);
    if (raw) {
      try {
        const existing = JSON.parse(raw) as RegisteredUser[];
        if (Array.isArray(existing) && existing.length > 0) return;
      } catch {
        // ignore and seed
      }
    }

    const seed: RegisteredUser[] = [
      {
        id: 1,
        role: 'banker',
        fullName: 'Banker Admin',
        email: 'banker@amulya.com',
        mobile: '9999999999',
        password: 'admin@123'
      },
      {
        id: 2,
        role: 'banker',
        fullName: 'Loan Officer',
        email: 'loanofficer@amulya.com',
        mobile: '8888888888',
        password: 'loan@123'
      }
    ];

    localStorage.setItem(this.bankersKey, JSON.stringify(seed));
  }

  registerCustomer(profile: Omit<RegisteredUser, 'id' | 'role'>): RegisteredUser {
    const email = profile.email.trim().toLowerCase();
    const mobile = profile.mobile.trim();

    const users = this.getRegisteredUsers();
    const exists = users.some(u => u.email.toLowerCase() === email || u.mobile === mobile);
    if (exists) {
      throw new Error('User already exists with this email/mobile');
    }

    const user: RegisteredUser = {
      id: this.computeUserId(email || mobile, 'customer'),
      role: 'customer',
      fullName: profile.fullName.trim(),
      email,
      mobile,
      password: profile.password
    };

    users.push(user);
    this.saveRegisteredUsers(users);
    return user;
  }

  loginCustomer(identifier: string, password: string): AuthUser {
    const key = identifier.trim().toLowerCase();
    const users = this.getRegisteredUsers();
    const user = users.find(u => u.email.toLowerCase() === key || u.mobile === identifier.trim());

    if (!user || user.password !== password) {
      throw new Error('Invalid email/mobile or password');
    }

    const authUser: AuthUser = {
      id: user.id,
      username: user.fullName,
      role: 'customer'
    };

    localStorage.setItem(this.storageKey, JSON.stringify(authUser));
    return authUser;
  }

  loginBanker(identifier: string, password: string): AuthUser {
    this.ensureSeedBankers();
    const key = identifier.trim().toLowerCase();
    const bankers = this.getRegisteredBankers();
    const banker = bankers.find(b => b.email.toLowerCase() === key || b.mobile === identifier.trim());
    if (!banker || banker.password !== password) throw new Error('Invalid banker credentials');

    const authUser: AuthUser = {
      id: banker.id,
      username: banker.fullName,
      role: 'banker'
    };

    localStorage.setItem(this.storageKey, JSON.stringify(authUser));
    return authUser;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }

  getCurrentUser(): AuthUser | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  getCurrentProfile(): RegisteredUser | null {
    const current = this.getCurrentUser();
    if (!current || current.role !== 'customer') return null;
    const users = this.getRegisteredUsers();
    return users.find(u => u.id === current.id) || null;
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === 'banker' && user.id === 1;
  }

  hasRole(role: UserRole): boolean {
    return this.getCurrentUser()?.role === role;
  }

  requireCustomerId(): number {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'customer') {
      throw new Error('Customer is not logged in');
    }
    return user.id;
  }

  private computeUserId(username: string, role: UserRole): number {
    if (role === 'banker') return 1;

    let sum = 0;
    for (const ch of username.trim()) {
      sum += ch.charCodeAt(0);
    }

    return 100 + (sum % 900);
  }

  private getRegisteredUsers(): RegisteredUser[] {
    const raw = localStorage.getItem(this.usersKey);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as RegisteredUser[];
    } catch {
      return [];
    }
  }

  private saveRegisteredUsers(users: RegisteredUser[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }
}
