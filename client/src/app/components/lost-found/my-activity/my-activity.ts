import { Component, OnInit, effect, signal, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { userStore } from '../../../../store/user.store';

interface Item {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  dateLost?: string;
  dateFound?: string;
  createdAt: string;
  status: string;
  images?: string[];
  userId?: string;
}

@Component({
  selector: 'app-my-activity',
  templateUrl: './my-activity.html',
  styleUrls: ['./my-activity.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, HttpClientModule],
})
export class MyActivity implements OnInit {
  activeTab = signal<'lost' | 'found' | 'history'>('lost');
  myLostItems = signal<Item[]>([]);
  myFoundItems = signal<Item[]>([]);
  myHistoryItems = signal<Item[]>([]);
  loading = signal(true);
  readonly user = userStore;

  lostCount: number = 0;
  foundCount: number = 0;
  historyCount: number = 0;
  totalActivity: number = 0;

  constructor(
    private router: Router,
    private http: HttpClient,
  ) {
    effect(() => {
      const userId = this.user().id;
      if (userId) {
        untracked(() => this.fetchMyItems());
      } else {
        // If no user, we can't be loading activity
        untracked(() => this.loading.set(false));
      }
    });
  }

  ngOnInit() {}

  fetchMyItems() {
    const userId = this.user().id;
    if (!userId) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);

    const lost$ = this.http.get<any[]>(`http://localhost:3000/api/lost/user/${userId}`, {
      withCredentials: true,
    });
    const found$ = this.http.get<any[]>(`http://localhost:3000/api/found/user/${userId}`, {
      withCredentials: true,
    });
    const history$ = this.http.get<any>(`http://localhost:3000/api/user/history`, {
      withCredentials: true,
    });

    forkJoin({ lost: lost$, found: found$, history: history$ }).subscribe({
      next: ({ lost, found, history }) => {
        // Filter out history items from active lists
        this.myLostItems.set(
          lost
            .filter((item) => !['closed', 'found'].includes(item.status))
            .map((item) => this.mapItem(item, 'lost')),
        );
        this.lostCount = this.myLostItems().length;

        this.myFoundItems.set(
          found
            .filter((item) => !['closed', 'claimed'].includes(item.status))
            .map((item) => this.mapItem(item, 'found')),
        );
        this.foundCount = this.myFoundItems().length;

        const combinedHistory = [
          ...(history.lost || []).map((item: any) => this.mapItem(item, 'lost')),
          ...(history.found || []).map((item: any) => this.mapItem(item, 'found')),
        ];
        this.myHistoryItems.set(combinedHistory);
        this.historyCount = combinedHistory.length;

        this.updateTotal();
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Fetch Activity Error:', err);
        this.loading.set(false);
      },
    });
  }

  updateTotal() {
    this.totalActivity = this.lostCount + this.foundCount + this.historyCount;
  }

  mapItem(item: any, type: 'lost' | 'found'): Item {
    const rawImages = item.images;
    const normalizedImages = (rawImages || []).map((img: string) => {
      if (!img) return '';
      return `http://localhost:3000/${img.replace(/\\/g, '/')}`;
    });

    return {
      id: item._id,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      dateLost: item.dateLost,
      dateFound: item.dateFound,
      createdAt: item.createdAt,
      status: item.status || 'pending',
      images: normalizedImages,
      userId: item.userId?._id || item.userId,
    };
  }

  switchTab(tab: 'lost' | 'found' | 'history') {
    this.activeTab.set(tab);
  }

  navigateToDetail(item: Item) {
    let type = this.activeTab() as string;
    if (type === 'history') {
      type = item.dateLost ? 'lost' : 'found';
    }
    this.router.navigate(['/lost-found/item', item.id], {
      queryParams: { type },
    });
  }

  deleteItem(itemId: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this item?')) return;
    const route =
      this.activeTab() === 'history'
        ? this.myHistoryItems().find((i) => i.id === itemId)?.dateLost
          ? 'lost'
          : 'found'
        : this.activeTab();
    this.http
      .delete(`http://localhost:3000/api/${route}/${itemId}`, { withCredentials: true })
      .subscribe({
        next: () => this.fetchMyItems(),
        error: (err) => console.error('Delete failed:', err),
      });
  }

  editItem(itemId: string, event: Event) {
    event.stopPropagation();
    // Navigate to edit page (you can implement this later)
    this.router.navigate(['/submit'], { queryParams: { edit: itemId } });
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      Electronics: 'fas fa-mobile-alt',
      Documents: 'fas fa-file-alt',
      Clothing: 'fas fa-tshirt',
      Accessories: 'fas fa-glasses',
      'Wallets & IDs': 'fas fa-wallet',
      Keys: 'fas fa-key',
      Other: 'fas fa-box',
    };
    return icons[category] || 'fas fa-question-circle';
  }

  formatDate(dateString: string | undefined): string {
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

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      pending: 'Pending Approval',
      rejected: 'Rejected',
      closed: 'Success: Reunited',
      found: 'Verified: Found',
      claimed: 'Verified: Claimed',
    };
    return labels[status] || status;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      accepted: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
      closed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      found: 'bg-blue-100 text-blue-700 border-blue-200',
      claimed: 'bg-blue-100 text-blue-700 border-blue-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  }

  getTabClass(tab: 'lost' | 'found' | 'history'): string {
    if (this.activeTab() !== tab) return 'tab';
    if (tab === 'history') return 'active-tab-found bg-emerald-500 text-white';
    return tab === 'lost' ? 'active-tab-lost' : 'active-tab-found';
  }
}
