import { useState, useEffect } from "react";
import { Link, useLoaderData } from "react-router-dom";
import { updateDeck, deleteDeck } from "../api";
import { loadColorCutoffs, getDeckColorClass } from "../scoreColors";

export default function HomeTrash() {
  const loadedDecks = useLoaderData();
  const [decks, setDecks] = useState(loadedDecks);
  const [cutoffs] = useState(loadColorCutoffs());
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setDecks(loadedDecks);
  }, [loadedDecks]);

  async function handleRestore(deck) {
    try {
      await updateDeck(deck.id, { deleted: false });
      setDecks(decks.filter((d) => d.id !== deck.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePermanentDelete(deck) {
    // double check before wiping deck and its crads forever
    if (
      !window.confirm(
        `Permanently delete "${deck.title}" and all of its cards? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await deleteDeck(deck.id);
      setDecks(decks.filter((d) => d.id !== deck.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredDecks = decks.filter((deck) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      deck.title.toLowerCase().includes(q) ||
      (deck.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <Link to="/" className="back-link">
        &larr; Back to decks
      </Link>

      <h1>Deleted Decks</h1>

      {error && <p className="error">{error}</p>}

      {decks.length === 0 ? (
        <p>Trash is empty.</p>
      ) : (
        <>
          <div className="search-bar">
            <input
              placeholder="Search deleted decks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="btn btn-secondary"
              >
                Clear
              </button>
            )}
          </div>

          {filteredDecks.length === 0 ? (
            <p>No deleted decks matching &quot;{search.trim()}&quot;.</p>
          ) : (
            <div className="deck-list">
              {filteredDecks.map((deck) => (
                <div
                  key={deck.id}
                  className={`card deck-row ${getDeckColorClass(deck, cutoffs)}`}
                >
                  <div>
                    <h3>{deck.title}</h3>
                    {deck.description && <p>{deck.description}</p>}
                    <small className="deck-meta">
                      {deck.cards?.length || 0} cards
                      {deck.lastScore !== null && deck.lastTotal !== null && (
                        <>
                          {" "}
                          &middot; Last Score: {deck.lastScore}/{deck.lastTotal}
                        </>
                      )}
                    </small>
                  </div>
                  <div className="button-row">
                    <button
                      type="button"
                      onClick={() => handleRestore(deck)}
                      className="btn"
                    >
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePermanentDelete(deck)}
                      className="btn btn-bad"
                    >
                      Permanently Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
