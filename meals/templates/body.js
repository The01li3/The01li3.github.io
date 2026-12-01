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
                    <input type="search" id="site-search" name="searchValue" class="form-control form-control-sm" autocomplete="off" placeholder="Search"/>
                    <button type="submit" class="btn btn-outline-search"><i class="bi bi-search"></i></button>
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

// Sets up a recipe page: fills in the ingredients list, then shows and wires up the Copy Ingredients button.
// The button is part of the recipe layout (meals/_layouts/recipe.html) and starts hidden,
// so it only appears when there is something to copy.
function fnSetupRecipePage() {
    const arrIngredients = fnFindIngredients();
    fnPopulateIngredients("ingredients", arrIngredients);

    if (arrIngredients.length > 0) {
        const vCopyBtn = document.getElementById("copyIngredientsBtn");
        vCopyBtn.hidden = false;
        vCopyBtn.addEventListener("click", fnCopyIngredients);
    }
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

// Compiled once when the file loads, not every time it's used.
// @index counts from 0, which is fine: the ids only need to be different from each other
// so that clicking a label toggles its own switch.
// {{{this}}} (three brackets) lets an ingredient contain a link, e.g. Sushi Basics in Spam Musubi.
const vIngredientListTemplate = Handlebars.compile(`{{#each this}}
        <div class="form-check form-switch">
            <input class="form-check-input" type="checkbox" role="switch" id="ingre{{@index}}">
            <label class="form-check-label" for="ingre{{@index}}">{{{this}}}</label>
        </div>
    {{/each}}`);

function fnPopulateIngredients(pDivId, pArrIngredients) {
    document.getElementById(pDivId).innerHTML = vIngredientListTemplate(pArrIngredients);
}

// Copies the ingredients that are NOT switched on, one per line, ready to paste as a shopping list.
// Switching an ingredient on means "got it", so it's left out.
// textContent is used for the text, so a link in an ingredient copies as just its words.
function fnCopyIngredients() {
    const vCopyBtn = document.getElementById("copyIngredientsBtn");
    const arrUnticked = [];

    document.querySelectorAll("#ingredients .form-check").forEach(function (vRow) {
        if (!vRow.querySelector("input").checked) {
            arrUnticked.push(vRow.querySelector("label").textContent.trim());
        }
    });

    if (arrUnticked.length === 0) {
        fnShowButtonMessage(vCopyBtn, "Nothing left to copy");
        return;
    }

    navigator.clipboard.writeText(arrUnticked.join("\n")).then(function () {
        fnShowButtonMessage(vCopyBtn, "Copied " + arrUnticked.length + "!");
    }).catch(function (err) {
        console.error("Clipboard API failed:", err);
        fnShowButtonMessage(vCopyBtn, "Couldn't copy");
    });
}

// Briefly changes a button's text (e.g. "Copied 5!") then puts it back,
// instead of an alert() pop-up that has to be closed before you can carry on.
function fnShowButtonMessage(pButton, pMessage) {
    if (!pButton.dataset.originalText) {
        pButton.dataset.originalText = pButton.textContent;
    }
    pButton.textContent = pMessage;
    clearTimeout(pButton.messageTimer);
    pButton.messageTimer = setTimeout(function () {
        pButton.textContent = pButton.dataset.originalText;
    }, 2000);
}
