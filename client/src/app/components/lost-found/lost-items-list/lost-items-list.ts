import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface Item {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  dateLost?: string;
  createdAt: string;
  status: string;
  images?: string[];
  userId?: string;
}

@Component({
  selector: 'app-lost-items-list',
  standalone: true,
  templateUrl: './lost-items-list.html',
  styleUrls: ['./lost-items-list.css'],
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
})
export class LostItemsList implements OnInit {
  allItems: Item[] = [];
  filteredItems: Item[] = [];

  searchQuery = '';
  selectedCategory = '';
  currentUserId = '';

  categories: string[] = [
    'Electronics',
    'Wallets & IDs',
    'Documents',
    'Clothing',
    'Accessories',
    'Keys',
    'Other',
  ];

  constructor(
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit(): void {
    this.getCurrentUser();
    this.fetchAllLostItems();
  }

  // ---------------------------
  // Get logged-in user
  // ---------------------------
  getCurrentUser(): void {
    const userStr = localStorage.getItem('user');

    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      this.currentUserId = user.id || user._id || '';
    } catch {
      console.error('Invalid user data in localStorage');
    }
  }

  // ---------------------------
  // Fetch all lost items
  // ---------------------------
  fetchAllLostItems(): void {
    this.http
      .get<any[]>('http://localhost:3000/api/lost', {
        withCredentials: true,
      })
      .subscribe({
        next: (data) => {
          this.allItems = data
            .filter((item) => item.status !== 'closed')
            .map((item) => ({
              id: item._id, // IMPORTANT
              title: item.title,
              description: item.description,
              category: item.category,
              location: item.location,
              dateLost: item.dateLost,
              createdAt: item.createdAt,
              status: item.status,
              images: item.images,
              userId: item.userId?._id || item.userId,
            }));

          this.filteredItems = [...this.allItems];
        },
        error: (err) => {
          console.error('Error fetching lost items:', err);
        },
      });
  }

  // ---------------------------
  // Filters
  // ---------------------------
  applyFilters(): void {
    let filtered = [...this.allItems];

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query),
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter((item) => item.category === this.selectedCategory);
    }

    this.filteredItems = filtered;
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.filteredItems = [...this.allItems];
  }

  // ---------------------------
  // Navigation
  // ---------------------------
  navigateToDetail(itemId: string): void {
    this.router.navigate(['/lost-found/item', itemId], { queryParams: { type: 'lost' } });
  }

  goBack(): void {
    this.router.navigate(['/lost-found']);
  }

  // ---------------------------
  // Helpers
  // ---------------------------
  formatDate(dateString?: string): string {
    if (!dateString) return 'N/A';

    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
  }
}
