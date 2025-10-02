// import from model
import * as model from './model.js';
import { MODAL_CLOSE_SEC } from './config.js';
// import recipeView
import recipeView from './views/recipeView.js';
import SearchView from './views/searchView.js';
import resultsView from './views/resultsView.js';
import paginationView from './views/paginationView.js';
import bookmarksView from './views/bookmarksView.js';
import addPecipeView from './views/addPecipeView.js';

// pollyfiling everything else
import 'core-js/stable';
// pollyfiling async await
import 'regenerator-runtime/runtime';
import { loadRecipe } from './model';
import searchView from './views/searchView.js';
import bookmarksView from './views/bookmarksView.js';

if (module.hot) {
  module.hot.accept();
}

const recipeContainer = document.querySelector('.recipe');

// NEW API URL (instead of the one shown in the video)
// https://forkify-api.jonas.io

///////////////////////////////////////

const controlRecipes = async function () {
  try {
    // getting id and hashchange
    const id = window.location.hash.slice(1);
    // console.log(id);

    // gaurd clause
    if (!id) return;

    // render spinner
    recipeView.renderSpinner();

    // 0) update results view to mark selected result
    resultsView.update(model.getSearchResultPage());

    bookmarksView.update(model.state.bookmarks);

    // Loading Recipe
    await model.loadRecipe(id); // this isn't returning anything, so we don't store it

    // Rendering Recipe
    recipeView.render(model.state.recipe);
  } catch (err) {
    alert(err);
    recipeView.renderError();
  }
};

const controlSearchResults = async function () {
  try {
    resultsView.renderSpinner();

    // getting query
    const query = searchView.getQuery();
    if (!query) return;

    // loading recipe
    await model.loadSearchResults(query);
    // console.log(model.state.search.results);

    // rendering recipe list
    // resultsView.render(model.state.search.results);
    resultsView.render(model.getSearchResultPage());

    // render initial pagination buttons
    paginationView.render(model.state.search);
  } catch (err) {
    alert(err);
    // recipeView.renderError();
  }
};

// buttons subscriber
const controlPagination = function (goToPage) {
  // console.log('pag controller');
  // console.log(goToPage);
  // render the result and new buttons
  //1. rendering new results
  resultsView.render(model.getSearchResultPage(goToPage));

  // 2. render new pagination buttons
  paginationView.render(model.state.search);
};

const controlServings = function (newServings) {
  // update the recipe servings (in state)
  model.updateServings(newServings);
  // udate the recipe view(ingredients) -> overwrite = to render again
  // recipeView.render(model.state.recipe);
  recipeView.update(model.state.recipe);
};

const controlAddBookmark = function () {
  // 1. Add/Remove bookmark
  if (!model.state.recipe.bookmarked) model.addBookmark(model.state.recipe);
  else model.deleteBookmark(model.state.recipe.id);

  // console.log(model.state.recipe);
  // 2.Update recipe view
  recipeView.update(model.state.recipe);

  // 3. Render bookarks
  bookmarksView.render(model.state.bookmarks);
};

const controlBookmarks = function () {
  bookmarksView.render(model.state.bookmarks);
};

const controlAddRecipe = async function (newRecipe) {
  try {
    // Show loading spiner
    addPecipeView.renderSpinner();

    // console.log(newRecipe);

    // Upload the new Recipe data
    await model.uploadRecipe(newRecipe);
    console.log(model.state.recipe);

    // Render Recipe
    recipeView.render(model.state.recipe);
    // display success message
    addPecipeView.renderMessage();
    // Render bookmarkview
    bookmarksView.render(model.state.bookmarks);
    // change ID in URL
    window.history.pushState(null, '', `#${model.state.recipe.id}`); // change URL without reloading -- pushState(the state, the title, the hash/URL)

    // Close form window
    setTimeout(function () {
      addPecipeView.toggleWindow();
    }, MODAL_CLOSE_SEC * 1000);
  } catch (err) {
    console.error('💥', err);
    addPecipeView.renderError(err.message);
  }
};

// subsciber
const init = function () {
  bookmarksView.addHandlerRender(controlBookmarks);
  recipeView.addHandlerRender(controlRecipes);
  recipeView.addHandlerUpdateServings(controlServings);
  recipeView.addHandlerAddBookmark(controlAddBookmark);
  searchView.addHandlerSearch(controlSearchResults);
  paginationView.addHandlerClick(controlPagination);
  addPecipeView.addHandlerUpload(controlAddRecipe);
};
init();
