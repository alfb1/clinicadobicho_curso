import random
from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse 
from django.contrib import messages
from django.core.exceptions import ValidationError
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required 
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from .forms import ConsultaForm, AnimalForm, ClienteForm, VeterinarioForm
from .models import Animal, Consulta, Cliente, Veterinario
from datetime import datetime, timedelta, date 
from django.views.decorators.csrf import csrf_exempt 
from django.core.paginator import Paginator

def str_to_date(arg):
    ano = int(arg[0:4])
    mes = int(arg[5:7])
    dia = int(arg[8:10])
    date_conv = date(ano, mes, dia)
    return date_conv


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            # Adiciona o refresh token à blacklist
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response(status=status.HTTP_400_BAD_REQUEST)

@login_required(login_url='login')
def consulta_eventos_veterinario(request):

    veterinario_id = request.GET.get("veterinario")
    start_date = request.GET.get("start")
    end_date = request.GET.get("end")
    eventos = []

    if not ( veterinario_id and start_date and end_date ):
        return JsonResponse([], safe=False)

    # Consultas agendadas

    start_date = start_date[0:10]
    end_date = end_date[0:10]

    consultas =  Consulta.objects.filter(veterinario__id=veterinario_id, data__date__range=(start_date,end_date)).select_related("animal", "veterinario").order_by("data")

    consultas_dict = {
         c.data.strftime("%Y-%m-%d-%H"): c.id for c in consultas
    }

    for c in consultas:
        eventos.append({
            "id" : c.id,
            "title" : f"{c.animal} | {c.veterinario.nome}",
            "start" : c.data.strftime("%Y-%m-%dT%H:%M:%S"),
            "color" : "#dc3545", # red
        })

#  for c in consultas:
#        eventos.append({
#            "id" : c.id,
#            "title" : f"{c.animal} | {c.veterinario.nome}",
#            "start" : c.data.strftime("%Y-%m-%dT%H:%M:%S"),
#            "color" : "#dc3545", # red
#        })

    hoje = str_to_date(start_date)
    horarios = [8,9,10,11,13,14,15,16]
    
    for i in range(7):
        data = hoje + timedelta(days=i)
        # excludes saturday and sunday
        if data.weekday()>=5:
            continue

        for hora in horarios:
            key = f"{data.strftime("%Y-%m-%d")}-{hora}"
            if key not in consultas_dict:
                slot_inicio = datetime.combine(data, datetime.min.time().replace(hour=hora))
                eventos.append(
                    {
                        "id" : f"disp-{data}-(hora)",
                        "title" : "Disponível",
                        "start" : slot_inicio.strftime("%Y-%m-%dT%H:%M:%S"),
                        "color" : "#28a745" #verde
                    }
                )            

    return JsonResponse(eventos, safe=False)

@login_required(login_url='login')
def logout_view(request):
    logout(request)
    return redirect('login')

def login_view(request):

    if request.method == "POST":
        
        form = AuthenticationForm(request, data=request.POST)

        if form.is_valid():
            user = form.get_user()
            login(request, user)
            return redirect('home')
    else:
        form = AuthenticationForm()

    return render(request, 'login.html', {'form': form})


@login_required(login_url='login')
def consulta_eventos(request):
    eventos=[]

    for c in Consulta.objects.all():
        eventos.append({
            "id" : c.id,
            "title" : f"{c.animal.nome}",
            "start" : c.data.strftime("%Y-%m-%dT%H:%M:%S"),
            "color" : "#" + "".join([random.choice("0123456789ABCDEF") for _ in range(6)])
        })
    print(eventos)
    return JsonResponse(eventos, safe=False)


@login_required(login_url='login')
def agendar_consulta(request):

    cliente = None
    animais = None 
    # animal foi cadastrado durange o agendamento
    id_animal_select = 0
    # For add_animal_modal
    form_pet = AnimalForm()
    # For add_cliente_modal
    form_cliente = ClienteForm()
    form = ConsultaForm()

    if request.method == 'POST':
    
        if "buscar" in request.POST:
            cpf = request.POST.get("cpf")
                        
            try:
                cliente  = Cliente.objects.get(cpf=cpf)
                id_animal_select = request.POST.get("animal")
                animais  = cliente.animais.filter(doneo=cliente)
               
            except Cliente.DoesNotExist:
                messages.error(request, "Cliente não encontrado.")

        elif "salvar" in request.POST:
            form = ConsultaForm(request.POST)

            if form.is_valid():
                form.save()
                messages.success(request, 'Consulta agendada com sucesso!')
                return redirect('lista_consultas')
            else:
                form._errors.clear()
                messages.error(request, 'Problemas ao enviar os dados, tente novamente.') 

    return render(request, 
                  'consulta/agendar_consulta.html',
                  {'form': form, 
                   'cliente' : cliente,  
                   'animais':animais,
                   'id_animal_select':id_animal_select,
                   'form_pet' : form_pet,
                   'form_cliente' : form_cliente },  )



@login_required(login_url='login')
def lista_animais(request):
    animais = Animal.objects.all()
    return render(request, 
                  'animal/lista_animais.html', 
                  {'animais' : animais}
                  )

def generator_pagination(request, table, pages=10):
    paginator = Paginator(table, pages)
    page_number = request.GET.get('page')
    return paginator.get_page(page_number);

# Consultas
@login_required(login_url='login')
def lista_consultas(request):
    filtro_animal = request.GET.get('animal')

    if filtro_animal:
        consultas = Consulta.objects.filter(animal__nome__icontains=filtro_animal)
    else:
        consultas = Consulta.objects.all().order_by('data')

    #paginator = Paginator(consultas, 10) #10 consultas por página
    #page_number = request.GET.get('page')
    #consultas = paginator.get_page(page_number)

    consultas = generator_pagination(request, consultas);
     
    return render( request, 
                  'consulta/lista_consultas.html', 
                  {'consultas' : consultas, 'filtro_animal' : filtro_animal})

# Adiciona Animal 
def add_animal(request):
    if request.method == 'POST':
        form = AnimalForm(request.POST)

        if form.is_valid():
            animal = form.save(commit=False)
            cpf = request.POST.get("cpf")
            dono = Cliente.objects.get(cpf=cpf)
            animal.doneo =dono
            animal.save()
            # To create list agendar_consulta "Selecionar"  from add_animal_modal.html after save presssed
            return JsonResponse(
                {'id':animal.id, 
                 'nome' : animal.nome, 
                 'raca' : animal.raca})
        else:
            return JsonResponse({'errors': form.errors}, status=400)
    else:
        form = AnimalForm()

    return render(request, 'add_animal_modal.html', {'form':form})

# Edita Animal
@csrf_exempt
def edit_animal(request, pk):
    animal = get_object_or_404(Animal, pk=pk)
    if request.method == "POST":
        form = AnimalForm(request.POST, instance=animal)
        if form.is_valid():
            animal = form.save();
            return JsonResponse(
                {"success" : True,
                 'id':animal.id, 
                 "nome" : animal.nome,
                 "raca" : animal.raca })
        return JsonResponse({"success" : False, "errors":form.errors})
    
    return JsonResponse({"success" : False, "errors":"Método inválido."})
    

# Adiciona Cliente
def add_cliente(request):

    if request.method == 'POST':

        form = ClienteForm(request.POST)

        if form.is_valid():
            cliente = form.save()
            return JsonResponse({
                'id'  : cliente.id,
                'cpf' : cliente.cpf })
        else:
            return JsonResponse({'errors' : form.errors}, status=400)

    else:
        form = ClienteForm()


    return render(request, 'add_cliente_modal.html', {'formCliente' : form})

@login_required(login_url='login')
def lista_clientes(request):
    res = request.GET.get('cpf', '')
    clientes = Cliente.objects.all().prefetch_related('animais')

    if res:
        clientes = clientes.filter(cpf__icontains=res)
    
    paginator = Paginator(clientes, 5) # 10 clientes por página
    page_number = request.GET.get('page')
    clientes_pg = paginator.get_page(page_number)

    return render(request, 'cliente/lista_clientes.html', 
                  {'clientes':clientes_pg, 'filtro_cpf':res})

@login_required(login_url='login')
def edit_cliente(request, pk):
    cliente = get_object_or_404(Cliente, pk=pk)
    animais = cliente.animais.all()
    form = ClienteForm(instance=cliente)
    # Para o modal adicionar animal
    form_pet = AnimalForm()

    if request.method == 'POST':
        form = ClienteForm(request.POST, instance=cliente)
        if form.is_valid():
            form.save()
            return redirect('lista_clientes')

    #Dicionario de formulários para cada animal
    #Necessário utilizar uma custom tag no formulario alvo (edit_cliente.html)
    #para chamar o formulário com o correto id
    forms_pet = {}

    for animal in animais:
        forms_pet[animal.id] = AnimalForm(instance=animal)

    return render( request, 'cliente/edit_cliente.html', {
        'form' : form,
        'cliente' : cliente,
        'animais' : animais,
        'forms_pet' : forms_pet,
        'form_pet' :form_pet,
    })

# VETERINARIOS
from django.db.models import Q

@login_required(login_url='login')
def lista_veterinarios(request):
 
 # retira o parametro do request
 q = request.GET.get('q', '')
 veterinarios = Veterinario.objects.all()
 form = VeterinarioForm()

 # Filtro por nome o crmv
 if q:
     veterinarios = veterinarios.filter( Q(nome__icontains=q) | Q(crmv__icontains=q) )

 paginator = Paginator(veterinarios, 10) # 10 veterinários por página
 page_number = request.GET.get('page')
 veterinarios = paginator.get_page(page_number)

 return render(request, 'veterinario/lista_veterinarios.html', 
               {'veterinarios': veterinarios, 'form': form,'q': q})

def edit_veterinario(request, pk):

    veterinario = get_object_or_404(Veterinario, pk=pk)
    form = VeterinarioForm(instance=veterinario)

    if request.method == 'POST':
        form = VeterinarioForm(request.POST, instance=veterinario)
        
        if form.is_valid():
            form.save()
            return redirect('lista_veterinarios')
         
    return render( request, 
                   'veterinario/edit_veterinario.html', 
                   {'form': form, 'veterinario': veterinario})

def add_veterinario(request):
 
 form = VeterinarioForm()

 if request.method == 'POST':
    form = VeterinarioForm(request.POST)
    if form.is_valid():
        form.save()
        return JsonResponse({
                "success": True,
                "id": form.instance.id,
                "nome": form.cleaned_data['nome'],
                "crmv": form.cleaned_data['crmv'],
                "especialidade": form.cleaned_data['especialidade'],
                "contato": form.cleaned_data['contato']
                })
    else:
        return JsonResponse({'errors': form.errors}, status=400)
 
 return render(request, 'veterinario/add_veterinario_modal.html', {'form': form})


