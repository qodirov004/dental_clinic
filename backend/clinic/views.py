from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum
from django.utils import timezone
from django.db import transaction
from .models import Customer, Pet, MedicalRecord, Visit, VaccineSchedule, FollowUp, VisitFeedback
from .serializers import (
    CustomerSerializer, PetSerializer, MedicalRecordSerializer, 
    VisitSerializer, VaccineScheduleSerializer, FollowUpSerializer, VisitFeedbackSerializer
)
from billing.models import Invoice

class CustomerViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Customer.objects.all().order_by('-created_at')
    serializer_class = CustomerSerializer
    search_fields = ['name', 'phone']

    @action(detail=False, methods=['get'])
    def stats(self, request):
        today = timezone.now().date()
        total_customers = Customer.objects.count()
        total_pets = Pet.objects.count()
        todays_visits = Visit.objects.filter(arrived_at__date=today).count()
        
        total_debt = Invoice.objects.filter(status__in=['UNPAID', 'PARTIAL']).aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        paid_on_debts = Invoice.objects.filter(status='PARTIAL').annotate(paid=Sum('payments__amount')).aggregate(Sum('paid'))['paid__sum'] or 0
        total_debt = float(total_debt) - float(paid_on_debts)

        # New metrics for alerts
        overdue_followups = FollowUp.objects.filter(scheduled_date__lt=today, is_completed=False).count()
        upcoming_vaccinations = VaccineSchedule.objects.filter(next_date__range=[today, today + timezone.timedelta(days=7)]).count()

        return Response({
            "total_customers": total_customers,
            "total_pets": total_pets,
            "todays_visits": todays_visits,
            "total_debt": total_debt,
            "overdue_followups": overdue_followups,
            "upcoming_vaccinations": upcoming_vaccinations,
        })

class PetViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Pet.objects.all()
    serializer_class = PetSerializer
    search_fields = ['name', 'customer__name']
    filterset_fields = ['species', 'customer']

class MedicalRecordViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = MedicalRecord.objects.all().order_by('-date')
    serializer_class = MedicalRecordSerializer
    filterset_fields = ['pet', 'date']

class VisitViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Visit.objects.all().order_by('-arrived_at')
    serializer_class = VisitSerializer
    filterset_fields = ['status', 'arrived_at']

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        visit = self.get_object()
        data = request.data
        
        treatment_notes = data.get('treatment_notes', '')
        diagnosis = data.get('diagnosis', '')
        follow_up_date = data.get('follow_up_date')

        with transaction.atomic():
            visit.status = 'COMPLETED'
            visit.save()

            MedicalRecord.objects.create(
                pet=visit.pet,
                veterinarian=visit.veterinarian,
                record_type='TREATMENT',
                description=treatment_notes,
                diagnosis=diagnosis,
                treatment=treatment_notes,
                date=timezone.now(),
                follow_up_date=follow_up_date
            )

            if follow_up_date:
                FollowUp.objects.create(
                    visit=visit,
                    scheduled_date=follow_up_date,
                    description=f"Follow up for: {visit.purpose}"
                )

        return Response({"status": "Visit completed and record created"})

class FollowUpViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = FollowUp.objects.all()
    serializer_class = FollowUpSerializer
    filterset_fields = ['scheduled_date', 'is_completed']

class VisitFeedbackViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = VisitFeedback.objects.all()
    serializer_class = VisitFeedbackSerializer

class VaccineScheduleViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = VaccineSchedule.objects.all().order_by('next_date')
    serializer_class = VaccineScheduleSerializer
    filterset_fields = ['pet', 'next_date']
