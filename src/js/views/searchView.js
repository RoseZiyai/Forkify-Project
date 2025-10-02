class SearchView {
  _parentElement = document.querySelector('.search');

  getQuery() {
    const query = this._parentElement.querySelector('.search__field').value;
    this._clearInput();
    return query;
  }

  _clearInput() {
    return (this._parentElement.querySelector('.search__field').value = '');
  }

  // publisher
  addHandlerSearch(handler) {
    this._parentElement.addEventListener('submit', function (e) {
      // works for enter key and the button
      e.preventDefault(); // so the page won't reload
      handler();
    });
  }
}

export default new SearchView();
