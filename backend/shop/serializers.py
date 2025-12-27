from rest_framework import serializers
from .models import Product, Order, OrderItem

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    items_input = serializers.ListField(child=serializers.DictField(), write_only=True)
    client_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'customer', 'customer_name', 'client_name', 'total_price', 'status', 'created_at', 'items', 'items_input', 'latitude', 'longitude', 'source']

    def get_client_name(self, obj):
        if obj.customer:
            return obj.customer.name
        return obj.customer_name or "Mijozsiz"

    def create(self, validated_data):
        items_data = validated_data.pop('items_input')
        order = Order.objects.create(**validated_data)
        
        total_price = 0
        for item in items_data:
            product = Product.objects.get(id=item['product_id'])
            quantity = item['quantity']
            
            # Check stock
            if product.stock < quantity:
                raise serializers.ValidationError(f"Not enough stock for {product.name}")
            
            # Update stock
            product.stock -= quantity
            product.save()
            
            # Create OrderItem
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=product.price
            )
            total_price += (product.price * quantity)
            
        order.total_price = total_price
        order.save()
        return order
