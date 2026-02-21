import { Component } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';

import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';

import { NgxSonnerToaster } from 'ngx-sonner';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  imports: [
    RouterOutlet,
    Navbar,
    Footer,
    NgxSonnerToaster
  ]
})
export class App {

  currentUrl: string = '';
  loading: boolean = false;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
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

    return (
      url.startsWith('/signin') ||
      url.startsWith('/signup') ||
      url.startsWith('/admin')
    );
  }
}