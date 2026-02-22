import { Component, OnInit, signal } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 class="text-[14px] font-semibold text-slate-800">System Users</h2>
        <span class="text-[11px] font-medium text-slate-400">
          {{ users().length }} Registered
        </span>
      </div>

      <div *ngIf="loading()" class="p-16 flex justify-center">
        <div
          class="w-5 h-5 border-2 border-slate-100 border-t-slate-400 rounded-full animate-spin"
        ></div>
      </div>

      <div *ngIf="!loading()" class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr
              class="text-[11px] font-medium text-slate-400 bg-slate-50/50 border-b border-slate-100"
            >
              <th class="px-8 py-3">Identity</th>
              <th class="px-8 py-3">Email Address</th>
              <th class="px-8 py-3">Joined Date</th>
              <th class="px-8 py-3 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50 text-[13px] text-slate-600">
            <tr *ngFor="let user of users()" class="transition-none hover:bg-slate-50/30">
              <td class="px-8 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400"
                  >
                    {{ user.name.charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="font-medium text-slate-700 capitalize">{{ user.name }}</p>
                    <p class="text-[11px] text-slate-400">{{ user.role }}</p>
                  </div>
                </div>
              </td>
              <td class="px-8 py-4">
                <span class="text-slate-500">{{ user.email }}</span>
              </td>
              <td class="px-8 py-4">
                <span class="text-slate-500">{{ user.createdAt | date: 'mediumDate' }}</span>
              </td>
              <td class="px-8 py-4 text-right">
                <button
                  (click)="deleteUser(user._id)"
                  class="text-[12px] font-medium text-slate-400 hover:text-red-500 transition-none"
                >
                  Remove Account
                </button>
              </td>
            </tr>
            <ng-container *ngIf="users().length === 0 && !loading()">
              <tr>
                <td colspan="4" class="py-12 text-center text-slate-400 italic">No users found.</td>
              </tr>
            </ng-container>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminUsers implements OnInit {
  users = signal<any[]>([]);
  loading = signal(true);

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchUsers() {
    this.loading.set(true);
    this.http
      .get<any[]>('http://localhost:3000/api/admin/users', { withCredentials: true })
      .subscribe({
        next: (data) => {
          this.users.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  deleteUser(id: string) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.'))
      return;
    this.http
      .delete(`http://localhost:3000/api/admin/users/${id}`, { withCredentials: true })
      .subscribe({
        next: () => {
          this.users.update((list) => list.filter((u) => u._id !== id));
        },
      });
  }
}
