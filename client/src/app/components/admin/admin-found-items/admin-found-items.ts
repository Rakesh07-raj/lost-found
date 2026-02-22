import { Component, OnInit, signal } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-found-items',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './admin-found-items.html',
})
export class AdminFoundItems implements OnInit {
  foundItems = signal<any[]>([]);
  loading = signal(true);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.fetchFoundItems();
  }

  fetchFoundItems() {
    this.loading.set(true);
    this.http
      .get<any[]>('http://localhost:3000/api/admin/found-items', { withCredentials: true })
      .subscribe({
        next: (data) => {
          this.foundItems.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  getImage(path: string) {
    if (!path) return '';
    return `http://localhost:3000/${path.replace(/\\/g, '/')}`;
  }

  viewItem(id: string) {
    this.router.navigate(['/lost-found/item', id], { queryParams: { type: 'found' } });
  }

  acceptItem(id: string) {
    this.http
      .patch(
        `http://localhost:3000/api/admin/found-items/${id}/accept`,
        {},
        { withCredentials: true },
      )
      .subscribe(() => {
        this.updateStatus(id, 'accepted');
      });
  }

  rejectItem(id: string) {
    this.http
      .patch(
        `http://localhost:3000/api/admin/found-items/${id}/reject`,
        {},
        { withCredentials: true },
      )
      .subscribe(() => {
        this.updateStatus(id, 'rejected');
      });
  }

  updateStatus(id: string, status: string) {
    this.foundItems.update((items) =>
      items.map((item) => (item._id === id ? { ...item, status } : item)),
    );
  }
}
