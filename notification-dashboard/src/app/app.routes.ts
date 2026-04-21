import { Routes } from '@angular/router';
import { LoginSelector } from './components/login-selector/login-selector';
import { DashboardTable } from './components/dashboard-table/dashboard-table';
import { EventDetail } from './components/event-detail/event-detail';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginSelector },
  { path: 'dashboard', component: DashboardTable, canActivate: [authGuard] },
  { path: 'detail/:id', component: EventDetail, canActivate: [authGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];