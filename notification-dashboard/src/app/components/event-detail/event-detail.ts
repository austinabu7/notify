import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { NetworkEvent } from '../../models/network-event';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './event-detail.html',
  styleUrl: './event-detail.scss'
})
export class EventDetail implements OnInit {

  event: NetworkEvent | null = null;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef              // ← ADD THIS
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dashboardService.getEventById(id).subscribe({
        next: (event) => {
          this.event = event;
          this.isLoading = false;
          this.cdr.detectChanges();             // ← ADD THIS
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();             // ← ADD THIS
        }
      });
    }
  }
}