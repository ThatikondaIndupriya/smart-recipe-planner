from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('dashboard/', views.DashboardView.as_view(), name='dashboard'),
    path('ingredients/', views.IngredientListCreateView.as_view(), name='ingredients'),
    path('ingredients/<int:pk>/', views.IngredientDetailView.as_view(), name='ingredient_detail'),
    path('recipes/', views.RecipeListView.as_view(), name='recipes'),
    path('recommendations/', views.RecommendationView.as_view(), name='recommendations'),
    path('ai-suggestions/', views.AISuggestionView.as_view(), name='ai_suggestions'),
    path('shopping/', views.ShoppingListView.as_view(), name='shopping'),
    path('shopping/<int:pk>/', views.ShoppingDetailView.as_view(), name='shopping_detail'),
    path('shopping/add-missing/', views.AddMissingToShoppingView.as_view(), name='add_missing'),
    #path('mealplan/', views.MealPlanListView.as_view(), name='mealplan'),
    #path('mealplan/generate/', views.MealPlanGenerateView.as_view(), name='mealplan_generate'),
    #path('mealplan/swap/', views.MealPlanSwapView.as_view(), name='mealplan_swap'),
    path('favorites/<int:recipe_id>/', views.toggle_favorite),
    path('favorites/', views.user_favorites),
    path('ratings/<int:recipe_id>/', views.add_rating),
    path('ratings/view/<int:recipe_id>/', views.recipe_rating),
]
