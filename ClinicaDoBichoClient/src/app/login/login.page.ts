import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { Storage } from '@ionic/storage-angular';
import { IonContent, IonItem, IonLabel, IonInput,
         IonButton, IonGrid,
         IonIcon, IonCol, IonRow, ToastController  } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { personOutline, lockClosedOutline, warningOutline } from 'ionicons/icons';

import { LoadingController } from '@ionic/angular';


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports:[CommonModule, ReactiveFormsModule, IonInput, IonButton, IonItem, IonLabel, 
           IonContent, 
           IonIcon, IonCol, IonRow, IonGrid,],
  //providers: [
  //  Storage,
  //],
})

export class LoginPage implements OnInit {
  private storage:Storage = inject(Storage)
  //private authService:AuthService = inject(AuthService);

  formLogin = new FormGroup({
    username : new FormControl('', [ Validators.required, Validators.minLength(4)]),
    password : new FormControl('', [ Validators.required, Validators.minLength(4)])
  })

  get username(){
    return this.formLogin.get('username');
  }

  get password(){
    return this.formLogin.get('password');
  }

  hasError():boolean{
    const error =  (this.formLogin.invalid && (this.formLogin.touched || this.formLogin.dirty))
    return error;
  }

  constructor(
    private authService:AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toast: ToastController
  ) { 
    addIcons({personOutline, lockClosedOutline, warningOutline})
   }

  ngOnInit() {
    this.storage.create();
  }


  async login(){
    const loading = await this.loadingCtrl.create({
                              message: 'Entrando...',
                              spinner: 'crescent',
                              backdropDismiss: false
                              });

    await loading.present();

    const username = this.formLogin.value.username || '';
    const password = this.formLogin.value.password || ''; 

    this.authService.login( username, password )
            .subscribe({      
              next : async response =>{
                if (response && response.access){
                      await this.authService.setTokens(
                        response.access,
                        response.refresh
                      );
                      console.log('[Login Page] Navegando para /tabs/inicio.');
                      this.router.navigate(['/tabs/inicio']);
                    }            
                },
              error : err=>{
                              console.error("Erro no login : ", err);
                              this.presentToast("Usuário ou senha inválidos!");
              }
          })

    await loading.dismiss() // esconde o loading
    
  }

  async presentToast(message:string) {
    const toast = await this.toast.create({
      message: message,
      duration: 1500,
      icon: warningOutline,
      position: 'middle',
    });

    await toast.present();
  }

            

}
