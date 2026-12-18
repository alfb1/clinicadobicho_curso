import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonLabel, IonTabs, IonTabButton, IonTabBar,
         IonIcon,
 } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { homeOutline, calendarOutline, addCircleOutline, logOutOutline, pawOutline } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  imports: [ CommonModule, FormsModule, IonLabel, IonTabs,
             IonTabButton, IonTabBar, IonIcon,]
})
export class TabsPage implements OnInit {

  constructor(private authService : AuthService) { 
        addIcons({homeOutline, calendarOutline, addCircleOutline, logOutOutline, pawOutline});
  }

  ngOnInit() {
  }


  async logout(){
    await this.authService.logout();
    console.log('Logout chamado.');
  }

}
