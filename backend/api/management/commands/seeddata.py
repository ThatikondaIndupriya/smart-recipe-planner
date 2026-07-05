from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import Profile, Recipe, Ingredient
from datetime import date, timedelta

class Command(BaseCommand):
    help = 'Seed sample recipes and a demo user with ingredients.'

    def handle(self, *args, **options):
        demo_user, created = User.objects.get_or_create(username='demo', defaults={
            'email': 'demo@example.com'
        })
        if created:
            demo_user.set_password('demo1234')
            demo_user.save()
            Profile.objects.create(user=demo_user, dietary_preference='Vegetarian')

        recipes = [
            {
                'title': 'Tomato Pasta',
                'ingredients': [
                    {'name': 'Tomato', 'quantity': '3', 'unit': 'pieces'},
                    {'name': 'Pasta', 'quantity': '200', 'unit': 'grams'},
                    {'name': 'Garlic', 'quantity': '2', 'unit': 'pieces'},
                ],
                'steps': 'Boil pasta. Cook tomatoes and garlic. Mix together and serve.',
                'image_url': '/images/tomato-pasta.svg',
            },
            {
                'title': 'Vegetable Curry',
                'ingredients': [
                    {'name': 'Potato', 'quantity': '2', 'unit': 'pieces'},
                    {'name': 'Carrot', 'quantity': '1', 'unit': 'pieces'},
                    {'name': 'Coconut milk', 'quantity': '1', 'unit': 'liters'},
                ],
                'steps': 'Chop vegetables. Simmer with spices and coconut milk. Serve with rice.',
                'image_url': '/images/vegetable-curry.svg',
            },
            {
                'title': 'Omelette Delight',
                'ingredients': [
                    {'name': 'Eggs', 'quantity': '3', 'unit': 'pieces'},
                    {'name': 'Milk', 'quantity': '50', 'unit': 'ml'},
                    {'name': 'Cheese', 'quantity': '50', 'unit': 'grams'},
                ],
                'steps': 'Beat eggs with milk. Cook in a pan and add cheese. Fold and serve warm.',
                'image_url': '/images/omelette-delight.svg',
            },
            {
                'title': 'Avocado Salad',
                'ingredients': [
                    {'name': 'Avocado', 'quantity': '2', 'unit': 'pieces'},
                    {'name': 'Lemon', 'quantity': '1', 'unit': 'pieces'},
                    {'name': 'Olive oil', 'quantity': '2', 'unit': 'tbsp'},
                ],
                'steps': 'Cube avocado and toss with lemon juice, olive oil, and seasoning.',
                'image_url': '/images/recipe-background.svg',
            },
            {
                'title': 'Spicy Fried Rice',
                'ingredients': [
                    {'name': 'Rice', 'quantity': '200', 'unit': 'grams'},
                    {'name': 'Mixed vegetables', 'quantity': '150', 'unit': 'grams'},
                    {'name': 'Soy sauce', 'quantity': '2', 'unit': 'tbsp'},
                ],
                'steps': 'Stir-fry rice with vegetables and soy sauce until golden and fragrant.',
                'image_url': '/images/recipe-background.svg',
            },
            {
                'title': 'Berry Smoothie',
                'ingredients': [
                    {'name': 'Mixed berries', 'quantity': '150', 'unit': 'grams'},
                    {'name': 'Yogurt', 'quantity': '100', 'unit': 'grams'},
                    {'name': 'Honey', 'quantity': '1', 'unit': 'tbsp'},
                ],
                'steps': 'Blend berries, yogurt, and honey until smooth. Serve chilled.',
                'image_url': '/images/recipe-background.svg',
            },
            {
                'title': 'Mushroom Risotto',
                'ingredients': [
                    {'name': 'Mushrooms', 'quantity': '200', 'unit': 'grams'},
                    {'name': 'Arborio rice', 'quantity': '200', 'unit': 'grams'},
                    {'name': 'Parmesan', 'quantity': '50', 'unit': 'grams'},
                ],
                'steps': 'Cook rice slowly with stock and sautéed mushrooms until creamy.',
                'image_url': '/images/recipe-background.svg',
            },
        ]

        for recipe in recipes:
            Recipe.objects.update_or_create(
                title=recipe['title'],
                defaults={
                    'ingredients': recipe['ingredients'],
                    'steps': recipe['steps'],
                    'image_url': recipe['image_url'],
                },
            )

        Ingredient.objects.update_or_create(
            user=demo_user,
            name='Tomato',
            defaults={'quantity': 5, 'unit': 'pieces', 'expiry_date': date.today() + timedelta(days=4)},
        )
        Ingredient.objects.update_or_create(
            user=demo_user,
            name='Pasta',
            defaults={'quantity': 250, 'unit': 'grams', 'expiry_date': date.today() + timedelta(days=20)},
        )
        Ingredient.objects.update_or_create(
            user=demo_user,
            name='Eggs',
            defaults={'quantity': 6, 'unit': 'pieces', 'expiry_date': date.today() + timedelta(days=7)},
        )

        self.stdout.write(self.style.SUCCESS('Sample data seeded successfully.'))
