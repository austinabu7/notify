import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-selector.html',
  styleUrl: './login-selector.scss'
})
export class LoginSelector {

  selectedSeller = '';
  selectedAccount = '';
  isSuperAdmin = false;     // ← NEW

  sellerOptions: string[];
  accountOptions: string[];

  constructor(private authService: AuthService, private router: Router) {
    this.sellerOptions = authService.sellerOptions;
    this.accountOptions = authService.accountOptions;
  }

  toggleSuperAdmin(): void {
    this.isSuperAdmin = !this.isSuperAdmin;
    if (this.isSuperAdmin) {
      this.selectedSeller = 'ALL';
      this.selectedAccount = 'ALL';
    } else {
      this.selectedSeller = '';
      this.selectedAccount = '';
    }
  }

   onEnter(): void {
    if (this.isSuperAdmin) {
      this.authService.login('ALL', 'ALL');
    } else {
      if (!this.selectedSeller || !this.selectedAccount) {
        alert('Please select both Seller ID and Account ID');
        return;
      }
      this.authService.login(this.selectedSeller, this.selectedAccount);
    }

    // Force full page reload — clears all old state
    window.location.href = '/dashboard';
  }
}