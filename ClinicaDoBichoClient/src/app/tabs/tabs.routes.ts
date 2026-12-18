import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';
import { AuthGuard } from '../auth/auth.guard';
import { InicioPage } from '../inicio/inicio.page';
import { ConsultasPage } from '../consultas/consultas.page';


export const tabroutes : Routes = [
    {
        path : '',
        component: TabsPage,
        canActivate: [AuthGuard],
        children:[
            {
                path:'inicio',
                loadComponent: () => import('../inicio/inicio.page').then( m=>InicioPage)
            },
            {
                path:'consultas',
                loadComponent: () => import('../consultas/consultas.page').then( m=>ConsultasPage)
            },
            {
                path:'agendar',
                loadComponent: () => import('../agendar-consulta/agendar-consulta.page').then( m=>m.AgendarConsultaPage)
            },
            {
                path: 'pets',
                loadComponent: () => import('../page/pets/pets.page').then( m => m.PetsPage)
            },
            {
                path:'',
                redirectTo:'inicio',
                pathMatch:'full',
            },
            {
                path:'logout',
                redirectTo:'inicio',
                pathMatch:'full',
            },
        ],
    },
    {
        // Redirecionamento geral: se o usuário logado tenta ir para a raix,
        // mande para as abas
        path: '',
        redirectTo: '/tabs/inicio',
        pathMatch:'full',
    }
];