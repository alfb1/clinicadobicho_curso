"""
URL configuration for ClinicaDoBicho project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from core.api.views import ClienteViewSet, AnimalViewSet, VeterinarioViewSet, ConsultaViewSet
from core.api.auth import MyTokenObtainPairView, MyTokenRefreshView
from core.views import LogoutView

router = routers.DefaultRouter()
router.register(r'clientes', ClienteViewSet, basename="cliente")
router.register(r'animais', AnimalViewSet, basename="animal")
router.register(r'veterinarios', VeterinarioViewSet, basename="veterinario")
router.register(r'consultas', ConsultaViewSet, basename="consulta")



urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('core.urls')),
    path("api/", include(router.urls)),
    path("api-auth/", include("rest_framework.urls")),
    path("api/login/",MyTokenObtainPairView.as_view(), name="token_obtain_pai" ),
    path("api/auth/logout/", LogoutView.as_view(), name="token_logout"),
    path('api/auth/refresh/', MyTokenRefreshView.as_view(), name='token_refresh'),

]



