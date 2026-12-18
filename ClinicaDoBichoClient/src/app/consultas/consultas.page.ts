import { Component, OnInit, inject, signal } from '@angular/core';
import { Consulta } from "../models/Consulta.model";
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle,  IonLabel,
  IonToolbar, 
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
  IonSegment,
  IonSegmentButton,
  IonBadge,
  IonIcon,
  IonButton,
  IonButtons,
  ModalController
} from '@ionic/angular';
import { ApiService } from "../services/api.service";
import { CommonModule } from '@angular/common';
import { LoadingController, AlertController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, personOutline, pawOutline, medkitOutline, createOutline, handLeftOutline } from 'ionicons/icons';
import { ActivatedRoute } from '@angular/router';
import { AgendaModalComponent } from '../components/agenda/agenda-modal.component';

@Component({
  selector: 'app-consultas',
  templateUrl: './consultas.page.html',
  styleUrls: ['./consultas.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, 
    IonContent, IonHeader, IonTitle, IonToolbar, IonButton,IonButtons,
    IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
    IonSegment, IonSegmentButton, IonLabel, IonBadge, IonIcon

  ]
})

export class ConsultasPage implements OnInit {

  consultas = signal<Consulta[]>([]);
  consultasFiltradas = signal<Consulta[]>([]);
  filtroStatus = signal<string>('todas');

  private api = inject(ApiService)


  constructor(private loadingCtrl: LoadingController,
              private alertCtrl: AlertController,
              private modalCtrl: ModalController,
              private route: ActivatedRoute
          ) 
  {
    addIcons({
      calendarOutline,
      personOutline,
      pawOutline,
      medkitOutline,
      createOutline,
      handLeftOutline,
    });
  }

  ngOnInit() {
    this.getConsultas();
    this.route.queryParamMap.subscribe(params => {
            const filtro = params.get('reload');
            console.log("filtro :", filtro);
          });
  }

  // Recebe a lista de consultas do banco
  async getConsultas() {
    const loading = await this.loadingCtrl.create({
                                                    message: 'Inicializando.',
                                                    spinner: 'crescent',
                                                    backdropDismiss: false
                                                  });

    await loading.present();

    // https://rxjs.dev/deprecations/subscribe-arguments
    this.api.getConsultas()
        .subscribe({ 
                    next : (data) => { this.setConsultas(data) },
                    error: (err: Error) => console.error('Erro ao buscar consultas: ', err),
                    complete: async () => await loading.dismiss()
                  })
  }

  // adiciona uma nova lista (data), em seguinda filtra de acordo com o
  // campo filtroStatus

  setConsultas(data: Consulta[]){
    this.consultas.set(data);
    // filter
    this.filtrarConsultas();
  }

  // altera o valor de propriedade consultasFiltradas
  // conforme a propriedade filtroStatus
  filtrarConsultas(){

    if ( this.filtroStatus() === 'todas'){
       this.consultasFiltradas.set(
        [...this.consultas()]
       )
       return
    }

    this.consultasFiltradas.set(
      this.consultas().filter( consulta => (
        consulta.status || 'agendada').toLowerCase() === this.filtroStatus()
      )
    )
  }

  // altera o valor status para seu equivalente em Português
  getStatusText( status:string | undefined):string{
    switch ( (status || 'agendada').toLocaleLowerCase()){
      case 'agendada'  : return 'Agendada';
      case 'concluida' : return 'Concluída';
      case 'cancelada' : return 'Cancelada';
      default: return 'Pendente';
    }
  }


  // Cancelar Consulta - Exibe o modal solicitando a confirmação do cancelamento
  // em caso afirmativo executa o handlerCancelaConsulta com o objeto data no parametro
 async showModalConfirmarCancelarConsulta(consulta:Consulta){
  console.log('Consulta id : ', consulta.id);

  let data = { ...consulta, status:'Cancelada'};

  const alert = await this.alertCtrl.create({
    header: 'Confirmar cancelamento',
    message: `Tem certeza que deseja cancelar a consulta ${consulta?.animal?.nome} ?`,
    buttons: [ 
               { text:'Sair', role:'cancel'}, 
               { text:'Confirmar', role:'destructive', handler : ()=>this.handlerCancelaConsulta(data)}]
  });

  await alert.present();

 }

 // Cancela a consulta no bd e atualiza a lista local
 handlerCancelaConsulta(consulta:Consulta){
  //
  this.api
      .editarConsulta(consulta)
      .subscribe({
        next : (data) => {
          console.log("Consulta cancelada.", data);
          // atualiza as dependencias visuais
          this.setConsultas(this.getConsultaUpdated(data))
        },
        error : (err) => console.error('Erro : ', err ),
      })
       
 }

 // atualiza a lista de consultas para a consulta em data
 getConsultaUpdated( data:Consulta ) : Consulta[]{
    const newFilter = this.consultas().map( consulta => { if (consulta.id === data.id){ return data }
                                                        else return consulta })
    return newFilter
 }

 // Exibe o formulário modal para EDITAR CONSULTA - Observações e Motivo
 async showModalAlterarConsulta(consulta:Consulta){
  //
  const modal = await this.modalCtrl
                          .create({
                            component: AgendaModalComponent,
                            componentProps: { consulta }
                          });

  await modal.present();

  const { data, role } = await modal.onDidDismiss();

  // em caso positivo de alteração no db - atualiza a lista de consultas com o objeto data
  if ( role==="success"){
    this.setConsultas(this.getConsultaUpdated(data));
  }


 }


}
