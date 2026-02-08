import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-lost-item-detail',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './lost-item-detail.html',
  styleUrls: ['./lost-item-detail.css']
})
export class LostItemDetail implements OnInit {

  item: any = null;
  isLoading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'Invalid item ID';
      this.isLoading = false;
      return;
    }

    this.fetchItem(id);
  }

  fetchItem(id: string) {
    this.http
      .get(`http://localhost:3000/api/lost/${id}`, { withCredentials: true })
      .subscribe({
        next: (data) => {
          this.item = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.error = 'Item not found';
          this.isLoading = false;
        }
      });
  }

  getImage(photo?: string) {
    return photo ? `http://localhost:3000/${photo}` : null;
  }

  goBack() {
    this.router.navigate(['/lost-found/lost']);
  }
}
