import { Component, OnInit, input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Animal } from '../../models/Animal.model';
import { CommonModule } from '@angular/common';

import { IonContent, IonToolbar, IonHeader, IonTitle, IonButtons, 
         IonButton, IonList, IonItem, IonAvatar, IonLabel,
         IonNote, IonText } from "@ionic/angular";

@Component({
  selector: 'app-modal-animais',
  templateUrl: './modal-animais.component.html',
  styleUrls: ['./modal-animais.component.scss'],
  imports: [
            CommonModule,
            IonContent, IonToolbar, IonHeader, IonTitle,
            IonButtons, IonButton,
            IonList, IonItem, IonAvatar, IonLabel, IonNote,
            IonText, IonTitle, IonToolbar
           ],
  providers: [ModalController]
})

export class ModalAnimaisComponent  implements OnInit {

  animais:Animal[]=[];
  
  constructor( private modalCtrl: ModalController) { }

  ngOnInit() {}

  selecionar(animal:Animal){
    this.modalCtrl.dismiss(animal)
  }

  fechar(){
    this.modalCtrl.dismiss();
  }

}
