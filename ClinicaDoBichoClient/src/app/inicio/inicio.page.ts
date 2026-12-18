import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { IonGrid, IonCol, IonRow } from '@ionic/angular';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { ResumoConsulta } from '../models/ResumoConsulta.model';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
             CommonModule, IonContent, IonHeader, IonTitle, IonToolbar,
             IonCard, IonCardHeader, IonCardTitle, IonCardContent,
             IonGrid, IonCol, IonRow,
         ]
})

export class InicioPage implements OnInit {
  userName = signal<string>('');
  private authService:AuthService = inject(AuthService);
  private apiService:ApiService = inject(ApiService);
  resumoConsulta = signal<ResumoConsulta>({} as ResumoConsulta);

  constructor() { }

  async ngOnInit() {
    const profile = await this.authService.getUserProfile();
    console.log("profile", profile);
    if (profile){
      this.userName.set(profile.username);
    }

    this.getResumoConsultas();
  }

  getResumoConsultas(){
     this.apiService.getResumoConsultas()
         .subscribe({
          next : resumo =>{ this.resumoConsulta.set(resumo); console.log("resumo :", this.resumoConsulta() )},
          error : err => console.log("Erro ao receber Resumo Consultas : ", err)
         })
  }

}
