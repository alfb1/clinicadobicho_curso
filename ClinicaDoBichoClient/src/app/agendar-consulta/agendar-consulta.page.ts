import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormControl, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonIcon, IonButton,  IonLabel,
         IonItem, IonSelect, IonSelectOption, IonDatetime, IonTextarea,
         IonAvatar,
         ModalController,
         IonInput,
         AlertController,
 } from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { Consulta } from "../models/Consulta.model";
import { Veterinario } from "../models/Veterinario.model";
import { Animal } from "../models/Animal.model";

import { ModalAnimaisComponent } from "../components/modal-animais/modal-animais.component";
import { ModalVeterinariosComponent } from "../components/modal-veterinarios/modal-veterinarios.component";
import { CalendarComponent } from '../components/calendar/calendar.component';
import { LoadingController } from '@ionic/angular';
import { ConsultaEvento } from '../models/ConsultaEvento.model';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-agendar-consulta',
  templateUrl: './agendar-consulta.page.html',
  styleUrls: ['./agendar-consulta.page.scss'],
  standalone: true,
  imports: [ CommonModule, FormsModule, ReactiveFormsModule, CalendarComponent, IonContent, 
             IonHeader, IonTitle, IonToolbar, IonIcon, IonButton, IonLabel,
             IonAvatar, IonInput,
             IonItem,  IonTextarea ]
})

export class AgendarConsultaPage implements OnInit {

  consulta:Consulta=({} as any) as Consulta;
  animais=signal<Animal[]>([]);
  veterinarios=signal<Veterinario[]>([]);
  apiService = inject(ApiService); 
  minDate = signal<string>((new Date()).toISOString());
  maxDate = signal<string>((new Date(new Date().setDate(new Date().getDate() + 30))).toISOString());
  // data
  dataSelecionada: string = '';

  agendarConsultaForm = new FormGroup({
    animal : new FormControl(''),
    data   : new FormControl(''),
    motivo : new FormControl(''),
    veterinario : new FormControl(''),
    observacoes : new FormControl(''),
    status: new FormControl(''),
  })

  // eventos
  meusEventos = signal<ConsultaEvento[]>([]);

  loadingCtrl = inject(LoadingController);


  // Modals
  animalSelecionado = signal<Animal>({} as Animal)
  veterinarioSelecionado = signal<Veterinario>({} as Veterinario);

  constructor(private router:Router, 
              private modalCtrl:ModalController,
              private alertController : AlertController  
            ) {
     addIcons({checkmarkCircleOutline});
  }

  ngOnInit() {

    this.getAnimais();
    this.getVeterinarios();
  }

  // Modal Animais
  async abrirModalAnimais(){
    const modal = await this.modalCtrl.create({
      component: ModalAnimaisComponent,
      componentProps:{
        animais: this.animais()
      }
    });
    
    modal.present();

    modal.onDidDismiss().then( (result) =>{
      this.animalSelecionado.set( result.data );
      this.consulta.animal = this.animalSelecionado();
    });

  }

  // Modal Veterinarios
  async abrirModalVeterinarios(){
    const modal = await this.modalCtrl.create({
      component: ModalVeterinariosComponent,
      componentProps:{
        veterinarios: this.veterinarios()
      }
    });

    await modal.present();

    modal.onDidDismiss().then( (result)=>{
      if (result.data){
        this.veterinarioSelecionado.set( result.data );
        this.consulta.veterinario = this.veterinarioSelecionado();
        this.carregarEventosVeterinario(result.data.id)
      }
    })
  }

  agendar(){
    const dateConsulta = new Date(this.consulta.data || 0) ;
    const hour = dateConsulta.getHours();
    const valid_hours = (hour >= 8 && hour < 12) || ( hour >= 13 && hour < 17)

    if ( ! valid_hours ){
        console.log("horas", hour)
        alert('Horário deve ser entre 08:00-12:00 e 13:00-17:00 ');
        return;
    }

    this.saveForm();


  }

  getAnimais(){
    this.apiService.getAnimais()
                   .subscribe({
                     next: (animais:Animal[])=>{
                      this.animais.set(animais);
                     },
                     error : (err:Error)=>{
                      console.error("Status:", err);
                      //alert("error ao ler animais");
                     }}
                   )
  }

  getVeterinarios(){
    this.apiService.getVeterinarios()
                   .subscribe({
                    next : (veterinarios:Veterinario[]) =>{
                      this.veterinarios.set(veterinarios);
                    },
                    error(err:Error) {
                      console.error("Status:", err);
                      //alert("Erro ao ler veterinarios");
                    }}
                   );
  }

  onEventClick(event: any) {
        console.log('Evento clicado ', event.start);

        if ( event.title !== "Disponível"){
          this.alertController.create({
            header:'Horário indisponível',
            message: 'Este horário já está reservado.',
            buttons:['OK']
          }).then( (alert:HTMLIonAlertElement) => alert.present());

          return;
        }

        // Atualiza a data na consulta para ser enviada ao servidor
        this.consulta.data = event.start;

        // Formata a data para exibição amigável
        const data = new Date(event.start);
        const dia = data.getDate().toString().padStart(2, '0');
        const mes = (data.getMonth() + 1).toString().padStart(2, '0');
        const ano = data.getFullYear();
        const hora = data.getHours().toString().padStart(2, '0');
        const minutos = data.getMinutes().toString().padStart(2, '0');
        const periodo = data.getHours() < 12 ? 'da manhã' : data.getHours() < 18 ? 'da tarde' : 'da noite';

        // Cria a string formatada e armazena na propriedade
        this.dataSelecionada = `${dia}/${mes}/${ano} às ${hora}:${minutos} ${periodo}`;

        console.log('Data formatada:', this.dataSelecionada);
}

onDateClick(date:any){
  console.log("date", date);
}


async carregarEventosVeterinario(veterinadoId:number){
  const loading = await this.loadingCtrl.create({
    message:'Carregando.',
    spinner:'crescent',
    backdropDismiss:false 
  });

  await loading.present();

  if (!veterinadoId) { loading.dismiss; return};

  this.apiService.getEventosVeterinario(veterinadoId)
                 .subscribe({
                  next : (eventos:ConsultaEvento[]) =>{
                    this.meusEventos.set(eventos);
                  },
                  error: (error) => console.error('Erro ao carregar eventos: ', error),
                  complete : ()=> loading.dismiss()
                 })
}

async saveForm(){
  // loading
    const loading = await this.loadingCtrl.create({
                                                  message: 'Carregando...',
                                                  spinner: 'crescent',
                                                  backdropDismiss: false
                                                });

    await loading.present();


    this.apiService
        .agendarConsulta( this.consulta!)
        .subscribe( {
              next : (data:Consulta) =>{
                     this.clearFormConsulta();
                     loading.dismiss();
                     this.alertController.create({
                        header : 'Sucesso',
                        message : 'Consulta cadastrada com sucesso.',
                        buttons:[{
                          text:'OK',
                          handler: () => { 
                            // nao é necessário no momento
                            const qry_params = {"reload":true}
                            this.router.navigate(['/tabs/consultas'], {queryParams: qry_params}); 

                          }
                        }]
                     }).then( alert => alert.present() );
                     
              },
              error: (err:Error) =>{ 
                    console.log("Status:", err);
                    loading.dismiss();
                    alert('Erro ao agendar!');
              }
            })
}

clearFormConsulta(){
  /*
  this.agendarConsultaForm = new FormGroup({
    animal : new FormControl(''),
    data   : new FormControl(''),
    motivo : new FormControl(''),
    veterinario : new FormControl(''),
    observacoes : new FormControl(''),
    status: new FormControl(''),
  })
    */

  this.consulta =({} as any) as Consulta;
  this.animalSelecionado.set({} as Animal) ;
  this.veterinarioSelecionado.set({} as Veterinario) ;
  this.dataSelecionada = '';
  this.meusEventos.set([]);
}

}
