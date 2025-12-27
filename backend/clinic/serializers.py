from rest_framework import serializers
from .models import Customer, Pet, MedicalRecord, Visit, VaccineSchedule, FollowUp, VisitFeedback
from users.serializers import UserSerializer

class VaccineScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = VaccineSchedule
        fields = '__all__'

class PetSerializer(serializers.ModelSerializer):
    vaccines = VaccineScheduleSerializer(many=True, read_only=True)
    age = serializers.ReadOnlyField()
    customer_name = serializers.CharField(source='customer.name', read_only=True)

    class Meta:
        model = Pet
        fields = '__all__'
        extra_kwargs = {'customer': {'required': False}}

class CustomerSerializer(serializers.ModelSerializer):
    pets = PetSerializer(many=True, required=False)

    class Meta:
        model = Customer
        fields = '__all__'

    def create(self, validated_data):
        pets_data = validated_data.pop('pets', [])
        customer = Customer.objects.create(**validated_data)
        for pet_data in pets_data:
            Pet.objects.create(customer=customer, **pet_data)
        return customer

class MedicalRecordSerializer(serializers.ModelSerializer):
    vet_name = serializers.CharField(source='veterinarian.username', read_only=True)

    class Meta:
        model = MedicalRecord
        fields = '__all__'

class FollowUpSerializer(serializers.ModelSerializer):
    class Meta:
        model = FollowUp
        fields = '__all__'

class VisitFeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisitFeedback
        fields = '__all__'

class VisitSerializer(serializers.ModelSerializer):
    pet_name = serializers.CharField(source='pet.name', read_only=True)
    customer_name = serializers.CharField(source='pet.customer.name', read_only=True)
    veterinarian_name = serializers.CharField(source='veterinarian.username', read_only=True)
    queue_number_str = serializers.SerializerMethodField()
    follow_up = FollowUpSerializer(read_only=True)
    feedback = VisitFeedbackSerializer(read_only=True)

    class Meta:
        model = Visit
        fields = '__all__'

    def get_queue_number_str(self, obj):
        if obj.queue_number is not None:
            return f"{obj.queue_number:03d}"
        return "---"
