import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-found-items',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-found-items.html'
})
export class AdminFoundItems implements OnInit {

  foundItems: any[] = [];
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any[]>(
      'http://localhost:3000/api/admin/found-items',
      { withCredentials: true }
    ).subscribe({
      next: data => {
        this.foundItems = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  acceptItem(id: string) {
    this.http.patch(
      `http://localhost:3000/api/admin/found-items/${id}/accept`,
      {},
      { withCredentials: true }
    ).subscribe(() => {
      this.updateStatus(id, 'accepted');
    });
  }

  rejectItem(id: string) {
    this.http.patch(
      `http://localhost:3000/api/admin/found-items/${id}/reject`,
      {},
      { withCredentials: true }
    ).subscribe(() => {
      this.updateStatus(id, 'rejected');
    });
  }

  updateStatus(id: string, status: string) {
    this.foundItems = this.foundItems.map(item =>
      item._id === id ? { ...item, status } : item
    );
  }
}
