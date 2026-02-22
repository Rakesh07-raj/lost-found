import { Component, OnInit, signal } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-lost-items',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './admin-lost-items.html',
})
export class AdminLostItems implements OnInit {
  lostItems = signal<any[]>([]);
  loading = signal(true);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.fetchLostItems();
  }

  fetchLostItems() {
    this.loading.set(true);
    this.http
      .get<any[]>('http://localhost:3000/api/admin/lost-items', { withCredentials: true })
      .subscribe({
        next: (data) => {
          this.lostItems.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  getImage(path: string) {
    if (!path) return '';
    return `http://localhost:3000/${path.replace(/\\/g, '/')}`;
  }

  viewItem(id: string) {
    this.router.navigate(['/lost-found/item', id], { queryParams: { type: 'lost' } });
  }

  deleteItem(id: string) {
    if (!confirm('Are you sure you want to delete this lost item?')) return;

    this.http
      .delete(`http://localhost:3000/api/admin/lost-items/${id}`, { withCredentials: true })
      .subscribe({
        next: () => {
          this.lostItems.update((items) => items.filter((item) => item._id !== id));
        },
      });
  }

  acceptItem(id: string) {
    this.http
      .patch(
        `http://localhost:3000/api/admin/lost-items/${id}/accept`,
        {},
        { withCredentials: true },
      )
      .subscribe({
        next: () => this.fetchLostItems(),
      });
  }

  rejectItem(id: string) {
    if (!confirm('Reject this recovery report?')) return;
    this.http
      .patch(
        `http://localhost:3000/api/admin/lost-items/${id}/reject`,
        {},
        { withCredentials: true },
      )
      .subscribe({
        next: () => this.fetchLostItems(),
      });
  }
}
