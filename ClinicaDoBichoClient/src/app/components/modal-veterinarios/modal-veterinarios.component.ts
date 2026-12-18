import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonContent, IonToolbar, IonHeader, IonTitle, IonButtons, 
         IonButton, IonList, IonItem, IonAvatar, IonLabel,
         IonNote, IonText } from "@ionic/angular";
import { Veterinario } from '../../models/Veterinario.model';
@Component({
  selector: 'app-modal-veterinarios',
  templateUrl: './modal-veterinarios.component.html',
  styleUrls: ['./modal-veterinarios.component.scss'],
  imports: [CommonModule,
            IonContent, IonToolbar, IonHeader, IonTitle,
            IonButtons, IonButton,
            IonList, IonItem, IonAvatar, IonLabel, IonNote,
            IonText, IonTitle, IonToolbar
           ],
  providers:[ModalController]
})

export class ModalVeterinariosComponent  implements OnInit {

  veterinarios:Veterinario[]=[];

  constructor( private modalCtrl: ModalController) { }

  ngOnInit() {}

  selecionar(veterinario:Veterinario){
    this.modalCtrl.dismiss(veterinario)
  }

  fechar(){
    this.modalCtrl.dismiss();
  }
}
