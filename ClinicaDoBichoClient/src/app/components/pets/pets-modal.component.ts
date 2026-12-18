import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonInput, IonItem, IonLabel, IonButton, IonButtons,
         IonContent, IonHeader, IonTitle, IonToolbar, IonSelect,
         IonSelectOption, ModalController } from '@ionic/angular';

@Component({
 selector: 'app-pet-edit-modal',
 standalone: true,
 templateUrl: './pets-modal.component.html',
 imports: [
                CommonModule,
                FormsModule,
                IonInput,
                IonItem,
                IonLabel,
                IonButton,
                IonButtons,
                IonContent,
                IonHeader,
                IonTitle,
                IonToolbar,
                IonSelect,
                IonSelectOption,
 ],
 })


 export class PetsModalComponent {
    @Input() pet: any;

    constructor(private modalCtrl: ModalController) {}
    fechar() {
               this.modalCtrl.dismiss();
    }

    salvar() {
                this.modalCtrl.dismiss(this.pet, 'salvar');
    }
}