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
  dateFound?: string;
  createdAt: string;
  status: string;
  images?: string[];
  userId?: string;
}

@Component({
  selector: 'app-found-items-list',
  standalone: true,
  templateUrl: './found-items-list.html',
  styleUrls: ['./found-items-list.css'],
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
})
export class FoundItemsList implements OnInit {
  allItems: Item[] = [];
  filteredItems: Item[] = [];

  searchQuery = '';
  selectedCategory = '';
  currentUserId = '';

  // ✅ Track claimed items
  claimedItems: Set<string> = new Set();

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
    this.fetchAllFoundItems();
  }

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

  fetchAllFoundItems(): void {
    this.http.get<any[]>('http://localhost:3000/api/found').subscribe({
      next: (data) => {
        // Show items that are open for claiming (not closed, not already in a final state)
        const openStatuses = ['reported', 'accepted', 'available', 'pending'];
        this.allItems = data
          .filter((item) => {
            const itemUserId = item.userId?._id || item.userId;
            return itemUserId !== this.currentUserId && openStatuses.includes(item.status);
          })
          .map((item) => ({
            id: item._id,
            title: item.title,
            description: item.description,
            category: item.category,
            location: item.location,
            dateFound: item.dateFound,
            createdAt: item.createdAt,
            status: item.status,
            images: item.images || [],
            userId: item.userId?._id || item.userId,
          }));

        this.filteredItems = [...this.allItems];
      },
      error: (err) => console.error('Error fetching found items:', err),
    });
  }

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

  // ✅ CLAIM ITEM LOGIC
  claimItem(itemId: string, event: Event): void {
    event.stopPropagation(); // prevent card click
    this.claimedItems.add(itemId);
  }

  navigateToDetail(itemId: string): void {
    this.router.navigate(['/lost-found/item', itemId], { queryParams: { type: 'found' } });
  }

  goBack(): void {
    this.router.navigate(['/lost-found']);
  }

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
