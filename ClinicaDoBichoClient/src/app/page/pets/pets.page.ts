import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonList,
         IonItem, IonLabel, IonButtons, IonButton, IonIcon,
         IonThumbnail, 
         ModalController} from '@ionic/angular';
import { Animal } from '../../models/Animal.model';
import { ApiService } from '../../services/api.service';

import { addIcons } from 'ionicons';
import { addCircleOutline, createOutline, trashOutline } from 'ionicons/icons';
import { PetsModalComponent } from '../../components/pets/pets-modal.component';
import { AlertController } from '@ionic/angular/lazy';

@Component({
  selector: 'app-pets',
  templateUrl: './pets.page.html',
  styleUrls: ['./pets.page.scss'],
  imports: [
            CommonModule,
            FormsModule,
            IonContent,
            IonHeader,
            IonTitle,
            IonToolbar,
            IonList,
            IonItem,
            IonLabel,
            IonThumbnail,
            IonButtons,
            IonButton,
            IonIcon
          ]
})
export class PetsPage implements OnInit {

  animais= signal<Animal[]>([]);
  animal: Animal | null = null;

  constructor( private apiService: ApiService,
               private modalCtrl: ModalController,
               private alertCtrl: AlertController
              ) 
  {
    addIcons({ addCircleOutline,
               createOutline,
               trashOutline,
              });

  }

  ngOnInit() {
    this.getPets()
  }

  getPets(){
    this.apiService.getAnimais().subscribe({
      next: (animais:Animal[]) => {
        console.log('Animais:', animais);
        this.animais.set(animais);
      },
      error: (error) =>{
        console.error('Erro ao buscar animais:', error);
      }
    })
  }

  async editarPet(pet: Animal) 
  {
      console.log('Editar pet:', pet);
      const modal = await this.modalCtrl
                              .create({
                                        component: PetsModalComponent,
                                        componentProps: { pet }
                                      });

      await modal.present();

      const { data, role } = await modal.onWillDismiss();

      if (role === 'salvar') {
            this.apiService.editarAnimal(data).subscribe({
              next: (animal: Animal) => {
                                          console.log('Animal editado:', animal);
                                          this.animal = animal;
                                          this.getPets(); // atualiza a lista de animais
                                        },
              error: (error) => {
                                   console.error('Erro ao editar animal:', error);
                                 }
            });
      }
 }

 async adicionarPet() {
  const modal = await this.modalCtrl
                          .create({
                                    component: PetsModalComponent,
                                    componentProps: { pet: {} } // objeto vazio para novo pet
                                  });
  await modal.present();

  const { data, role } = await modal.onWillDismiss();

  if (role === 'salvar') {
    console.log('Animal adicionado:', data);
    this.apiService.addAnimal(data)
                   .subscribe({
                                next: (animal: Animal) => {
                                console.log('Animal adicionado:', animal);
                                this.getPets(); // atualiza a lista de animais
                              },
                                error: (error) => { console.error('Erro ao adicionar animal:', error); }
                              });
  }
 }
 
 async excluirPet(pet:Animal){
  const alert = await this.alertCtrl.create({
    header : 'Confirmar excluir',
    message:`Tem certeza que deseja excluir o pet ${pet.nome} ?`,
    buttons:[
      {
        text:'Cancelar',
        role:'cancel'
      },
      {
        text:'Excluir',
        role:'destructive',
        handler: () =>{
          console.log('Animal excluido: ', pet);
          this.apiService.deleteAnimal(pet.id ?  pet.id : 0).subscribe( () =>{
              this.getPets();// atualiza a lista de animais
          })
        }
      }
    ]
  });

  await alert.present();

 }

 
}
