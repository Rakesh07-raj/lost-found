import { Component, OnInit, signal } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { userStore, removeUser } from '../../../store/user.store';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, HttpClientModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class Admin implements OnInit {
  today = signal<string>(new Date().toDateString());
  readonly user = userStore;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const u = this.user();
    if (!u.id || u.role !== 'admin') {
      this.router.navigate(['/signin']);
    }
  }

  handleLogout() {
    removeUser();
    this.router.navigate(['/signin']);
  }
}
