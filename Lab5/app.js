const {
  useState,
  useEffect
} = React;
const STAR_VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

// 1. Star Emoji Display (e.g. 3.5 -> ⭐⭐⭐½)
function RatingEmoji({
  rating
}) {
  const stars = "⭐".repeat(Math.floor(rating)) + (rating % 1 !== 0 ? "½" : "");
  return /*#__PURE__*/React.createElement("span", {
    className: "rating-emojis"
  }, stars);
}

// 2. Interactive Star Rating Buttons
function StarPicker({
  value,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "star-picker"
  }, STAR_VALUES.map(val => /*#__PURE__*/React.createElement("button", {
    key: val,
    type: "button",
    className: `star-pill ${value === val ? "active" : ""}`,
    onClick: () => onChange(val)
  }, val, " ⭐")));
}

// 3. Top Navigation Header
function Header({
  totalFilms,
  avgRating,
  isFormOpen,
  onToggleForm,
  onResetDefaults
}) {
  return /*#__PURE__*/React.createElement("header", {
    className: "header"
  }, /*#__PURE__*/React.createElement("div", {
    className: "header-container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "letterboxd-dots"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot dot-orange"
  }), /*#__PURE__*/React.createElement("span", {
    className: "dot dot-green"
  }), /*#__PURE__*/React.createElement("span", {
    className: "dot dot-blue"
  })), /*#__PURE__*/React.createElement("h1", {
    className: "brand-title"
  }, "WATCHLIST")), /*#__PURE__*/React.createElement("div", {
    className: "header-actions"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stats-bar"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", {
    className: "stat-number"
  }, totalFilms), " FILMS"), /*#__PURE__*/React.createElement("span", {
    className: "stat-divider"
  }, "/"), /*#__PURE__*/React.createElement("span", null, "AVG ", /*#__PURE__*/React.createElement("strong", {
    className: "stat-number"
  }, avgRating), " ⭐")), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-secondary",
    onClick: onResetDefaults
  }, "Reset Defaults"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `btn ${isFormOpen ? "btn-secondary" : "btn-primary"}`,
    onClick: onToggleForm
  }, isFormOpen ? "Close" : "+ Log Film"))));
}

// 4. Form for Searching TMDB & Adding a Movie
function MovieForm({
  onAddMovie,
  onClose
}) {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    const res = await fetch(`/api/movies/search?query=${encodeURIComponent(query.trim())}`);
    const data = await res.json();
    setSearchResults(data.results || []);
  }
  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedMovie) return;
    onAddMovie({
      ...selectedMovie,
      id: Date.now(),
      rating,
      review: review.trim() || "Comment"
    });
    onClose();
  }
  return /*#__PURE__*/React.createElement("section", {
    className: "form-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "form-header"
  }, /*#__PURE__*/React.createElement("h2", null, "Log a Movie"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn-close",
    onClick: onClose
  }, "×")), !selectedMovie ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("form", {
    className: "search-box",
    onSubmit: handleSearch
  }, /*#__PURE__*/React.createElement("input", {
    type: "text",
    placeholder: "Search movie title...",
    value: query,
    onChange: e => setQuery(e.target.value),
    className: "input-text"
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary"
  }, "Search")), searchResults.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "search-dropdown"
  }, searchResults.map(m => /*#__PURE__*/React.createElement("div", {
    key: m.id,
    className: "search-item",
    onClick: () => setSelectedMovie(m)
  }, m.poster_path ? /*#__PURE__*/React.createElement("img", {
    src: m.poster_path,
    alt: m.title,
    className: "thumb-img"
  }) : /*#__PURE__*/React.createElement("div", {
    className: "thumb-placeholder"
  }, "🎬"), /*#__PURE__*/React.createElement("div", {
    className: "search-item-info"
  }, /*#__PURE__*/React.createElement("strong", null, m.title), /*#__PURE__*/React.createElement("span", {
    className: "search-item-year"
  }, "(", m.year, ")"), /*#__PURE__*/React.createElement("p", {
    className: "search-item-overview"
  }, m.overview.slice(0, 110), "...")))))) : /*#__PURE__*/React.createElement("form", {
    onSubmit: handleSubmit,
    className: "selected-movie-form"
  }, /*#__PURE__*/React.createElement("div", {
    className: "selected-preview"
  }, selectedMovie.poster_path ? /*#__PURE__*/React.createElement("img", {
    src: selectedMovie.poster_path,
    alt: selectedMovie.title,
    className: "selected-poster"
  }) : /*#__PURE__*/React.createElement("div", {
    className: "selected-placeholder"
  }, "🎬"), /*#__PURE__*/React.createElement("div", {
    className: "selected-details"
  }, /*#__PURE__*/React.createElement("h3", null, selectedMovie.title, " ", /*#__PURE__*/React.createElement("span", {
    className: "text-muted"
  }, "(", selectedMovie.year, ")")), /*#__PURE__*/React.createElement("p", {
    className: "selected-synopsis"
  }, selectedMovie.overview), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn-link",
    onClick: () => setSelectedMovie(null)
  }, "Change Movie"))), /*#__PURE__*/React.createElement("div", {
    className: "form-field"
  }, /*#__PURE__*/React.createElement("label", {
    className: "field-label"
  }, "Rating: ", /*#__PURE__*/React.createElement(RatingEmoji, {
    rating: rating
  }), " (", rating, " / 5)"), /*#__PURE__*/React.createElement(StarPicker, {
    value: rating,
    onChange: setRating
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-field"
  }, /*#__PURE__*/React.createElement("label", {
    className: "field-label"
  }, "Comment / Review:"), /*#__PURE__*/React.createElement("textarea", {
    rows: "3",
    className: "input-textarea",
    placeholder: "Write a comment...",
    value: review,
    onChange: e => setReview(e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-footer"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary"
  }, "Save to Watchlist"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-secondary",
    onClick: onClose
  }, "Cancel"))));
}

// 5. Individual Watchlist Movie Card
function MovieCard({
  movie,
  onRemove,
  onUpdateReview
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editRating, setEditRating] = useState(movie.rating);
  const [editReview, setEditReview] = useState(movie.review);
  function handleSaveEdit(e) {
    e.preventDefault();
    onUpdateReview(movie.id, editRating, editReview.trim());
    setIsEditing(false);
  }
  return /*#__PURE__*/React.createElement("article", {
    className: "movie-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "poster-container"
  }, movie.poster_path ? /*#__PURE__*/React.createElement("img", {
    src: movie.poster_path,
    alt: movie.title,
    className: "poster-image"
  }) : /*#__PURE__*/React.createElement("div", {
    className: "poster-fallback"
  }, /*#__PURE__*/React.createElement("span", {
    className: "fallback-icon"
  }, "🎬"), /*#__PURE__*/React.createElement("span", {
    className: "fallback-title"
  }, movie.title)), /*#__PURE__*/React.createElement("div", {
    className: "rating-badge"
  }, /*#__PURE__*/React.createElement(RatingEmoji, {
    rating: movie.rating
  }))), /*#__PURE__*/React.createElement("div", {
    className: "card-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "movie-meta"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "movie-title"
  }, movie.title), /*#__PURE__*/React.createElement("span", {
    className: "movie-year"
  }, movie.year)), /*#__PURE__*/React.createElement("div", {
    className: "rating-row"
  }, /*#__PURE__*/React.createElement(RatingEmoji, {
    rating: movie.rating
  }), /*#__PURE__*/React.createElement("span", {
    className: "rating-score-num"
  }, "(", movie.rating.toFixed(1), " / 5)")), isEditing ? /*#__PURE__*/React.createElement("form", {
    className: "edit-box",
    onSubmit: handleSaveEdit
  }, /*#__PURE__*/React.createElement(StarPicker, {
    value: editRating,
    onChange: setEditRating
  }), /*#__PURE__*/React.createElement("textarea", {
    rows: "2",
    className: "input-textarea input-small",
    value: editReview,
    onChange: e => setEditReview(e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    className: "edit-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn btn-primary btn-sm"
  }, "Save"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn btn-secondary btn-sm",
    onClick: () => setIsEditing(false)
  }, "Cancel"))) : /*#__PURE__*/React.createElement("div", {
    className: "review-box"
  }, /*#__PURE__*/React.createElement("p", {
    className: "review-text"
  }, movie.review || "No comment.")), /*#__PURE__*/React.createElement("div", {
    className: "card-actions"
  }, !isEditing && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn-card-action",
    onClick: () => setIsEditing(true)
  }, "Edit"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "btn-card-action btn-danger",
    onClick: () => onRemove(movie.id)
  }, "Remove"))));
}

// 6. Main App Component
function App() {
  const [movies, setMovies] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Load saved movies from localStorage on startup, or fetch defaults from server
  useEffect(() => {
    const saved = localStorage.getItem("lab5_movies");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0) {
        setMovies(parsed);
        return;
      }
    }
    loadDefaultMovies();
  }, []);
  function saveMovies(updatedList) {
    setMovies(updatedList);
    localStorage.setItem("lab5_movies", JSON.stringify(updatedList));
  }
  async function loadDefaultMovies() {
    const res = await fetch("/api/movies/default");
    const data = await res.json();
    saveMovies(data.movies || []);
  }
  function handleAddMovie(newMovie) {
    saveMovies([newMovie, ...movies]);
  }
  function handleRemoveMovie(id) {
    saveMovies(movies.filter(m => m.id !== id));
  }
  function handleUpdateReview(id, newRating, newReview) {
    saveMovies(movies.map(m => m.id === id ? {
      ...m,
      rating: newRating,
      review: newReview
    } : m));
  }
  const avgRating = movies.length ? (movies.reduce((sum, m) => sum + m.rating, 0) / movies.length).toFixed(1) : "0.0";
  return /*#__PURE__*/React.createElement("div", {
    className: "app-layout"
  }, /*#__PURE__*/React.createElement(Header, {
    totalFilms: movies.length,
    avgRating: avgRating,
    isFormOpen: isFormOpen,
    onToggleForm: () => setIsFormOpen(!isFormOpen),
    onResetDefaults: loadDefaultMovies
  }), /*#__PURE__*/React.createElement("main", {
    className: "main-content"
  }, isFormOpen && /*#__PURE__*/React.createElement(MovieForm, {
    onAddMovie: handleAddMovie,
    onClose: () => setIsFormOpen(false)
  }), /*#__PURE__*/React.createElement("section", {
    className: "watchlist-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-header"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "section-title"
  }, "WATCHLIST LOG"), /*#__PURE__*/React.createElement("span", {
    className: "section-badge"
  }, movies.length, " Films")), /*#__PURE__*/React.createElement("div", {
    className: "movie-grid"
  }, movies.map(movie => /*#__PURE__*/React.createElement(MovieCard, {
    key: movie.id,
    movie: movie,
    onRemove: handleRemoveMovie,
    onUpdateReview: handleUpdateReview
  }))))));
}
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(/*#__PURE__*/React.createElement(App, null));