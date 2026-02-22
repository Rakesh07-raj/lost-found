import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { userStore } from '../../../store/user.store';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  template: `
    <div class="min-h-screen bg-gray-50 pt-32 pb-12 px-4 sm:px-6 lg:px-8 relative">
      <!-- Back Button -->
      <button
        (click)="goBack()"
        class="absolute top-20 left-4 md:left-8 flex items-center gap-2 text-gray-600 hover:text-primary transition-colors cursor-pointer"
      >
        <i class="fas fa-arrow-left"></i>
        <span>Back</span>
      </button>

      <div class="max-w-7xl mx-auto space-y-8">
        <!-- Profile Header Card -->
        <div
          class="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 relative group"
        >
          <div
            class="absolute inset-0 bg-linear-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          ></div>

          <!-- Decorative Background -->
          <div
            class="h-40 bg-linear-to-r from-primary via-primary-light to-secondary relative overflow-hidden"
          >
            <div class="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
            <div
              class="absolute -bottom-10 -right-10 w-64 h-64 bg-white/20 rounded-full blur-3xl"
            ></div>
            <div class="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          </div>

          <div class="px-8 pb-8 relative">
            <div class="flex flex-col md:flex-row items-end md:items-center gap-6 -mt-16">
              <!-- Avatar -->
              <div
                class="w-32 h-32 rounded-3xl rotate-3 border-4 border-white bg-surface shadow-2xl overflow-hidden flex items-center justify-center shrink-0 group-hover:rotate-0 transition-transform duration-500"
              >
                <span class="text-5xl font-bold text-primary">{{
                  userStore().name.charAt(0).toUpperCase()
                }}</span>
              </div>

              <!-- Info -->
              <div class="flex-1 pb-2">
                <h1
                  class="text-3xl font-bold text-gray-900 group-hover:text-primary transition-colors"
                >
                  {{ userStore().name }}
                </h1>
                <div class="flex items-center gap-3 mt-1">
                  <p
                    class="text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    <i class="fas fa-user-shield text-xs"></i>
                    {{ userStore().role || 'Student' }}
                  </p>
                  <span class="text-gray-300">|</span>
                  <p class="text-gray-500 text-sm flex items-center gap-2">
                    <i class="fas fa-envelope text-xs"></i>
                    {{ userStore().email }}
                  </p>
                </div>
              </div>

              <div class="mb-4 md:mb-0">
                <span
                  class="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm border border-green-200 flex items-center gap-2"
                >
                  <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Notification Center -->
        <div class="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
          <div class="flex items-center justify-between mb-8">
            <h3 class="text-xl font-bold text-gray-900 flex items-center gap-3">
              <i class="fas fa-bell text-yellow-500"></i>
              Notifications Center
            </h3>
            <span
              class="text-xs font-bold text-gray-400 bg-gray-50 px-3 py-1 rounded-full uppercase tracking-widest"
              >Recent Activity</span
            >
          </div>

          <div *ngIf="notifications().length === 0" class="py-12 text-center">
            <div
              class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <i class="fas fa-inbox text-gray-300 text-2xl"></i>
            </div>
            <p class="text-gray-400 font-medium">No new notifications</p>
          </div>

          <div class="space-y-4">
            <div
              *ngFor="let note of notifications()"
              [class.opacity-60]="note.read"
              class="flex items-start gap-4 p-5 rounded-2xl border transition-all duration-300 hover:shadow-md cursor-pointer"
              [class.bg-green-50]="note.type === 'success' && !note.read"
              [class.border-green-100]="note.type === 'success'"
              [class.bg-white]="note.read"
              [class.border-gray-100]="note.read"
              (click)="markRead(note._id)"
            >
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                [class.bg-green-500]="note.type === 'success'"
                [class.text-white]="note.type === 'success'"
                [class.bg-gray-100]="note.read"
                [class.text-gray-400]="note.read"
              >
                <i
                  class="fas"
                  [class.fa-check-circle]="note.type === 'success'"
                  [class.fa-info-circle]="note.type !== 'success'"
                ></i>
              </div>

              <div class="flex-1">
                <div class="flex items-center justify-between mb-1">
                  <h4 class="font-bold text-gray-900">{{ note.title }}</h4>
                  <span class="text-[11px] font-medium text-gray-400">{{
                    formatTime(note.createdAt)
                  }}</span>
                </div>
                <p class="text-sm text-gray-600 leading-relaxed">{{ note.message }}</p>
              </div>

              <div *ngIf="!note.read" class="w-2 h-2 bg-primary rounded-full mt-2"></div>
            </div>
          </div>
        </div>

        <!-- Identity Details -->
        <div class="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
          <h3 class="text-xl font-bold text-gray-900 mb-8 flex items-center gap-3">
            <i class="fas fa-id-card text-secondary"></i>
            Account Identity
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              class="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <span class="text-sm font-semibold text-gray-500 uppercase tracking-wider"
                >System ID</span
              >
              <span class="text-sm font-mono font-bold text-primary">{{ userStore().id }}</span>
            </div>
            <div
              class="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100"
            >
              <span class="text-sm font-semibold text-gray-500 uppercase tracking-wider"
                >Verified Since</span
              >
              <span class="text-sm font-bold text-gray-700">February 2026</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: ``,
})
export class Profile implements OnInit {
  readonly userStore = userStore;
  private location = inject(Location);
  private http = inject(HttpClient);

  notifications = signal<any[]>([]);

  ngOnInit() {
    this.fetchNotifications();
  }

  fetchNotifications() {
    this.http
      .get<any[]>('http://localhost:3000/api/notifications', { withCredentials: true })
      .subscribe((data) => this.notifications.set(data));
  }

  markRead(id: string) {
    this.http
      .patch(`http://localhost:3000/api/notifications/${id}/read`, {}, { withCredentials: true })
      .subscribe(() => {
        this.notifications.update((notes) =>
          notes.map((n) => (n._id === id ? { ...n, read: true } : n)),
        );
      });
  }

  goBack() {
    this.location.back();
  }

  formatTime(date: string) {
    const d = new Date(date);
    return (
      d.toLocaleDateString() +
      ' ' +
      d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
  }
}
