import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly SELLER_KEY = 'selected_seller_id';
  private readonly ACCOUNT_KEY = 'selected_account_id';
  private readonly ROLE_KEY = 'user_role';

  readonly sellerOptions = ['S001', 'S002', 'S003', 'S004', 'S005', 'S006'];
  readonly accountOptions = ['A100', 'A200', 'A300', 'A400', 'A500', 'A600'];

  constructor() {
    console.log('🔐 AuthService initialized');
  }

  // ═══════════════════════════════════════════════════════════
  // LOGIN / LOGOUT
  // ═══════════════════════════════════════════════════════════

  /**
   * Login with seller/account identity
   * If sellerId === 'ALL' and accountId === 'ALL' → SUPER_ADMIN
   */
  login(sellerId: string, accountId: string): void {
    console.log('📝 Login attempt:', { sellerId, accountId });

    // Validate input
    if (!sellerId || !accountId) {
      console.error('❌ Login failed - missing credentials');
      return;
    }

    // Check if super admin
    const isSuperAdmin = sellerId === 'ALL' && accountId === 'ALL';
    const role = isSuperAdmin ? 'SUPER_ADMIN' : 'COMPANY';

    // Store in localStorage
    localStorage.setItem(this.SELLER_KEY, sellerId);
    localStorage.setItem(this.ACCOUNT_KEY, accountId);
    localStorage.setItem(this.ROLE_KEY, role);

    console.log('✅ Login successful:', {
      sellerId,
      accountId,
      role,
      isSuperAdmin
    });
  }

  logout(): void {
    console.log('🚪 Logout');
    localStorage.removeItem(this.SELLER_KEY);
    localStorage.removeItem(this.ACCOUNT_KEY);
    localStorage.removeItem(this.ROLE_KEY);
  }

  // ═══════════════════════════════════════════════════════════
  // GETTERS
  // ═══════════════════════════════════════════════════════════

  /**
   * Get user role: SUPER_ADMIN or COMPANY
   */
  getRole(): string {
    const role = localStorage.getItem(this.ROLE_KEY);
    console.log('🔍 getRole():', role || 'COMPANY (default)');
    return role || 'COMPANY';
  }

  /**
   * Get seller ID (or 'ALL' for super admin)
   */
  getSellerId(): string {
    const sellerId = localStorage.getItem(this.SELLER_KEY) || '';
    console.log('🔍 getSellerId():', sellerId);
    return sellerId;
  }

  /**
   * Get account ID (or 'ALL' for super admin)
   */
  getAccountId(): string {
    const accountId = localStorage.getItem(this.ACCOUNT_KEY) || '';
    console.log('🔍 getAccountId():', accountId);
    return accountId;
  }

  // ═══════════════════════════════════════════════════════════
  // STATUS CHECKS
  // ═══════════════════════════════════════════════════════════

  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    const sellerId = this.getSellerId();
    const accountId = this.getAccountId();
    const isLoggedIn = !!sellerId && !!accountId;
    
    if (isLoggedIn) {
      console.log('✅ User is logged in:', { sellerId, accountId });
    } else {
      console.log('❌ User is NOT logged in');
    }
    
    return isLoggedIn;
  }

  /**
   * Check if current user is SUPER_ADMIN
   * SUPER_ADMIN has sellerId='ALL' and accountId='ALL'
   */
  isSuperAdmin(): boolean {
    const sellerId = this.getSellerId();
    const accountId = this.getAccountId();
    const role = this.getRole();

    const isSuperAdmin = 
      (sellerId === 'ALL' && accountId === 'ALL') || 
      role === 'SUPER_ADMIN';

    console.log('🔐 isSuperAdmin():', isSuperAdmin, 
      `(sellerId=${sellerId}, accountId=${accountId}, role=${role})`);
    
    return isSuperAdmin;
  }

  // ═══════════════════════════════════════════════════════════
  // HELPER: Get current auth state
  // ═══════════════════════════════════════════════════════════

  /**
   * Get complete auth state
   */
  getAuthState() {
    return {
      isLoggedIn: this.isLoggedIn(),
      isSuperAdmin: this.isSuperAdmin(),
      role: this.getRole(),
      sellerId: this.getSellerId(),
      accountId: this.getAccountId()
    };
  }

  /**
   * Print auth state to console (for debugging)
   */
  printAuthState(): void {
    console.group('🔐 AUTH STATE');
    console.log(this.getAuthState());
    console.groupEnd();
  }
}