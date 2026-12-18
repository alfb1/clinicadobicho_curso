from django.db import models
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User
from django.utils.timezone import localtime

class Cliente(models.Model):
    usuario = models.OneToOneField(User, 
                                   on_delete=models.CASCADE, 
                                   related_name='cliente', 
                                   null=True)
    nome = models.CharField(max_length=100)
    cpf = models.CharField(max_length=11, blank=True, null=True)
    telefone = models.CharField(max_length=15)
    email = models.EmailField()
    endereco = models.TextField()

    def __str__(self):
        return self.nome

class Animal(models.Model):
    ESPECIES = [
        ('C', 'Cachorro'),
        ('G', 'Gatos'),
        ('O', 'Outros'),
    ]

    nome = models.CharField(max_length=100)
    especie = models.CharField(max_length=1, choices=ESPECIES)
    raca = models.CharField(max_length=100)
    idade = models.PositiveIntegerField(null=True, blank=True)
    peso = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    doneo = models.ForeignKey(Cliente, on_delete=models.CASCADE, related_name="animais")

    def __str__(self):
        return f"{self.nome}({self.especie})"

    @property 
    def get_especie_nome(self):
        return dict(self.ESPECIES).get(self.especie,'Desconhecido')

class Veterinario(models.Model):
    nome = models.CharField(max_length=100)
    crmv = models.CharField(max_length=200)
    especialidade = models.CharField(max_length=100)
    contato = models.CharField(max_length=15)

    def __str__(self):
        return self.nome

class Consulta(models.Model):
    class StatusConsulta(models.TextChoices):
        AGENDADA = 'Agendada'
        CONCLUIDA = 'Concluida'
        CANCELADA = 'Cancelada'

    animal = models.ForeignKey(Animal, on_delete=models.CASCADE)
    veterinario = models.ForeignKey(Veterinario, on_delete=models.SET_NULL, null=True)
    data = models.DateTimeField()
    motivo = models.TextField()
    observacoes = models.TextField(blank=True)

    status = models.CharField(max_length=15, 
                             choices=StatusConsulta.choices, 
                             default=StatusConsulta.AGENDADA)
    created_at = models.DateTimeField(auto_now_add=True) # Data de criação
    updated_at = models.DateTimeField(auto_now=True) # Data de atualização


    from django.db.models import Q
    def clean(self):
        #Apenas verificar para novos registros e alterações com status(Agendada)
        #
        criterioVerificacao = Consulta.objects.filter(data=self.data, veterinario=self.veterinario).exclude(pk=self.pk).exists() and self.status == "Agendada";

        if criterioVerificacao:
            raise ValidationError('Já existe uma consulta agendada para este horário com este veterinário.')

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)
        
    def __str__(self):
        veterinario = self.veterinario.nome if self.veterinario else 'desconhecido'
        #converter a data/hota UTC para fuso horario local
        #definido no settings.py (America/Sao Paul)
        data_local = localtime(self.data)
        data_formatada = data_local.strftime('%d/%m/%Y às %H:%M')
        return f"Consulta de {self.animal.nome} com { veterinario } em {data_formatada}"
