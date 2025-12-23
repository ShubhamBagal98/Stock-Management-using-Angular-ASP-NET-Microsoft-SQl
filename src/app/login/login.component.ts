import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  _frmGroup: FormGroup;
  autherror="";
  username= '';
  password= '';
  constructor(fb: FormBuilder, private http: HttpClient,private authService: AuthService) {
    this._frmGroup = fb.group({
    username:['',Validators.required],
    password:['',Validators.required]
    });
  
  }
  login(){
    this.authService.login(this._frmGroup.value).subscribe({
      next: (res) => {
        this.authService.setToken(res.token);
        
      },
      error: (err) => {
          console.log(err);
          if(err.error.status === 404)
          {
              this.autherror='Invalid Username Or Pasword!'
          }
        }
    });
  }}



