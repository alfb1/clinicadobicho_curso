import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Consulta } from "../models/Consulta.model";
import { Animal } from "../models/Animal.model";
import { Veterinario } from "../models/Veterinario.model";
import { URL_DJANGO } from "./CONSTS";
import { ResumoConsulta } from "../models/ResumoConsulta.model";
import { ConsultaEvento } from '../models/ConsultaEvento.model';
@Service()
export class ApiService {

    private http= inject(HttpClient);

    getConsultas():Observable<Consulta[]>{
        return this.http.get<Consulta[]>(`${URL_DJANGO}/consultas/`);
    }

    agendarConsulta(consulta:Consulta):Observable<Consulta>{
       const consultaServer = {...consulta, animal:consulta.animal?.id, veterinario:consulta.veterinario?.id}
       return this.http.post<Consulta>(`${URL_DJANGO}/consultas/`, consultaServer);
    }

    editarConsulta(consulta:Consulta):Observable<Consulta>{
       const consultaServer = {...consulta, animal:0, veterinario:consulta.veterinario?.id}
       return this.http.put<Consulta>(`${URL_DJANGO}/consultas/${consultaServer.id}/`, consultaServer);
    }

    getAnimais():Observable<Animal[]>{
        return this.http.get<Animal[]>(`${URL_DJANGO}/animais`)
    }

    getVeterinarios():Observable<Veterinario[]>{
        return this.http.get<Veterinario[]>(`${URL_DJANGO}/veterinarios`)
    }

    getResumoConsultas():Observable<ResumoConsulta>{
        return this.http.get<ResumoConsulta>(`${URL_DJANGO}/consultas/resumo_consultas`)
    }

    getEventosVeterinario(veterinadoId:number):Observable<ConsultaEvento[]>{
        return this.http.get<ConsultaEvento[]>(`${URL_DJANGO}/consultas/eventos_veterinario/?veterinario=${veterinadoId}`);
    }

     // Editar um Animal
    editarAnimal(animal: Animal): Observable<Animal> {
        const newAnimal = {...animal, doneo : animal.doneo.id };
        return this.http.put<Animal>(`${URL_DJANGO}/animais/${animal.id}/`, newAnimal);
    }

    // Insert an Animal
    addAnimal(animal:Animal):Observable<Animal>{
        return this.http.post<Animal>(`${URL_DJANGO}/animais/`, animal);
    }

    // Delete an Animal
    deleteAnimal(id:number):Observable<void>{
        return this.http.delete<void>(`${URL_DJANGO}/animais/${id}/`);
    }

}
