import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonButtons, IonIcon,
         IonButton, IonInput, IonItem, IonLabel,
         IonTextarea, IonHeader, IonTitle,
         ModalController, IonList,
         IonToolbar,
         NavParams,
         AlertController} from "@ionic/angular";
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Consulta } from '../../models/Consulta.model';
import { addIcons } from 'ionicons';
import { closeCircleOutline, closeOutline, pawOutline, medkitOutline, calendarOutline,
         readerOutline, chatbubbleEllipsesOutline, checkmarkCircleOutline, arrowUndoCircleOutline
 } from 'ionicons/icons';

@Component({
  selector: 'app-agenda-modal',
  templateUrl: './agenda-modal.component.html',
  styleUrls: [],
  imports: [CommonModule, ReactiveFormsModule,IonIcon, 
            IonContent, IonList,IonHeader, IonTitle,IonToolbar,
            IonButton, IonInput, IonTextarea, IonButtons,
            IonItem, IonLabel,              
           ],
})

export class AgendaModalComponent implements OnInit{

  consulta : Consulta = {} as Consulta; 
  role:string='';

  consultaForm = new FormGroup({
    petNome : new FormControl(''),
    veterinarioNome : new FormControl(''),
    data: new FormControl(''),
    motivo: new FormControl(''),
    observacoes: new FormControl('')
  })


  setFormValue( consulta: Consulta){
    //
    console.log('AgendaModalComponent - consulta : ', consulta);
    
    this.consultaForm.patchValue({
       petNome : consulta.animal?.nome,
       veterinarioNome : consulta.veterinario?.nome,
       data : consulta.data,
       motivo : consulta.motivo,
       observacoes : consulta.observacoes
    })
   
    this.consulta = consulta;
  }
  
     
  constructor(private apiService : ApiService,
              private alertCtrl: AlertController,
              private modalCtrl  : ModalController, params :NavParams
  ){
    console.log("params", params);
    this.setFormValue(params.get('consulta') as Consulta)
    //
    addIcons({ closeCircleOutline, closeOutline, pawOutline, medkitOutline, calendarOutline, 
               readerOutline,chatbubbleEllipsesOutline, checkmarkCircleOutline, arrowUndoCircleOutline });
  }

  ngOnInit() {}

  // exibe mensage para confirmar as alterações
  async submitAgenda(){
    const alert = await this.alertCtrl.create({
    header : 'Confirmar Alteração',
    message:"Confirmar as alterações solicitas ?",
    buttons:[
              {
                text:'Cancelar',
                role:'cancel'
              },
              {
                text:'Confirmar',
                role:'destructive',
                handler: () => this.alterarConsulta()
              }
           ]
     });

     await alert.present();
  }

  // solicita a alteração para o servidor em editarConsulta,
  // em caso de sucesso atualiza a propriedade consulta com o valor data
  alterarConsulta(){
    const newConsulta = {...this.consulta, 
                         data: this.consultaForm.value.data,
                         motivo: this.consultaForm.value.motivo,
                         observacoes: this.consultaForm.value.observacoes}
    this.apiService
        .editarConsulta(newConsulta as Consulta)
        .subscribe({
                    next : (data)=> { this.role="success"; this.consulta=data },
                    error: (err) => { this.role="error"; console.error(err)},
                    complete : () => this.fechar()
                  })
  }

  // Fechar o controle modal
  fechar(){
    this.modalCtrl.dismiss(this.consulta, this.role);
  }

}