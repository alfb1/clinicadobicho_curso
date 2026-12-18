import { Component, OnInit, inject } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports:[IonContent, IonHeader,IonToolbar, IonTitle, IonButton]
})


export class HomePage implements OnInit{
  usuario:string="";
  private api: ApiService;
  private router: Router;
  private loadingCtrl: LoadingController;
  private authService: AuthService;

  constructor() {
    this.api = inject(ApiService);
    this.router= inject(Router);
    this.loadingCtrl = inject(LoadingController);
    this.authService = inject(AuthService);
  }

  async ngOnInit(){
    this.usuario = await this.authService.getUserProfile();
    console.log(this.usuario)

    //
    const loading = await this.loadingCtrl.create({
      spinner: 'circles',
      message:'Entrando.',
      translucent: true,
      backdropDismiss: false,
      animated:true,
      duration:3000
    });
  }

  async login(){
    // Cria e exibe o loading
    const loading = await this.loadingCtrl.create({
                            message:'Entrando...', 
                            spinner:'crescent',
                            backdropDismiss:false
                          });

  }

  async logout(){
    await this.authService.logout();
    console.log('Logout chamado.');
  }
}
