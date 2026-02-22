import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { removeUser, userStore } from '../../../store/user.store';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  readonly userStore = userStore;
  isMenuOpen = false;
  isNotificationsOpen = false;
  notifications = signal<any[]>([]);
  unreadCount = signal(0);

  http = inject(HttpClient);
  router = inject(Router);

  ngOnInit() {
    this.fetchNotifications();
    // Poll for notifications every 30 seconds
    setInterval(() => this.fetchNotifications(), 30000);
  }

  fetchNotifications() {
    if (!this.userStore().id) return;
    this.http
      .get<any[]>('http://localhost:3000/api/notifications', { withCredentials: true })
      .subscribe({
        next: (data) => {
          // Show only unread notifications in the dropdown list
          const unread = data.filter((n) => !n.read);
          this.notifications.set(unread);
          this.unreadCount.set(unread.length);
        },
      });
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    this.isNotificationsOpen = false;
  }

  toggleNotifications() {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    this.isMenuOpen = false;
    if (this.isNotificationsOpen) {
      this.fetchNotifications();
    }
  }

  onNotificationClick(note: any) {
    if (!note.read) {
      this.http
        .patch(
          `http://localhost:3000/api/notifications/${note._id}/read`,
          {},
          { withCredentials: true },
        )
        .subscribe({
          next: () => {
            this.fetchNotifications();
            this.isNotificationsOpen = false;
            this.navigateToItem(note);
          },
        });
    } else {
      this.isNotificationsOpen = false;
      this.navigateToItem(note);
    }
  }

  private navigateToItem(note: any) {
    if (note.relatedItem && note.itemModel) {
      const type = note.itemModel === 'LostItem' ? 'lost' : 'found';
      this.router.navigate(['/lost-found/item', note.relatedItem], {
        queryParams: { type },
      });
    }
  }

  markRead(id: string, event: Event) {
    event.stopPropagation();
    this.http
      .patch(`http://localhost:3000/api/notifications/${id}/read`, {}, { withCredentials: true })
      .subscribe({
        next: () => this.fetchNotifications(),
      });
  }

  isLostFoundActive(): boolean {
    const url = this.router.url;
    return url.startsWith('/lost-found') && !url.includes('my-activity');
  }

  handleLogout() {
    this.http.get('http://localhost:3000/api/user/logout', { withCredentials: true }).subscribe({
      next: () => {
        removeUser();
        this.isMenuOpen = false;
        this.isNotificationsOpen = false;
        this.router.navigate(['/signin']);
      },
      error: (err: any) => {
        console.error('Logout failed', err);
        removeUser();
        this.isMenuOpen = false;
        this.isNotificationsOpen = false;
        this.router.navigate(['/signin']);
      },
    });
  }
}
