import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { routes } from './app/app.routes';
import { tabroutes } from './app/tabs/tabs.routes';
import { AppComponent } from './app/app.component';
import { tokenInterceptor } from './app/auth/token.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    Storage,
        provideRouter(tabroutes, 
      withPreloading(PreloadAllModules), 
      withComponentInputBinding(),
      ),
    provideRouter(routes, 
      withPreloading(PreloadAllModules), 
      withComponentInputBinding(),
      ),

    provideHttpClient( withInterceptors([tokenInterceptor] )
 ),

  ],
});
