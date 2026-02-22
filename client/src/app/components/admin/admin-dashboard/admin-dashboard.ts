import { Component, OnInit, signal } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div>
      <div class="mb-10">
        <h2 class="text-[17px] font-semibold text-slate-800 tracking-tight">System Statistics</h2>
        <p class="text-[12px] text-slate-400 font-medium">Platform overview and activity metrics</p>
      </div>

      <div *ngIf="!loading()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="p-6 bg-white border border-slate-200 rounded-2xl">
          <p class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Lost Items
          </p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-[22px] font-bold text-slate-800">{{ stats().totalLost }}</h3>
            <span class="text-[10px] text-slate-300 font-medium">reports</span>
          </div>
        </div>

        <div class="p-6 bg-white border border-slate-200 rounded-2xl">
          <p class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Found Items
          </p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-[22px] font-bold text-slate-800">{{ stats().totalFound }}</h3>
            <span class="text-[10px] text-slate-300 font-medium">entries</span>
          </div>
        </div>

        <div class="p-6 bg-white border border-slate-200 rounded-2xl">
          <p class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Resolved
          </p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-[22px] font-bold text-slate-800">{{ stats().resolvedCases }}</h3>
            <span class="text-[10px] text-slate-300 font-medium">cases</span>
          </div>
        </div>

        <div class="p-6 bg-white border border-slate-200 rounded-2xl">
          <p class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Total Users
          </p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-[22px] font-bold text-slate-800">{{ stats().totalUsers }}</h3>
            <span class="text-[10px] text-slate-300 font-medium">members</span>
          </div>
        </div>
      </div>

      <div *ngIf="loading()" class="py-20 flex justify-center">
        <div
          class="w-5 h-5 border-2 border-slate-100 border-t-slate-400 rounded-full animate-spin"
        ></div>
      </div>
    </div>
  `,
})
export class AdminDashboard implements OnInit {
  stats = signal({
    totalLost: 0,
    totalFound: 0,
    totalUsers: 0,
    resolvedCases: 0,
  });
  loading = signal(true);

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchStats();
  }

  fetchStats() {
    this.loading.set(true);
    this.http
      .get<any>('http://localhost:3000/api/admin/stats', { withCredentials: true })
      .subscribe({
        next: (data) => {
          this.stats.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
