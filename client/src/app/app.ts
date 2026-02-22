import { Component, OnInit, inject } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { addUser, removeUser } from '../store/user.store';

import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';
import { Chatbot } from './components/chatbot/chatbot';

import { NgxSonnerToaster } from 'ngx-sonner';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  imports: [RouterOutlet, Navbar, Footer, HttpClientModule, NgxSonnerToaster, Chatbot],
})
export class App implements OnInit {
  currentUrl: string = '';
  loading: boolean = false;
  http = inject(HttpClient);
  router = inject(Router);

  ngOnInit() {
    this.checkSession();
  }

  checkSession() {
    this.http.get<any>('http://localhost:3000/api/user/me', { withCredentials: true }).subscribe({
      next: (res) => {
        if (res && res.user) {
          addUser({
            id: res.user._id,
            name: res.user.name,
            email: res.user.email,
            role: res.user.role,
          });
        }
      },
      error: (err) => {
        console.warn('Session check failed:', err);
        removeUser();
      },
    });
  }

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentUrl = event.urlAfterRedirects;
      });
  }

  isLoading(): boolean {
    return this.loading;
  }

  // 🔥 Hide Navbar & Footer on signin, signup and admin
  isAuthPage(): boolean {
    const url = this.currentUrl.toLowerCase();

    return url.startsWith('/signin') || url.startsWith('/signup') || url.startsWith('/admin');
  }
}
