header = `
<div class="col col-8">
    <div class="container">
        <div class="row flex-nowrap justify-content-start">
            <div id="logo" onclick="location.href='mealIdeasHome.html';" class="col g-0 col-1">
                <p class="text-center">T</p>        
            </div>
            <div id="headwrap" class="col d-none d-xxl-block col-8">
                <p>The01li3's Recipes</p>
            </div>
            <div id="search-div" class="col my-auto">
                <form class="input-group" onsubmit="fnGotoSearch(event)">
                    <input type="search" id="site-search" name="searchValue" class="form-control form-control-sm" list = "search-results" autocomplete="off" placeholder="Search"/>
                    <button type="submit" class="btn btn-outline-search"><i class="bi bi-search"></i></button>     
                    <datalist id="search-results">
                    </datalist>      
                </form>
            </div> 
        </div>
    </div>
</div>`
document.getElementById('headerBanner').innerHTML = header;

// Called by the header search form: onsubmit="fnGotoSearch(event)".
// pEvent is the form's submit event, passed in explicitly rather than relying on the
// browser's old global "event" variable, which isn't guaranteed to exist.
function fnGotoSearch(pEvent){
    pEvent.preventDefault(); // stop the form's default submit, we navigate ourselves below

    const vSearchParam = pEvent.target.elements.searchValue.value.trim();
    if (vSearchParam === "") {
        return;
    }

    // encodeURIComponent makes the text safe to put in a URL, e.g. "mac & cheese" becomes
    // "mac%20%26%20cheese". Without it, the "&" would end the searchValue early.
    window.location.href = "searchResults.html?searchValue=" + encodeURIComponent(vSearchParam);
}

// Sets up a recipe page: fills in the ingredients list, then wires up the Copy Ingredients button.
// The order inside matters: the copy button is created by fnPopulateIngredients,
// so the click handler can only be attached after that has run.
function fnSetupRecipePage() {
    const arrIngredients = fnFindIngredients();
    fnPopulateIngredients("ingredients", arrIngredients);
    document.getElementById("copyIngredientsBtn").addEventListener("click", copyIngredients);
}

// Runs the recipe setup automatically once the page's HTML and scripts have all loaded,
// so recipe pages don't need their own <script> to call it.
// DOMContentLoaded waits for searchDoc.js too, even though this file loads before it.
// body.js is also used on the home and search pages, which have no ingredients list,
// so it only runs when the page has a #ingredients div.
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("ingredients")) {
        fnSetupRecipePage();
    }
});

function fnPopulateIngredients(pDivId,pArrIngredients){

    Handlebars.registerHelper("inc", function(value, options) {
        return parseInt(value) + 1;
    });

    var vIngList = Handlebars.compile(`{{#each pArrIngredients}}
            <div class="form-check form-switch">
                <input class="form-check-input " type="checkbox" role="switch" value="" id="ingre{{inc @index}}">
                <label class="form-check-label" for="ingre{{inc @index}}">{{{this}}}</label>
            </div>
        {{/each}}`);

    const data = { pArrIngredients: pArrIngredients };

    document.getElementById(pDivId).innerHTML = vIngList(data);
    document.getElementById(pDivId).outerHTML += '<button class="btn btn-outline-copy" id="copyIngredientsBtn">Copy Ingredients</button>'
}

function copyIngredients() {
      var ingredientsDiv = document.getElementById("ingredients");
      if (!ingredientsDiv) {
        alert("Ingredients section not found.");
        return;
      }

      var textToCopy = ingredientsDiv.innerText.trim();
      if (!textToCopy) {
        alert("No ingredients to copy.");
        return;
      }

      navigator.clipboard.writeText(textToCopy).then(function () {
        alert("Ingredients copied to clipboard!");
      }).catch(function (err) {
        console.error("Clipboard API failed:", err);
        alert("Could not copy ingredients.");
      });
    }