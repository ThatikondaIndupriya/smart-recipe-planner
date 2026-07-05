from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import UserProfile, Ingredient, Recipe


RECIPES = [
    {
        'title': 'Classic Tomato Pasta',
        'ingredients': ['pasta', 'tomato', 'garlic', 'olive oil', 'basil', 'salt'],
        'steps': '1. Boil pasta.\n2. Sauté garlic in olive oil.\n3. Add chopped tomatoes.\n4. Toss pasta with sauce and basil.',
        'image_url': 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
    },
    {
        'title': 'Vegetable Stir Fry',
        'ingredients': ['bell pepper', 'broccoli', 'carrot', 'soy sauce', 'garlic', 'rice'],
        'steps': '1. Chop vegetables.\n2. Stir fry garlic.\n3. Add veggies and soy sauce.\n4. Serve over rice.',
        'image_url': 'https://images.unsplash.com/photo-1512058564366-7d9a9c8e8b1e?w=400',
    },
    {
        'title': 'Chicken Curry',
        'ingredients': ['chicken', 'onion', 'tomato', 'curry powder', 'coconut milk', 'rice'],
        'steps': '1. Brown chicken.\n2. Cook onion and tomato.\n3. Add curry powder and coconut milk.\n4. Simmer and serve with rice.',
        'image_url': 'https://images.unsplash.com/photo-1603894584371-6e086c1a7f2a?w=400',
    },
    {
        'title': 'Greek Salad',
        'ingredients': ['cucumber', 'tomato', 'olive oil', 'feta cheese', 'olives', 'lettuce'],
        'steps': '1. Chop vegetables.\n2. Combine in bowl.\n3. Add feta and olives.\n4. Drizzle olive oil.',
        'image_url': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400',
    },
    {
        'title': 'Avocado Toast',
        'ingredients': ['bread', 'avocado', 'lemon', 'salt', 'pepper'],
        'steps': '1. Toast bread.\n2. Mash avocado with lemon, salt, pepper.\n3. Spread on toast.',
        'image_url': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400',
    },
    {
        'title': 'Mushroom Omelette',
        'ingredients': ['eggs', 'mushroom', 'butter', 'cheese', 'salt', 'pepper'],
        'steps': '1. Sauté mushrooms in butter.\n2. Beat eggs.\n3. Cook omelette, add mushrooms and cheese.\n4. Fold and serve.',
        'image_url': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400',
    },
    {
        'title': 'Beef Tacos',
        'ingredients': ['ground beef', 'tortilla', 'lettuce', 'tomato', 'cheese', 'onion'],
        'steps': '1. Cook seasoned beef.\n2. Warm tortillas.\n3. Fill with beef and toppings.',
        'image_url': 'https://images.unsplash.com/photo-1565299585323-38c6b0865b47?w=400',
    },
    {
        'title': 'Banana Smoothie',
        'ingredients': ['banana', 'milk', 'honey', 'yogurt'],
        'steps': '1. Blend all ingredients until smooth.\n2. Serve chilled.',
        'image_url': 'https://images.unsplash.com/photo-1505252585467-04c158a3cf0a?w=400',
    },
]


class Command(BaseCommand):
    help = 'Seed sample recipes and demo user ingredients'

    def handle(self, *args, **options):
        for r in RECIPES:
            Recipe.objects.update_or_create(title=r['title'], defaults=r)

        self.stdout.write(self.style.SUCCESS(f'Seeded {len(RECIPES)} recipes'))

        user, created = User.objects.get_or_create(
            username='demo',
            defaults={'email': 'demo@recipeplanner.com'},
        )
        if created:
            user.set_password('demo12345')
            user.save()
            UserProfile.objects.create(user=user, full_name='Demo User', dietary_preference='none')
            self.stdout.write(self.style.SUCCESS('Created demo user (demo / demo12345)'))

        today = date.today()
        sample_ingredients = [
            ('tomato', 4, 'pieces', today + timedelta(days=2)),
            ('pasta', 500, 'grams', today + timedelta(days=30)),
            ('garlic', 3, 'pieces', today + timedelta(days=14)),
            ('olive oil', 1, 'liters', today + timedelta(days=60)),
            ('eggs', 6, 'pieces', today + timedelta(days=5)),
            ('mushroom', 200, 'grams', today + timedelta(days=6)),
            ('banana', 3, 'pieces', today + timedelta(days=4)),
            ('milk', 1, 'liters', today + timedelta(days=8)),
            ('bread', 1, 'pieces', today + timedelta(days=3)),
            ('avocado', 2, 'pieces', today + timedelta(days=1)),
        ]

        Ingredient.objects.filter(user=user).delete()
        for name, qty, unit, expiry in sample_ingredients:
            Ingredient.objects.create(
                user=user, name=name, quantity=qty, unit=unit, expiry_date=expiry
            )

        self.stdout.write(self.style.SUCCESS(f'Seeded {len(sample_ingredients)} ingredients for demo user'))
