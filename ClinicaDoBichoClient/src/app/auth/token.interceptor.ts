import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router'
import { AuthService } from '../services/auth.service';
import { from, catchError, switchMap, throwError } from 'rxjs';


function cloneHeaderAuthorization(accessToken:any){
return { setHeaders : { authorization:`Bearer ${accessToken}`}}
}


export const tokenInterceptor : HttpInterceptorFn = ( req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const requestUrl = req.url ;

    // Solicitações de Login e Refresh não devem ser consideradas

    if (requestUrl.includes('/login') || requestUrl.includes('/auth/refresh')){
    //if (requestUrl.includes('/login')) {
        return next(req);
    }
    
    // Para todas as outras rotas, adiciona o token.
    return from( authService.getAccessToken()).pipe(
        switchMap( accessToken => {
            // No token, no work to be done
            if (!accessToken){
                return next(req);
            }
            // Clona a requisição e adiciona o cabeçalho de autorização.
            //const clonedRequest = req.clone( { 
            //    headers : req.headers.set('Bearer', accessToken)});

            const clonedRequest = req.clone(cloneHeaderAuthorization(accessToken));


            // Envia a requisição com o token
            return next(clonedRequest).pipe(
                catchError( (error:HttpErrorResponse) => {
                    // Error 401 (Não autorizado), o token pode ter expirado.
                    if (error.status === 401)
                    {

                        return from(authService.refreshToken()).pipe(
                            switchMap( (res:any) =>{
                                // Salva os novos tokens recebidos.
                                // Precisamos retornar a Promise para garantir a ordem.
                                return from(authService.setTokens(res.access, res.refresh))
                                       .pipe(
                                                switchMap( () => {
                                                    // Cria uma nova requisicao com o token de acesso renovado
                                                    //const newRequest = req.clone({ setHeaders : { authorization:`Bearer ${res.access}`}});
                                                    const newRequest = req.clone(cloneHeaderAuthorization(res.access));
                                                    return next(newRequest);
                                                })
                                );
                            }),
                            catchError(refreshError => {
                                // Evnia o usuario para a pagina de login
                                // authService.logout();
                                // router.navigate(['/login']);
                                // Retorna o erro para a chamada original
                                return throwError( ()=> refreshError);
                            })
                        );
                    }
                    // Se nao for error 401, apenas repassa o erro.
                    return throwError( () => error );
                })
            );
        })
    );

}