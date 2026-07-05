from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import UserProfile, Ingredient, Recipe, ShoppingList,Favorite,Rating
from .utils import get_expiry_status


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    full_name = serializers.CharField(
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User

        fields = [
            'username',
            'email',
            'password',
            'full_name'
        ]

    def validate(self, attrs):
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({
                'email': 'Email already registered.'
            })

        validate_password(attrs['password'])

        return attrs

    def create(self, validated_data):
        full_name = validated_data.pop('full_name', '')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
        )

        UserProfile.objects.create(
            user=user,
            full_name=full_name
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email')

    class Meta:
        model = UserProfile
        fields = ['username', 'email', 'full_name']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if 'email' in user_data:
            instance.user.email = user_data['email']
            instance.user.save()
        return super().update(instance, validated_data)


class IngredientSerializer(serializers.ModelSerializer):
    expiry_status = serializers.SerializerMethodField()

    class Meta:
        model = Ingredient
        fields = ['id', 'name', 'quantity', 'unit', 'expiry_date', 'expiry_status']
        read_only_fields = ['expiry_status']

    def get_expiry_status(self, obj):
        return get_expiry_status(obj.expiry_date)


class RecipeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Recipe
        fields = '__all__'
    #'id',
    #'title',
    #'meal_type',
    #'food_type',
    #'ingredients',
    #'steps',
    #'image_url',
    #'cooking_time'



class RecipeRecommendationSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    ingredients = serializers.ListField()
    steps = serializers.CharField()
    image_url = serializers.CharField(allow_blank=True)

    # ADD THIS
    food_type = serializers.CharField()

    match_percentage = serializers.FloatField()
    matched_ingredients = serializers.ListField()
    missing_ingredients = serializers.ListField()


class ShoppingListSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShoppingList
        fields = ['id', 'item_name', 'is_purchased', 'created_at']
        read_only_fields = ['created_at']


#class MealPlanSerializer(serializers.ModelSerializer):

    #recipe_title = serializers.CharField(
        #source='recipe.title',
        #read_only=True
    #)

    #recipe_image = serializers.CharField(
        #source='recipe.image_url',
        #read_only=True
    #)

   # meal_type = serializers.CharField()

    #class Meta:
        #model = MealPlan

        #fields = ['id','day','meal_type','recipe','recipe_title','recipe_image',]


class DashboardSerializer(serializers.Serializer):
    total_ingredients = serializers.IntegerField()
    expiring_soon = IngredientSerializer(many=True)
    recommended_recipes = RecipeRecommendationSerializer(many=True)
    #meal_plan_summary = MealPlanSerializer(many=True)

class FavoriteSerializer(serializers.ModelSerializer):
    recipe_title = serializers.CharField(source='recipe.title', read_only=True)

    class Meta:
        model = Favorite
        fields = '__all__'


class RatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rating
        fields = '__all__'