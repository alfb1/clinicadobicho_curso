import { Component, OnInit, OnChanges, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, FullCalendarComponent } from '@fullcalendar/angular';
import timeGridWeekPlugin from '@fullcalendar/angular/timegrid';
import interactionPlugin from '@fullcalendar/angular/interaction';
import ptbrLocale from 'fullcalendar/locales/pt-br';
import dayGridPlugin from "@fullcalendar/angular/daygrid";
import { ConsultaEvento } from '../../models/ConsultaEvento.model';
import themePlugin from "@fullcalendar/angular/themes/monarch"; // YOUR THEME
import { EventClickInfo } from '@fullcalendar/angular';
@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  imports: [CommonModule, FullCalendarModule],
})

export class CalendarComponent implements OnInit, OnChanges {

  @Input() events: ConsultaEvento[] = [];
  @Output() dateClicked = new EventEmitter<string>();
  @Output() eventClicked = new EventEmitter<any>();

  eventoSelecionado : string | number | null = null ;
  
  // FullCalenar Options :
  // https://fullcalendar.io/docs/all
  calendarOptions: CalendarOptions = {
    plugins: [themePlugin, dayGridPlugin, timeGridWeekPlugin, interactionPlugin],
    //initialView: "dayGridMonth",
    initialView: 'timeGridWeek',
    weekends: false,
    locale: ptbrLocale,
    selectable: true,
    events: [],
    nowIndicator:true,
    expandRows:true,
    headerToolbar: {
                      start: 'prev,next today', // <-- wire up here
                      center: 'title',
                      end: '' //'dayGridMonth,timeGridWeek,timeGridDay'
                    },
    // Configurações de horário
    slotMinTime: '08:00:00',
    slotMaxTime: '17:00:00',
    slotDuration: '01:00:00',
    slotHeaderInterval:'01:00',
    allDaySlot: false,
    // Horário de trabalho (excluindo almoço)
    businessHours: [
                    { daysOfWeek: [1, 2, 3, 4, 5], startTime: '08:00', endTime: '12:00' },
                    { daysOfWeek: [1, 2, 3, 4, 5], startTime: '13:00', endTime: '17:00' }
                   ],
    dateClick: (arg) => this.dateClicked.emit(arg.dateStr),
    eventClick: (arg) => this.calendarClicked(arg)
 };


// Altera a cor de fundo e a cor de text da celula selecionada
// Utilizado em CalendarOptions.eventClick
calendarClicked(arg:EventClickInfo){
    this.eventoSelecionado = arg.event.id;
    // atualiza a aparência do evento selecionado
    const calendarApi = arg.view.calendar;

    //Recarrega os eventos para aplicar o estilo
    calendarApi.getEvents().forEach( evt =>{
      // Estilo do elemento selecionado
      
      if (evt.title === 'Disponível'){
          if ( evt.id === this.eventoSelecionado){
                evt.setProp('contrastColor', '#0a0707');
                evt.setProp('color','#007bff');
                //evt.setExtendedProp('borderColor', '#0056b3');
          }
          // Restaura o estilo dos eventos não selecionados
          else {
            evt.setProp('contrastColor', '#ffffff');
            evt.setProp('color', '#29a745');
            //evt.setExtendedProp('borderColor', '#29a745'); 
          }
      }
    })

    this.eventClicked.emit(arg.event);
  }

  constructor() { }

  ngOnInit() { }

  ngOnChanges() {
    if (this.events) {
      this.calendarOptions = {
        ...this.calendarOptions,
        events: this.events // atualizar ao mudar 'events'
      }
    }
  }

  @ViewChild('fullCalendar') calendarInstance!: FullCalendarComponent;

  public clearEvents() {
    if (this.calendarInstance) {
      console.log("Calendar Instance !!!")
      const api = this.calendarInstance.getApi();
      api.removeAllEvents();
      api.destroy();
      console.log("Remove todos os events");
      console.log("Destroi e recria novamente");
      setTimeout(() => {
        api.render();
        // api.updateSize(); // 👈 força recalcular altura/largura
        window.dispatchEvent(new Event('resize')); // 👈 extra fallback
        console.log('Calendário limpo, recarregado e redimensionado.');
      }, 100);

    }
  }



}
