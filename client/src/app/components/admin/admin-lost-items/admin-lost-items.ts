import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-lost-items',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-lost-items.html',
})
export class AdminLostItems implements OnInit {

  lostItems: any[] = [];
  loading = true;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchLostItems();
  }

  fetchLostItems() {
    this.http.get<any[]>(
      'http://localhost:3000/api/admin/lost-items',
      { withCredentials: true }
    ).subscribe({
      next: (data) => {
        this.lostItems = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  viewItem(id: string) {
    this.router.navigate(['/lost-found/item', id]);
  }

  deleteItem(id: string) {
    const confirmDelete = confirm('Are you sure you want to delete this lost item?');
    if (!confirmDelete) return;

    this.http.delete(
      `http://localhost:3000/api/admin/lost-items/${id}`,
      { withCredentials: true }
    ).subscribe({
      next: () => {
        this.lostItems = this.lostItems.filter(item => item._id !== id);
      }
    });
  }
}
