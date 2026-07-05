import random
from django.contrib.auth.models import User
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q
from rest_framework.permissions import IsAuthenticated
from django.db.models import Avg
from rest_framework.decorators import api_view, permission_classes

from .models import UserProfile, Ingredient, Recipe, ShoppingList,Favorite, Rating
from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    IngredientSerializer,
    RecipeSerializer,
    RecipeRecommendationSerializer,
    ShoppingListSerializer,
    #MealPlanSerializer,
    FavoriteSerializer,
    RatingSerializer,
)
from .utils import match_recipes, filter_expiring_soon

#DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': {'id': user.id, 'username': user.username, 'email': user.email},
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
        }, status=status.HTTP_201_CREATED)


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh = request.data.get('refresh')
            if refresh:
                token = RefreshToken(refresh)
                token.blacklist()
        except Exception:
            pass
        return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class ProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = UserProfileSerializer

    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile


class IngredientListCreateView(generics.ListCreateAPIView):
    serializer_class = IngredientSerializer

    def get_queryset(self):
        qs = Ingredient.objects.filter(user=self.request.user)
        if self.request.query_params.get('expiring_soon') == 'true':
            return filter_expiring_soon(list(qs), days=7)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class IngredientDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = IngredientSerializer

    def get_queryset(self):
        return Ingredient.objects.filter(user=self.request.user)


class RecipeListView(generics.ListAPIView):
    serializer_class = RecipeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        try:
            qs = Recipe.objects.all()

            search = self.request.query_params.get('search', '')
            food_type = self.request.query_params.get('food_type', '')

            # SEARCH
            if search:
                qs = qs.filter(title__icontains=search)

            # FOOD FILTER (SAFE)
            if food_type:
                food_type = food_type.strip().lower()

                if food_type in ['veg', 'vegetarian']:
                    qs = qs.filter(food_type='veg')

                elif food_type in ['nonveg', 'non-veg', 'non veg']:
                    qs = qs.filter(food_type='non-veg')

            return qs

        except Exception as e:
            print("RecipeListView Error:", e)
            return Recipe.objects.none()
        

        
class RecommendationView(APIView):

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):

        user_ingredients = Ingredient.objects.filter(
            user=request.user
        )

        ingredient_names = [

            i.name.lower()
            for i in user_ingredients
        ]

        recipes = Recipe.objects.all()

        recommendations = []

        for recipe in recipes:

            recipe_ingredients = [

                ing.lower()
                for ing in recipe.ingredients
            ]

            matched = [
                ing for ing in recipe_ingredients
                if ing in ingredient_names
            ]

            missing = [
                ing for ing in recipe_ingredients
                if ing not in ingredient_names
            ]

            match_percentage = 0

            if len(recipe_ingredients) > 0:

                match_percentage = (
                    len(matched)
                    / len(recipe_ingredients)
                ) * 100

            # IMPORTANT
            if match_percentage >= 40:

                recommendations.append({

    'id': recipe.id,
    'title': recipe.title,
    'ingredients': recipe.ingredients,
    'steps': recipe.steps,
    'image_url': recipe.image_url,
    'food_type': recipe.food_type,   # ADD THIS
    'match_percentage':
        round(match_percentage, 1),
    'matched_ingredients': matched,
    'missing_ingredients': missing,
})

        recommendations = sorted(
            recommendations,
            key=lambda x: x['match_percentage'],
            reverse=True
        )

        serializer =RecipeRecommendationSerializer(
            recommendations,
            many=True
        )

        return Response(serializer.data)


class AddMissingToShoppingView(APIView):
    """Add missing ingredients from a recipe to shopping list."""

    def post(self, request):
        recipe_id = request.data.get('recipe_id')
        try:
            recipe = Recipe.objects.get(pk=recipe_id)
        except Recipe.DoesNotExist:
            return Response({'detail': 'Recipe not found.'}, status=status.HTTP_404_NOT_FOUND)

        user_ingredients = {i.name.strip().lower() for i in Ingredient.objects.filter(user=request.user)}
        added = []
        for ing in recipe.ingredients or []:
            if ing.strip().lower() not in user_ingredients:
                item, created = ShoppingList.objects.get_or_create(
                    user=request.user,
                    item_name=ing.strip(),
                    defaults={'is_purchased': False},
                )
                if created:
                    added.append(item.item_name)

        return Response({'added': added, 'detail': f'Added {len(added)} items to shopping list.'})


class ShoppingListView(generics.ListCreateAPIView):
    serializer_class = ShoppingListSerializer

    def get_queryset(self):
        return ShoppingList.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ShoppingDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ShoppingListSerializer

    def get_queryset(self):
        return ShoppingList.objects.filter(user=self.request.user)

    def perform_update(self, serializer):

        shopping_item = serializer.save()

        # If marked as purchased
        if shopping_item.is_purchased:

            # Check if already exists in inventory
            exists = Ingredient.objects.filter(
                user=self.request.user,
                name__iexact=shopping_item.item_name
            ).exists()

            # Add automatically to inventory
            if not exists:
                Ingredient.objects.create(
                    user=self.request.user,
                    name=shopping_item.item_name,
                    quantity=1,
                    unit='pieces',
                    expiry_date='2030-01-01'
                )


#class MealPlanListView(generics.ListAPIView):
   # serializer_class = MealPlanSerializer

   # def get_queryset(self):
      #  return MealPlan.objects.filter(user=self.request.user)


#class MealPlanGenerateView(APIView):
    #def post(self, request):
        #MealPlan.objects.filter(user=request.user).delete()
        #recipes = list(Recipe.objects.all())
       # if not recipes:
         #   return Response({'detail': 'No recipes available to plan meals.'}, status=status.HTTP_400_BAD_REQUEST)

       # user_ingredients = Ingredient.objects.filter(user=request.user)
       # matches = match_recipes(user_ingredients, recipes)
       # sorted_recipes = [m['recipe'] for m in matches if m['match_percentage'] > 0]
       # if not sorted_recipes:
           # sorted_recipes = recipes

        #plans = []
       # meal_times = ['breakfast', 'lunch', 'dinner']

        #for day in DAYS:
            #for meal_time in meal_times:

             # recipe = random.choice(
               #   sorted_recipes[:max(3, len(sorted_recipes))])

             # plan = MealPlan.objects.create(user=request.user,
             #     day=day,meal_time=meal_time,recipe=recipe)

             # plans.append(plan)

       # serializer = MealPlanSerializer(plans, many=True)
       # return Response(serializer.data, status=status.HTTP_201_CREATED)


#class MealPlanSwapView(APIView):
    #def post(self, request):
      #  day = request.data.get('day')
       # recipe_id = request.data.get('recipe_id')
       # meal_time = request.data.get('meal_time')

        #if day not in DAYS:
           # return Response({'detail': 'Invalid day.'}, status=status.HTTP_400_BAD_REQUEST)

        #try:
           # recipe = Recipe.objects.get(pk=recipe_id)
        #except Recipe.DoesNotExist:
           # return Response({'detail': 'Recipe not found.'}, status=status.HTTP_404_NOT_FOUND)

        #plan, _ = MealPlan.objects.update_or_create(user=request.user,day=day,meal_time=meal_time,defaults={'recipe': recipe})
        #return Response(MealPlanSerializer(plan).data)


class AISuggestionView(APIView):
    """What can I cook today? — top matches using expiring ingredients first."""

    def get(self, request):
        user_ingredients = list(Ingredient.objects.filter(user=request.user))
        expiring = filter_expiring_soon(user_ingredients, days=7)
        expiring_names = {i.name.strip().lower() for i in expiring}

        recipes = Recipe.objects.all()
        matches = match_recipes(user_ingredients, recipes)

        suggestions = []
        for m in matches[:5]:
            if m['match_percentage'] < 30:
                continue
            uses_expiring = any(
                ing in expiring_names for ing in m['matched_ingredients']
            )
            recipe = m['recipe']
            suggestions.append({
    'id': recipe.id,
    'title': recipe.title,
    'ingredients': recipe.ingredients,
    'steps': recipe.steps,
    'food_type': recipe.food_type,
    'cooking_time': recipe.cooking_time,
    'match_percentage': m['match_percentage'],
    'matched_ingredients': m['matched_ingredients'],
    'missing_ingredients': m['missing_ingredients'],
    'uses_expiring_ingredients': uses_expiring,
    'image_url': recipe.image_url,
    'message': (
        f"You can make {recipe.title}! "
        f"({m['match_percentage']}% match)"
        + (" — uses ingredients expiring soon!" if uses_expiring else "")
    ),
})

        if not suggestions and matches:
            top = matches[0]
            suggestions.append({
    'id': top['recipe'].id,
    'title': top['recipe'].title,
    'ingredients': top['recipe'].ingredients,
    'steps': top['recipe'].steps,
    'food_type': top['recipe'].food_type,
    'cooking_time': top['recipe'].cooking_time,
    'match_percentage': top['match_percentage'],
    'matched_ingredients': top['matched_ingredients'],
    'missing_ingredients': top['missing_ingredients'],
    'uses_expiring_ingredients': False,
    'image_url': top['recipe'].image_url,
    'message': f"Closest match: {top['recipe'].title} ({top['match_percentage']}%)",
})

        return Response({
            'question': 'What can I cook today?',
            'suggestions': suggestions,
        })


class DashboardView(APIView):
    def get(self, request):
        user = request.user
        ingredients = Ingredient.objects.filter(user=user)
        expiring = filter_expiring_soon(list(ingredients), days=7)
        matches = sorted(match_recipes(ingredients, Recipe.objects.all()),
    key=lambda x: x['match_percentage'],
    reverse=True)[:5]

        rec_data = []
        for m in matches:
            r = m['recipe']
            rec_data.append({
                'id': r.id,
                'title': r.title,
                'ingredients': r.ingredients,
                'steps': r.steps,
                'image_url': r.image_url,
                'match_percentage': m['match_percentage'],
                'matched_ingredients': m['matched_ingredients'],
                'missing_ingredients': m['missing_ingredients'],
            })

        #meal_plans = MealPlan.objects.filter(user=user)

        return Response({
            'total_ingredients': ingredients.count(),
            'expiring_soon': IngredientSerializer(expiring, many=True).data,
            'recommended_recipes': rec_data,
            #'meal_plan_summary': MealPlanSerializer(meal_plans, many=True).data,
        })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_favorite(request, recipe_id):

    recipe = Recipe.objects.get(id=recipe_id)

    favorite, created = Favorite.objects.get_or_create(
        user=request.user,
        recipe=recipe
    )

    if not created:
        favorite.delete()

        return Response({
            "favorited": False
        })

    return Response({
        "favorited": True
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_favorites(request):

    favorites = Favorite.objects.filter(
        user=request.user
    )

    serializer = FavoriteSerializer(
        favorites,
        many=True
    )

    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_rating(request, recipe_id):

    recipe = Recipe.objects.get(id=recipe_id)

    rating_value = request.data.get('rating')

    rating_obj, created = Rating.objects.update_or_create(
        user=request.user,
        recipe=recipe,
        defaults={
            'rating': rating_value
        }
    )

    avg_rating = Rating.objects.filter(
        recipe=recipe
    ).aggregate(
        Avg('rating')
    )['rating__avg']

    return Response({
        "message": "Rating saved",
        "average_rating": round(avg_rating, 1)
    })

@api_view(['GET'])
def recipe_rating(request, recipe_id):

    recipe = Recipe.objects.get(id=recipe_id)

    avg_rating = Rating.objects.filter(
        recipe=recipe
    ).aggregate(
        Avg('rating')
    )['rating__avg']

    return Response({
        "average_rating": round(avg_rating or 0, 1)
    })