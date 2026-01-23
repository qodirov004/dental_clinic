from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count, Q
from django.contrib.auth import get_user_model
from clinic.models import Visit

User = get_user_model()

class StaffPerformanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Get all users who are veterinarians (assuming they are in group or have specific flag)
        # For now, let's take all users who have at least one visit assigned
        staff = User.objects.filter(
            Q(visits_conducted__isnull=False) | Q(is_staff=True)
        ).distinct()

        performance_data = []
        for member in staff:
            visits = Visit.objects.filter(veterinarian=member, status='COMPLETED')
            total_visits = visits.count()
            total_revenue = visits.aggregate(total=Sum('total_amount'))['total'] or 0
            
            performance_data.append({
                "id": member.id,
                "name": member.get_full_name() or member.username,
                "total_visits": total_visits,
                "total_revenue": total_revenue,
                "role": "Veterinarian" if member.is_staff else "Assistant"
            })

        return Response(performance_data)
