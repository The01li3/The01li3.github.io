// Search and ingredient-lookup code for the recipe pages.
// The recipe data itself (varRecipes) is in recipeData.js, which Jekyll builds from the files in meals/_recipes/.
// recipeData.js must be loaded before this file is used.

function fnSearch(vSearchParam) {

	var vRecipesIndex = lunr(function () {
		this.ref("id")
		this.field('title')
		this.field('ingredients')
		this.field('description')		
		this.field('mealType')
		this.field('appliance')
		this.field('diet')
		this.field('origin')		
		this.field('utensils')
	  	this.field('source')

		/*varRecipes.forEach(function (doc) {
		  this.add(doc)
		}, this) */


		varRecipes.forEach(function (doc) {
			this.add({
				id: doc.id,
				title: doc.title,
				ingredients: doc.ingredients.join(" "), // Convert array to space-separated string
				description: doc.description,
				mealType: doc.mealType,
				appliance: doc.appliance,
				diet: doc.diet,
				origin: doc.origin,
				utensils: doc.utensils,
				source: doc.source
			});
		}, this); // Pass `this` to keep the correct context
	});

	const vResultsHeader = document.getElementById("resultsHeader");
	const vResultList = document.getElementById("resultList");

	// Nothing to search for (e.g. searchResults.html opened directly, or an empty search box).
	const vQuery = (vSearchParam || "").trim();
	if (vQuery === "") {
		vResultsHeader.textContent = "Results";
		vResultList.innerHTML = "<p>Type something in the search box to find a recipe.</p>";
		return;
	}

	// Lunr treats some characters as search commands (e.g. "diet:vegetarian", "pasta~1", "rice^10").
	// Typing them by accident (e.g. "pasta:") makes Lunr throw an error and the page would show nothing,
	// so if the search fails, try again with those characters replaced by spaces.
	let vResult;
	try {
		vResult = vRecipesIndex.search(vQuery);
	} catch (err) {
		try {
			vResult = vRecipesIndex.search(vQuery.replace(/[:~^+\-*]/g, " "));
		} catch (err2) {
			vResult = [];
		}
	}

	// textContent (not innerHTML) so the search text is always shown as plain text.
	// The search text comes from the URL, which anyone can write, so putting it into innerHTML
	// would let a crafted link run its own code on this site.
	vResultsHeader.textContent = 'Results - "' + vQuery + '"';

	if (vResult.length === 0) {
		vResultList.innerHTML = "<p>No recipes found. Try a different word, like an ingredient or a cuisine.</p>";
		return;
	}

	Handlebars.registerHelper('helperSortAlpha', function (pSortArray) {	
		return pSortArray.sort().join(', ');
	});

	var vSearchResultsTemplate = Handlebars.compile(`
		<hr>
		{{#each this}}
			<a href = "{{id}}.html"><h2>{{title}}</h2></a>
			<p>Ingredients: {{helperSortAlpha ingredients}}</p>
			<hr>
		{{/each}}`);


	const varResult = vResult.map(function(item) {
		return varRecipes.find(function(vRecipe) {
			return item.ref === vRecipe.id;
		});
	});

	// innerHTML is safe here: Handlebars' {{ }} escapes the recipe values before inserting them.
	vResultList.innerHTML = vSearchResultsTemplate(varResult);
}

// Returns the ingredients for the recipe page currently open.
// Pages built by Jekyll say which recipe they are with data-recipe-id on the #ingredients div
// (taken from the recipe's file name in meals/_recipes/), so the page address doesn't matter.
// Older hand-written pages don't have it, so fall back to the page's file name,
// e.g. /meals/chanaMasala.html -> "chanaMasala". location.pathname is used (not location.href)
// because it never includes ?query or #hash parts, and ".html" is only removed if it's there.
// The pPageId argument is no longer needed and is ignored.
function fnFindIngredients(pPageId){
	const vIngredientsDiv = document.getElementById("ingredients");
	const vPageId = (vIngredientsDiv && vIngredientsDiv.dataset.recipeId)
		|| location.pathname.split("/").pop().replace(/\.html$/, "");

	const vRecipe = varRecipes.find(function(r) {
		return r.id === vPageId;
	});

	if (!vRecipe) {
		console.error('No recipe in searchDoc.js has the id "' + vPageId + '". Check the id matches the file name.');
		return [];
	}

	return vRecipe.ingredients;
}