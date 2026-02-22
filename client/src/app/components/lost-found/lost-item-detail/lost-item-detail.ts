import { Action } from 'rxjs/internal/scheduler/Action';
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { userStore } from '../../../../store/user.store';

@Component({
  selector: 'app-lost-item-detail',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './lost-item-detail.html',
  styleUrls: ['./lost-item-detail.css'],
})
export class LostItemDetail implements OnInit {
  item: any = null;
  isLoading = signal(true);
  selectedImage = signal<string | null>(null);
  error: string | null = null;
  readonly user = userStore;

  isOwner(): boolean {
    if (!this.item || !this.user().id) return false;
    // Check if item.userId is an object (populated) or a string
    const ownerId = typeof this.item.userId === 'object' ? this.item.userId._id : this.item.userId;
    return ownerId === this.user().id;
  }

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private location: Location,
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.queryParamMap.get('type') || 'lost';

    if (!id) {
      this.error = 'Invalid item ID';
      this.isLoading.set(false);
      return;
    }

    this.fetchItem(id, type);
  }

  fetchItem(id: string, type: string) {
    this.http.get(`http://localhost:3000/api/${type}/${id}`, { withCredentials: true }).subscribe({
      next: (data: any) => {
        console.log('Item data:', data);
        this.item = data;

        // All items now use 'images' field
        this.item.displayImages = data.images || [];

        if (this.item.displayImages.length > 0) {
          this.selectedImage.set(this.item.displayImages[0]);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error = 'Item not found';
        this.isLoading.set(false);
      },
    });
  }

  selectImage(img: string) {
    this.selectedImage.set(img);
  }

  getImage(photo?: string) {
    if (!photo) return null;
    const normalizedPath = photo.replace(/\\/g, '/');
    return `http://localhost:3000/${normalizedPath}`;
  }

  isLostPost(): boolean {
    const type = this.route.snapshot.queryParamMap.get('type');
    if (type) return type === 'lost';
    // Fallback if URL param is missing
    return this.item && !!this.item.dateLost;
  }

  // Case 1: Active user found the lost thing
  reportFound() {
    if (!confirm('Are you reporting that you have found this item?')) return;
    this.isLoading.set(true);
    this.http
      .patch(
        `http://localhost:3000/api/lost/${this.item._id}/verify-found`,
        {},
        { withCredentials: true },
      )
      .subscribe({
        next: () => {
          alert('Reported! The owner will be notified.');
          this.fetchItem(this.item._id, 'lost');
        },
        error: (err) => {
          this.isLoading.set(false);
          alert(err.error?.message || err.error?.msg || 'Failed to report. Please try again.');
        },
      });
  }

  // Case 2: Active user owns the found thing
  claimItem() {
    if (!confirm('Are you claiming that this found item belongs to you?')) return;
    this.isLoading.set(true);
    this.http
      .patch(
        `http://localhost:3000/api/found/${this.item._id}/claim`,
        {},
        { withCredentials: true },
      )
      .subscribe({
        next: () => {
          alert('Claim submitted! Admin will verify and contact you.');
          this.fetchItem(this.item._id, 'found');
        },
        error: (err) => {
          this.isLoading.set(false);
          alert(
            err.error?.message || err.error?.msg || 'Failed to submit claim. Please try again.',
          );
        },
      });
  }

  goBack() {
    this.location.back();
  }
}
