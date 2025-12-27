from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CustomerViewSet, PetViewSet, MedicalRecordViewSet, VisitViewSet, VaccineScheduleViewSet

router = DefaultRouter()
router.register(r'customers', CustomerViewSet)
router.register(r'pets', PetViewSet)
router.register(r'medical-records', MedicalRecordViewSet)
router.register(r'visits', VisitViewSet)
router.register(r'vaccines', VaccineScheduleViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
