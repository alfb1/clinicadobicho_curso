import { Service, inject, Inject, OnInit } from '@angular/core';
import { URL_DJANGO } from './CONSTS';
import { Storage } from '@ionic/storage-angular';
import { HttpClient } from '@angular/common/http'
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { from, catchError, switchMap, throwError, lastValueFrom } from 'rxjs';

@Service()
export class AuthService {

private accessTokenKey  = 'access_token';
private refreshTokenKey = 'refresh_token';
private http: HttpClient;
private storage:Storage;
private router : Router
private loadingCtrl: LoadingController

constructor(){
    this.http = inject(HttpClient);
    this.storage = inject(Storage);
    this.router = inject(Router);
    this.loadingCtrl = inject(LoadingController); 
    this.CreateStorage();
}

async CreateStorage(){
    await this.storage.create();
}


 // Pega token
 async getAccessToken() {
     const accessToken = await this.storage.get(this.accessTokenKey);
     return accessToken;
 }

 // Salva tokens
 async setTokens(access: string, refresh: string) {
   await this.storage.set(this.accessTokenKey, access);
   await this.storage.set(this.refreshTokenKey, refresh);
 }

 // Renova access token usando refresh token
 async refreshToken() {
   const refresh = await this.getRefreshToken();
   const refreshObservable = this.http.post<any>(`${URL_DJANGO}/auth/refresh/`, {"refresh":refresh}); 
   
   // Wait for the last value from a stream and emit it from a promise in an async function
   // https://rxjs.dev/api/index/function/lastValueFrom
   return await lastValueFrom(refreshObservable);
 }

  async getRefreshToken() {
   const refresh = await this.storage.get(this.refreshTokenKey);
   return refresh;
 }

  // Logout deixa ele aqui depois vamos usar.
 async logout() {
   // await this.storage.remove(this.accessTokenKey);
   // await this.storage.remove(this.refreshTokenKey);
   const refreshToken = await this.getRefreshToken();
   console.log('logout - refreshToken', refreshToken);
   if (refreshToken){
    this.http
        //.post(`${URL_DJANGO}/auth/logout/`, {refresh:refreshToken})
        .post(`${URL_DJANGO}/auth/logout/`, {refresh:refreshToken})
        .subscribe({
          next:  () => { console.log('Token invalidado no servidor com sucesso.'); },
          error: (err) => { 
                            // Mesmo que o servidor falhe (ex: token já expirado),
                            // o logout no cliente deve continuar.
                            console.error('Error ao invalidar token no servidor.', err);
                          }
        });
   } 

   await this.clearTokens();
   // Aqui você pode redirecionar o usuário para a página do login
   this.router.navigate(['/login'])
 }


// Método auxiliar para limpar tokens
private async clearTokens():Promise<void>{
  await this.storage.remove(this.accessTokenKey);
  await this.storage.remove(this.refreshTokenKey);
}


async getUserProfile():Promise<any|null>{
  const token = await this.getAccessToken();
  
  if (! token){ return null; }

  const decodedToken:any = jwtDecode(token);
  return { username : decodedToken.username};
}


login(username:string, password:string):Observable<any>{
    return this.http.post(`${URL_DJANGO}/login/`, {username, password});
}



}
