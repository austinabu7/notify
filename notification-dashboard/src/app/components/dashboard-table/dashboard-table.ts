import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { NetworkEvent } from '../../models/network-event';

@Component({
  selector: 'app-dashboard-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-table.html',
  styleUrl: './dashboard-table.scss'
})
export class DashboardTable implements OnInit {

  events: NetworkEvent[] = [];
  currentPage = 0;
  totalPages = 0;
  totalRecords = 0;
  isLoading = true;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void { this.loadPage(0); }

 loadPage(page: number): void {
    this.isLoading = true;

    const isSuperAdmin = this.authService.isSuperAdmin();
    const sellerId = isSuperAdmin ? undefined : this.authService.getSellerId();
    const accountId = isSuperAdmin ? undefined : this.authService.getAccountId();

    // DEBUG
    console.log('=== DASHBOARD REQUEST ===');
    console.log('isSuperAdmin:', isSuperAdmin);
    console.log('sellerId:', sellerId);
    console.log('accountId:', accountId);

    this.dashboardService.getEvents(page, sellerId, accountId).subscribe({
      next: (res) => {
        console.log('Response:', res);
        this.events = res.data;
        this.currentPage = res.page;
        this.totalPages = res.totalPages;
        this.totalRecords = res.totalRecords;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => { 
        console.error('Error:', err);
        this.isLoading = false; 
        this.cdr.detectChanges(); 
      }
    });
  }

  prevPage(): void { if (this.currentPage > 0) this.loadPage(this.currentPage - 1); }
  nextPage(): void { if (this.currentPage < this.totalPages - 1) this.loadPage(this.currentPage + 1); }
  onRowClick(id: string): void { this.router.navigate(['/detail', id]); }
}