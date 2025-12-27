from django.core.management.base import BaseCommand
from users.models import User

class Command(BaseCommand):
    help = 'Creates a Shop Manager user'

    def handle(self, *args, **kwargs):
        # Create or Update Shop Manager (admin1)
        user, created = User.objects.get_or_create(
            username='admin1',
            defaults={
                'email': 'shop@vettakhirov.com',
                'role': User.Role.SHOP_MANAGER
            }
        )
        user.set_password('admin1')
        user.role = User.Role.SHOP_MANAGER # Ensure role is correct if user existed
        user.save()
        
        if created:
            self.stdout.write(self.style.SUCCESS('Successfully created shop manager user: admin1 / admin1'))
        else:
            self.stdout.write(self.style.SUCCESS('Successfully updated shop manager user: admin1 / admin1'))

        # Create or Update Admin (admin)
        admin_user, admin_created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@example.com',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True
            }
        )
        admin_user.set_password('admin')
        admin_user.save()

        if admin_created:
             self.stdout.write(self.style.SUCCESS('Successfully created admin user: admin / admin'))
        else:
             self.stdout.write(self.style.SUCCESS('Successfully updated admin user: admin / admin'))
