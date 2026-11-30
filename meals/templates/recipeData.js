---
---
// The empty --- block above tells Jekyll to process this file (it's removed from the published version).
// Jekyll builds the varRecipes list below from every file in meals/_recipes/, so it's never edited by hand:
// to change a recipe's ingredients or tags, edit its file in meals/_recipes/ instead.
var varRecipes = [
{%- for recipe in site.recipes %}
	{
		"id": {{ recipe.path | split: "/" | last | remove: ".md" | jsonify }},
		"title": {{ recipe.title | jsonify }},
		"ingredients": {% if recipe.ingredients %}{{ recipe.ingredients | jsonify }}{% else %}[]{% endif %},
		"description": {{ recipe.description | default: "" | jsonify }},
		"mealType": {{ recipe.mealType | default: "" | jsonify }},
		"appliance": {{ recipe.appliance | default: "" | jsonify }},
		"diet": {{ recipe.diet | default: "" | jsonify }},
		"origin": {{ recipe.origin | default: "" | jsonify }},
		"utensils": {{ recipe.utensils | default: "" | jsonify }},
		"source": {{ recipe.source | default: "" | jsonify }}
	}{% unless forloop.last %},{% endunless %}
{%- endfor %}
];
