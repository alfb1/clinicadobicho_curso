import { Injectable, inject, OnInit } from "@angular/core";
import { CanActivate, Router } from "@angular/router";
import { Storage } from '@ionic/storage-angular';
import { AuthService } from '../services/auth.service';

@Injectable({
    providedIn:"root"
})

export class AuthGuard implements CanActivate, OnInit{
    private storage = inject(Storage)

    constructor(
        private router:Router,
        private authService:AuthService,
    ){

    }
      ngOnInit() {
            if (!this.storage || null){
            this.storage.create(); 
        }
  }
    
    async canActivate() : Promise<boolean>{

        const token = await this.authService.getAccessToken();


        if (token){
            return true;
        }else{
            this.router.navigate(['/login']);
            return false;
        }
    }
}