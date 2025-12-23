import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgbModal, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../services/auth.service';
import { environment } from 'src/environments/environment';
import { Product } from '../products/product';
@Component({
  selector: 'home',
  standalone: true,
  imports: [CommonModule,NgbNavModule, ReactiveFormsModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  totalPurchaseAmount = 0;
  totalSaleAmount = 0;
 products: Product[] = [];


  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any>(environment.apiUrl+'dashboard/summary')
      .subscribe(data => {
        this.totalPurchaseAmount = data.totalPurchaseAmount;
        this.totalSaleAmount = data.totalSaleAmount;
      });

        this.http.get<Product[]>(environment.apiUrl+'Products').subscribe({
      next: (response) => {
        this.products = response;
      },
      error: (err) => {
        console.error('Failed to load Products', err);
      }
    });
  }
}
