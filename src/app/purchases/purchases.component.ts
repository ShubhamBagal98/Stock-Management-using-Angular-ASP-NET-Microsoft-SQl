import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ModalDismissReasons, NgbModal, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../services/auth.service';
import { Product } from '../products/product';
import { Supplier } from '../suppliers/supplier';
import Swal from 'sweetalert2';
import { Purchase } from './purchase';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [CommonModule, NgbNavModule, ReactiveFormsModule, FormsModule],
  templateUrl: './purchases.component.html',
  styleUrls: ['./purchases.component.css']
})
export class PurchasesComponent implements OnInit {


    products: Product[] = [];
    purchases: Purchase[] = [];
    suppliers: Supplier[] = [];
      _frmGroup: FormGroup;
      _SelectedId: number = 0;
    total: number = 0;  
       constructor(fb: FormBuilder, private http: HttpClient, private modalService: NgbModal, private auth: AuthService) {
         const today = new Date().toISOString().split('T')[0];
          this._frmGroup = fb.group({
            productId: ['', Validators.required],
            supplierId: ['', Validators.required],
            productName: ['', Validators.required],
            supplierName: ['', Validators.required],
            purchaseDate: [today, Validators.required],
            quantity: ['', Validators.required],
            unitPrice: ['', Validators.required],
           
          });
        }
      calculateTotal() {
         if(this._frmGroup.get('quantity')?.valid || this._frmGroup.get('unitPrice')?.valid) {
            this.total = 0;
         }

    if(this._frmGroup.get('quantity')?.valid && this._frmGroup.get('unitPrice')?.valid) {
    const quantity = this._frmGroup.get('quantity')?.value;
    const unitPrice = this._frmGroup.get('unitPrice')?.value;
     this.total = quantity * unitPrice;
    
    }
}
        ngOnInit(): void {
        this.http.get<Product[]>(environment.apiUrl+'Products').subscribe({
        next: (response) => {
          this.products = response;
        },
        error: (err) => {
          console.error('Failed to load products', err);
        }
      });

        this.http.get<Supplier[]>(environment.apiUrl+'Suppliers').subscribe({
        next: (response) => {
          this.suppliers = response;
        },
        error: (err) => {
          console.error('Failed to load suppliers', err);
        }
      });
        }
      
        onTabChange(event: any) {
          if (event.nextId === 2) {
            this.fetchDesignations();
          }
        }
      
        fetchDesignations() {
          this.http.get<Purchase[]>(environment.apiUrl+'Purchases').subscribe({
            next: (response) => {
              this.purchases = response;
            },
            error: (err) => {
              console.error('Failed to load Products', err);
            }
          });
        }
      
        //save Product
      
        save() {
          this.http.post(environment.apiUrl+'Purchases', this._frmGroup.value)
            .subscribe({
              next: (data) => {
                // alert('a')
              
                this._frmGroup.reset(
                     this.total = 0
                );
                Swal.fire({
                  title: "Successfull",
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
          this.http.get<Purchase>(environment.apiUrl+`Purchases/${id}`).subscribe({
            next: (data) => {
              this._frmGroup.patchValue({
      
                productName: data.product.productName,
                productId: data.productId,
                supplierId: data.supplierId,
                supplierName: data.supplier.supplierName,
                purchaseDate: data.purchaseDate,
                quantity: data.quantity,
                unitPrice: data.unitPrice,
                total :data.total
                
      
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
          this.http.put(environment.apiUrl+`Purchases/${this._SelectedId}`, this._frmGroup.value).subscribe({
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
          this.http.get<Purchase>(environment.apiUrl+`Purchases/${id}`).subscribe({
            next: (data) => {
              console.log(data);
              this._frmGroup.patchValue({
                productId: data.productId,
                supplierId: data.supplierId,
                purchaseDate: data.purchaseDate,
                quantity: data.quantity,
                unitPrice: data.unitPrice,
              });
              this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
            },
            error: (error) => {
              console.error('Failed to fetch data for edit', error);
            }
          });
        }
      
  
        deleteSale(id: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won’t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(environment.apiUrl+`Purchases/${id}`).subscribe({
          next: () => {
            Swal.fire({
              title: 'Deleted!',
              text: 'Sale record has been deleted.',
              icon: 'success',
              timer: 1000,
              showConfirmButton: false
            });
  
            // Optionally refresh the list
            this.fetchDesignations();
          },
          error: (error) => {
            console.error('Delete failed', error);
            if (error.status === 401) {
              this.auth.logout();
            }
          }
        });
      }
    });
  }
  
}
