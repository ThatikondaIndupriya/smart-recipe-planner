from datetime import date, timedelta


def normalize_ingredient(name):
    return name.strip().lower()


def get_expiry_status(expiry_date):
    today = date.today()
    if expiry_date <= today + timedelta(days=3):
        return 'critical'
    if expiry_date <= today + timedelta(days=7):
        return 'warning'
    return 'ok'


def match_recipes(user_ingredients, recipes):
    user_set = {normalize_ingredient(i.name) for i in user_ingredients}
    results = []

    for recipe in recipes:
        recipe_ingredients = recipe.ingredients or []
        if not recipe_ingredients:
            continue

        normalized_recipe = [normalize_ingredient(i) for i in recipe_ingredients]
        matched = [ing for ing in normalized_recipe if ing in user_set]
        missing = [ing for ing in normalized_recipe if ing not in user_set]
        score = round((len(matched) / len(normalized_recipe)) * 100, 1)

        results.append({
            'recipe': recipe,
            'match_percentage': score,
            'matched_ingredients': matched,
            'missing_ingredients': missing,
        })

    results.sort(key=lambda x: x['match_percentage'], reverse=True)
    return results


def filter_expiring_soon(ingredients, days=7):
    cutoff = date.today() + timedelta(days=days)
    return [i for i in ingredients if i.expiry_date <= cutoff]
