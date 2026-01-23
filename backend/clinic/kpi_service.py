from django.db.models import Sum, Count, Avg
from django.utils import timezone
from .models import Visit, VisitFeedback
from users.models import User
from datetime import timedelta

class KPIService:
    @staticmethod
    def get_doctor_stats(doctor_id, period='month'):
        """
        Calculate KPI for a specific doctor.
        Metrics:
        - Total Visits (Count)
        - Total Revenue (Sum of Visit.total_amount)
        - Average Rating (Avg of VisitFeedback.rating)
        """
        today = timezone.now().date()
        
        if period == 'week':
            start_date = today - timedelta(days=7)
        elif period == 'month':
            start_date = today - timedelta(days=30)
        else:
            start_date = today - timedelta(days=365) # Year default
            
        visits_qs = Visit.objects.filter(
            veterinarian_id=doctor_id,
            status='COMPLETED',
            arrived_at__date__gte=start_date
        )
        
        total_visits = visits_qs.count()
        total_revenue = visits_qs.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        
        # Calculate Rating
        # Feedback is linked to Visit, so we filter feedbacks where visit__veterinarian_id == doctor_id
        avg_rating = VisitFeedback.objects.filter(
            visit__veterinarian_id=doctor_id,
            created_at__date__gte=start_date
        ).aggregate(Avg('rating'))['rating__avg'] or 0
        
        # Calculate 'Urgency Score' (just count of CRITICAL/HIGH cases handled)
        critical_cases = visits_qs.filter(urgency_level__in=['HIGH', 'CRITICAL']).count()
        
        return {
            "period": period,
            "total_visits": total_visits,
            "total_revenue": total_revenue,
            "avg_rating": round(avg_rating, 1),
            "critical_cases_handled": critical_cases
        }

    @staticmethod
    def get_clinic_overview():
        """Get leaderboard or overview logic"""
        # Top 5 doctors by revenue this month
        today = timezone.now().date()
        start_date = today - timedelta(days=30)
        
        top_doctors = User.objects.filter(role='VETERINARIAN').annotate(
            monthly_revenue=Sum('visits_conducted__total_amount', filter=models.Q(visits_conducted__arrived_at__date__gte=start_date, visits_conducted__status='COMPLETED'))
        ).order_by('-monthly_revenue')[:5]
        
        return top_doctors
