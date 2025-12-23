import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalDismissReasons, NgbModal, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';
import { Categories } from './category';
import { environment } from 'src/environments/environment';




@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule,NgbNavModule, ReactiveFormsModule,FormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit{
  
    categories:Categories []=[]
    _frmGroup: FormGroup;
   _SelectedId: number = 0;
   constructor(fb: FormBuilder, private http: HttpClient, private modalService: NgbModal, private auth: AuthService) {
      this._frmGroup = fb.group({
       CategoryName: ['',Validators.required]
      });
    }
  
  ngOnInit(): void {
   
  }

  onTabChange(event: any) {
      if (event.nextId === 2) {
        this.fetchDesignations();
      }
    }
  
    fetchDesignations() {
      this.http.get<Categories[]>(environment.apiUrl+'Categories').subscribe({
        next: (response) => {
          this.categories= response;
        },
        error: (err) => {
          console.error('Failed to load department', err);
        }
      });
    }
  
  
    //save department
  
    save() {
      this.http.post(environment.apiUrl+'Categories', this._frmGroup.value)
        .subscribe({
          next: (data) => {
            // alert('a')
            this._frmGroup.reset();
            Swal.fire({
              title: "Category Added Successfully",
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
    openmodal(content: any,id: number) {
      this._SelectedId = id;
      this.http.get<Categories>(environment.apiUrl+`Categories/${id}`).subscribe({
        next: (data) => { 
          this._frmGroup.patchValue({
            CategoryName: data.categoryName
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
        this.http.put(environment.apiUrl+`Categories/${this._SelectedId}`, this._frmGroup.value).subscribe({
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
        this.http.get<Categories>(environment.apiUrl+`Categories/${id}`).subscribe({
          next: (data) => {
            this._frmGroup.patchValue({
             CategoryName: data.categoryName
            });
            this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' });
          },
          error: (error) => {
            console.error('Failed to fetch data for edit', error);
          }
        });
      }
  

}
