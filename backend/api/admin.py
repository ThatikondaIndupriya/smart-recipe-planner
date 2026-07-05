from django.contrib import admin
from .models import UserProfile, Ingredient, Recipe, ShoppingList,Favorite,Rating

admin.site.register(UserProfile)
admin.site.register(Ingredient)
admin.site.register(Recipe)
admin.site.register(ShoppingList)
#admin.site.register(MealPlan)
admin.site.register(Favorite)
admin.site.register(Rating)
