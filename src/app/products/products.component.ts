import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalDismissReasons, NgbModal, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';
import { Product } from './product';
import { Categories } from '../categories/category';
import { environment } from 'src/environments/environment';



@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, NgbNavModule, ReactiveFormsModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css']
})
export class ProductsComponent implements OnInit {
  categories:Categories []=[]
  products: Product[] = [];
  _frmGroup: FormGroup;
  _SelectedId: number = 0;

  constructor(fb: FormBuilder, private http: HttpClient, private modalService: NgbModal, private auth: AuthService) {
    this._frmGroup = fb.group({
      productName: ['', Validators.required],
      categoryId: ['', Validators.required],
      price: ['', Validators.required],
      quantityInStock: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.http.get<Categories[]>(environment.apiUrl+'Categories').subscribe({
            next: (response) => {
              this.categories= response;
            },
            error: (err) => {
              console.error('Failed to load categories', err);
            }
          });
  }

  onTabChange(event: any) {
    if (event.nextId === 2) {
      this.fetchDesignations();
    }
  }

  fetchDesignations() {
    this.http.get<Product[]>(environment.apiUrl+'Products').subscribe({
      next: (response) => {
        this.products = response;
      },
      error: (err) => {
        console.error('Failed to load Products', err);
      }
    });
  }

  //save Product

  save() {
    this.http.post(environment.apiUrl+'Products', this._frmGroup.value)
      .subscribe({
        next: (data) => {
          // alert('a')
          this._frmGroup.reset();
          Swal.fire({
            title: "Product Added Successfully",
            showConfirmButton: false,
            timer: 1000,
            icon: "success"
          });
        }, error: (error) => {
          console.log(error)

          if (error.status == 401) {
            this.auth.logout()
          }
          // alert('b')
        }
      })
  }


  closeResult = '';

  active = 1;

  //Modal
  openmodal(content: any, id: number) {
    this._SelectedId = id;
    this.http.get<Product>(environment.apiUrl+`Products/${id}`).subscribe({
      next: (data) => {
        this._frmGroup.patchValue({

          productName: data.productName,
          categoryName: data.category.categoryName,
          categoryId: data.categoryId,
          price: data.price,
          quantityInStock: data.quantityInStock

        });
      }
    });
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  //Modal

  update() {
    this.http.put(environment.apiUrl+`Products/${this._SelectedId}`, this._frmGroup.value).subscribe({
      next: () => {
        Swal.fire({
          title: "Updated Successfully",
          icon: "success",
          timer: 1000,
          showConfirmButton: false
        });
        this._frmGroup.reset();
        this._SelectedId = 0;
        this.fetchDesignations();
        this.modalService.dismissAll();
      },
      error: (error) => {
        console.error('Update failed', error);
        if (error.status === 401) {
          this.auth.logout();
        }
      }
    });
  }

  edit(id: number, content: any) {
    this._SelectedId = id;
    this.http.get<Product>(environment.apiUrl+`Products/${id}`).subscribe({
      next: (data) => {
        console.log(data);
        this._frmGroup.patchValue({
          productName: data.productName,
          categoryId: data.category.categoryName,
          price: data.price,
          quantityInStock: data.quantityInStock
        });
        this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
      },
      error: (error) => {
        console.error('Failed to fetch data for edit', error);
      }
    });
  }


}
