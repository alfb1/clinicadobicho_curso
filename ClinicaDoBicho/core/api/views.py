from core.models import Animal, Consulta, Cliente, Veterinario
from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets
from .serializers import ClienteSerializer, AnimalSerializer
from .serializers import VeterinarioSerializer, ConsultaSerializer
from .serializers import ConsultaAddSerializer
# https://medium.com/@moizsardar056/mastering-django-rest-framework-viewsets-633ece04eb4a
from rest_framework.decorators import action
from rest_framework.response import Response

class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer
    permission_classes = [IsAuthenticated]

class AnimalViewSet(viewsets.ModelViewSet):
    queryset = Animal.objects.all()
    serializer_class = AnimalSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save( doneo = self.request.user.cliente )

    #def perform_update(self, serializer):
    #    serializer.save( doneo = self.request.user.cliente )

    def get_queryset(self):
        user = self.request.user

        if user.is_staff:
            return Animal.objects.all()

        return Animal.objects.filter(doneo__usuario=user)

class VeterinarioViewSet(viewsets.ModelViewSet):
    queryset = Veterinario.objects.all()
    serializer_class = VeterinarioSerializer
    permission_classes = [IsAuthenticated]

class ConsultaViewSet(viewsets.ModelViewSet):
    queryset = Consulta.objects.all()
    serializer_class = ConsultaSerializer
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'create':
            return ConsultaAddSerializer
        return ConsultaSerializer
    
    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Consulta.objects.all().order_by("-data")
        return Consulta.objects.filter( animal__doneo__usuario=user).order_by("-data")
    
    @action(detail=False)
    def resumo_consultas(self, request):
        qs = self.get_queryset()
        resumo = {
                    "todas": qs.count(), # 4
                    "agendadas": qs.filter(status='Agendada').count(), # 5
                    "concluidas": qs.filter(status='Concluida').count(),
                    "canceladas": qs.filter(status='Cancelada').count(),
                 }
        return Response(resumo)

    @action(detail=False)
    def eventos_veterinario(self, request):
        from django.utils.timezone import localtime, make_aware, get_current_timezone
        from datetime import datetime, time, timedelta # time é mais limpo que datetime.min.time()

        veterinario_id = request.query_params.get("veterinario")

        if not veterinario_id:
            return Response( [], status=200)

        # veterinario existe
        if not Veterinario.objects.filter(id=veterinario_id).exists():
            return Response( [], status=200)
        
        #consultas agendadas
        consultas = (
            Consulta.objects.filter(veterinario_id=veterinario_id)
                    .select_related("animal", "veterinario").order_by("-data")
        )
    
        consultas_dict = {
            f"{localtime(c.data).strftime('%Y-%m-%d')}-{localtime(c.data).hour}" : c.id for c in consultas
        }

        eventos = [
            {
                "id" : c.id,
                "title" : f"{c.animal.nome} - {c.veterinario.nome}",
                "start" : localtime(c.data).strftime("%Y-%m-%dT%H:%M:%S"), # 2: Converta para o fuso local
                "color": "#dc3545", # vermelho
            }
            for c in consultas
        ]

        hoje = localtime().date() # Use localtime() para pegar a data atual no fuso correto
        horarios = [8, 9, 10, 11, 13, 14, 15, 16]

        for i in range(7):
            data = hoje + timedelta(days=i)
            if data.weekday() >= 5: # Pula sábado e domingo
                continue
            for hora in horarios:
                key = f"{data.strftime('%Y-%m-%d')}-{hora}"
                if key not in consultas_dict:
                    slot_inicio = make_aware(datetime.combine(data, time(hour=hora)), get_current_timezone()) # timezone são paulo, portugal
                    eventos.append(  {
                                "id": f"disp-{data}-{hora}",
                                "title": "Disponível",
                                "start": slot_inicio.strftime("%Y-%m-%dT%H:%M:%S"), # Formate o slot fuso horário
                                "color": "#28a745", # verde
                            })
        return Response(eventos)



