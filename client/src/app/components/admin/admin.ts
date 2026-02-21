import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router  , RouterModule} from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule , RouterModule],
  templateUrl: './admin.html',
})
export class Admin implements OnInit {

  today: string = new Date().toDateString();

  stats = {
    totalLost: 0,
    totalFound: 0,
    totalUsers: 0,
    resolvedCases: 0,
  };

  loading = true;

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef   // ✅ IMPORTANT
  ) {}

  ngOnInit(): void {

    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/signin']);
      return;
    }

    const user = JSON.parse(storedUser);

    if (user.role !== 'admin') {
      this.router.navigate(['/']);
      return;
    }

    this.loadStats();
  }

  loadStats() {
    this.http
      .get<any>('http://localhost:3000/api/admin/stats', {
        withCredentials: true,
      })
      .subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;

          // ✅ Tell Angular to re-check the view safely
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load stats', err);
          this.loading = false;

          if (err.status === 401) {
            localStorage.clear();
            this.router.navigate(['/signin']);
          }
        },
      });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/signin']);
  }
}
