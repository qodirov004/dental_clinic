from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Count
from .models import Product, Order, OrderItem
from .serializers import ProductSerializer, OrderSerializer

class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filterset_fields = ['category', 'name']
    search_fields = ['name', 'description']

class OrderViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    filterset_fields = ['status', 'customer', 'source']

    @action(detail=False, methods=['get'])
    def stats(self, request):
        total_sales = Order.objects.aggregate(total=Sum('total_price'))['total'] or 0
        order_count = Order.objects.count()
        
        # Category stats
        category_stats = OrderItem.objects.values('product__category').annotate(
            total_value=Sum('price'),
            total_quantity=Sum('quantity')
        ).order_by('-total_value')

        # Weekly dynamics (last 7 entries for demo)
        weekly_dynamics = Order.objects.order_by('-created_at')[:7]
        
        return Response({
            "total_sales": total_sales,
            "order_count": order_count,
            "category_stats": category_stats,
            "recent_orders": OrderSerializer(weekly_dynamics, many=True).data
        })
