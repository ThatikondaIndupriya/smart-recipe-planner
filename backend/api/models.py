from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    full_name = models.CharField(max_length=150, blank=True)
   
    def __str__(self):
        return f'{self.user.username} profile'


class Ingredient(models.Model):
    UNIT_CHOICES = [
        ('kg', 'Kilograms'),
        ('grams', 'Grams'),
        ('liters', 'Liters'),
        ('pieces', 'Pieces'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ingredients')
    name = models.CharField(max_length=100)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=20, choices=UNIT_CHOICES, default='pieces')
    expiry_date = models.DateField()

    class Meta:
        ordering = ['expiry_date']

    def __str__(self):
        return f'{self.name} ({self.user.username})'

class Recipe(models.Model):

    MEAL_TYPES = [ 
        ('breakfast', 'Breakfast'),
        ('lunch', 'Lunch'),
        ('dinner', 'Dinner'),
        ('snack', 'Snack'),
    ]

    FOOD_TYPES = [
    ('veg', 'Veg'),
    ('non-veg', 'Non-Veg'),
    ]

    title = models.CharField(max_length=200)

    meal_type = models.CharField(
        max_length=20,
        choices=MEAL_TYPES,
        default='lunch'
    )

    food_type = models.CharField(
    max_length=20,
    choices=[
        ('veg', 'Veg'),
        ('non-veg', 'Non-Veg')
    ],
    default='veg'

)


    ingredients = models.JSONField(
        help_text='List of ingredient name strings'
    )

    steps = models.TextField()

    image_url = models.URLField(
        max_length=500,
        blank=True
    )

    cooking_time = models.PositiveIntegerField(
        default=15,
        help_text='Cooking time in minutes'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.title} ({self.meal_type})"


class ShoppingList(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='shopping_items')
    item_name = models.CharField(max_length=100)
    is_purchased = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.item_name} ({self.user.username})'


#class MealPlan(models.Model):

    #DAY_CHOICES = [
       # ('Monday', 'Monday'),
       # ('Tuesday', 'Tuesday'),
        #('Wednesday', 'Wednesday'),
        #('Thursday', 'Thursday'),
       # ('Friday', 'Friday'),
       # ('Saturday', 'Saturday'),
       # ('Sunday', 'Sunday'),]

    #MEAL_TYPES = [
       # ('breakfast', 'Breakfast'),
       # ('lunch', 'Lunch'),
       # ('dinner', 'Dinner'),
        #('snack', 'Snack'),]

    #user = models.ForeignKey(
       # User,
       # on_delete=models.CASCADE,
       # related_name='meal_plans')

    #day = models.CharField(
        #max_length=10,
        #choices=DAY_CHOICES)

    #meal_type = models.CharField(
       # max_length=20,
        #choices=MEAL_TYPES,
      #  default='lunch')

    #recipe = models.ForeignKey(Recipe,on_delete=models.CASCADE,related_name='meal_plans')

    #created_at = models.DateTimeField(auto_now_add=True)

    #class Meta:
        #unique_together = ['user', 'day', 'meal_type']
        #ordering = ['day', 'meal_type']

    #def __str__(self):
        #return f'{self.user.username} - {self.day} - {self.meal_type}: {self.recipe.title}'
class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    recipe = models.ForeignKey('Recipe', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'recipe')

    def __str__(self):
        return f"{self.user.username} - {self.recipe.title}"


class Rating(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    recipe = models.ForeignKey('Recipe', on_delete=models.CASCADE)
    rating = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'recipe')

    def __str__(self):
        return f"{self.recipe.title} - {self.rating}"
