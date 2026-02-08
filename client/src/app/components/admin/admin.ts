import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

/* ================= INTERFACE ================= */
interface LostItem {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  dateLost?: string;
  status: 'lost' | 'found' | 'returned' | 'claimed';
  contactInfo: string;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule]
})
export class Admin implements OnInit {

  /* ================= DATA ================= */
  items: LostItem[] = [];
  filteredItems: LostItem[] = [];

  /* ================= LOADING ================= */
  isLoading = false;

  /* ================= FILTERS ================= */
  searchTerm = '';
  statusFilter: 'all' | LostItem['status'] = 'all';
  categoryFilter = 'all';
  categories: string[] = [];

  /* ================= SORT ================= */
  sortField: keyof LostItem = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  /* ================= PAGINATION ================= */
  currentPage = 1;
  itemsPerPage = 10;

  /* ================= SELECTION ================= */
  selectedItems = new Set<string>();
  selectAll = false;

  /* ================= DELETE MODAL ================= */
  showDeleteModal = false;
  itemToDelete: LostItem | null = null;

  /* ================= ADMIN STATS ================= */
  statusCounts = {
    total: 0,
    lost: 0,
    found: 0,
    returned: 0,
    claimed: 0
  };

  private API_BASE = 'http://localhost:3000';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  /* ================= INIT ================= */
  ngOnInit(): void {
    this.loadAdminStats();
    this.loadItems();
  }

  /* ================= REQUIRED BY HTML ================= */
  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onCategoryFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  /* ================= LOAD STATS ================= */
  loadAdminStats(): void {
    this.http.get<any>(`${this.API_BASE}/api/admin/stats`)
      .subscribe({
        next: data => {
          this.statusCounts = {
            total: data.total,
            lost: data.lost,
            found: data.found,
            returned: data.returned,
            claimed: data.claimed
          };
        },
        error: err => console.error('Stats error', err)
      });
  }

  /* ================= LOAD TABLE DATA ================= */
  loadItems(): void {
    this.isLoading = true;

    this.http.get<any[]>(`${this.API_BASE}/api/lost`)
      .subscribe({
        next: data => {
          this.items = data.map(item => ({
            id: item._id,
            title: item.title,
            description: item.description,
            category: item.category,
            location: item.location,
            dateLost: item.dateLost,
            status: item.status,
            contactInfo: item.contactInfo || 'N/A',
            imageUrl: item.photos?.[0]
              ? `${this.API_BASE}/${item.photos[0]}`
              : undefined,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt
          }));

          this.extractCategories();
          this.applyFilters();
          this.isLoading = false;
        },
        error: err => {
          console.error(err);
          this.isLoading = false;
        }
      });
  }

  extractCategories(): void {
    this.categories = Array.from(
      new Set(this.items.map(i => i.category))
    ).sort();
  }

  /* ================= FILTER + SORT ================= */
  applyFilters(): void {
    let data = [...this.items];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      data = data.filter(i =>
        i.title.toLowerCase().includes(term) ||
        i.description.toLowerCase().includes(term) ||
        i.location.toLowerCase().includes(term) ||
        i.contactInfo.toLowerCase().includes(term)
      );
    }

    if (this.statusFilter !== 'all') {
      data = data.filter(i => i.status === this.statusFilter);
    }

    if (this.categoryFilter !== 'all') {
      data = data.filter(i => i.category === this.categoryFilter);
    }

    data.sort((a, b) => {
      const aVal = a[this.sortField];
      const bVal = b[this.sortField];

      const aTime = aVal ? new Date(aVal).getTime() : 0;
      const bTime = bVal ? new Date(bVal).getTime() : 0;

      return this.sortDirection === 'asc'
        ? aTime - bTime
        : bTime - aTime;
    });

    this.filteredItems = data;
    this.currentPage = 1;
    this.selectAll = false;
  }

  sortBy(field: keyof LostItem): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  /* ================= PAGINATION ================= */
  get paginatedItems(): LostItem[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredItems.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredItems.length / this.itemsPerPage);
  }

  get endIndex(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.filteredItems.length);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.selectAll = false;
    }
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  /* ================= SELECTION ================= */
  toggleSelectAll(): void {
    this.selectedItems.clear();
    if (this.selectAll) {
      this.paginatedItems.forEach(i => this.selectedItems.add(i.id));
    }
  }

  toggleItemSelection(id: string): void {
    this.selectedItems.has(id)
      ? this.selectedItems.delete(id)
      : this.selectedItems.add(id);
  }

  isSelected(id: string): boolean {
    return this.selectedItems.has(id);
  }

  /* ================= DELETE ================= */
  confirmDelete(item: LostItem): void {
    this.itemToDelete = item;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.itemToDelete = null;
  }

  deleteItem(): void {
    if (!this.itemToDelete) return;

    this.http.delete(`${this.API_BASE}/api/lost/${this.itemToDelete.id}`)
      .subscribe({
        next: () => {
          this.items = this.items.filter(i => i.id !== this.itemToDelete!.id);
          this.cancelDelete();
          this.applyFilters();
          this.loadAdminStats();
        },
        error: err => console.error(err)
      });
  }

  deleteSelectedItems(): void {
    alert('Bulk delete can be added later');
  }

  /* ================= ACTIONS ================= */
  editItem(id: string): void {
    this.router.navigate(['/lost-found/item', id]);
  }

  viewItemDetails(id: string): void {
    this.router.navigate(['/lost-found/item', id]);
  }

  addNewItem(): void {
    alert('Demo action');
  }

  exportToCSV(): void {
    alert('CSV export coming soon');
  }

  /* ================= HELPERS ================= */
  getStatusColor(status: string): string {
    return {
      lost: 'bg-red-100 text-red-800',
      found: 'bg-green-100 text-green-800',
      returned: 'bg-blue-100 text-blue-800',
      claimed: 'bg-purple-100 text-purple-800'
    }[status] || '';
  }

  getStatusIcon(status: string): string {
    return {
      lost: '❓',
      found: '🔍',
      returned: '✅',
      claimed: '🎉'
    }[status] || '📦';
  }

  formatDate(date?: string): string {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  }

  calculatePercentage(count: number): string {
    return this.statusCounts.total
      ? ((count / this.statusCounts.total) * 100).toFixed(1) + '%'
      : '0%';
  }

  getCurrentDateTime(): string {
    return new Date().toLocaleString();
  }
}
