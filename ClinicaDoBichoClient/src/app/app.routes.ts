import { Routes } from '@angular/router';
//import { AuthGuard } from "./auth/auth.guard";

export const routes: Routes = [
  {
    path:'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then( (m) => m.tabroutes),
  },
  {
    path:'',
    redirectTo: 'inicio',
    pathMatch:'full',
  },

  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'inicio',
    loadComponent: () => import('./inicio/inicio.page').then( m => m.InicioPage)
  },
  {
    path: 'home',
    redirectTo: 'inicio',
    pathMatch:'full',
  },


   /* {
    path: 'consultas',
    loadComponent: () => import('./consultas/consultas.page').then( m => m.ConsultasPage),
                         canActivate : [AuthGuard]
  },
  {
    path: 'agendar-consulta',
    loadComponent: () => import('./agendar-consulta/agendar-consulta.page').then( m => m.AgendarConsultaPage),
                         canActivate : [AuthGuard]
  },
  {
    path: 'tabs',
    loadComponent: () => import('./tabs/tabs.page').then( m => m.TabsPage)
  },

*/
];
