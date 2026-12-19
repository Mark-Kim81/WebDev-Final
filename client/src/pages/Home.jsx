import { useState, useEffect } from "react";
import { Link, useLoaderData } from "react-router-dom";
import { createDeck, updateDeck, reorderDecks } from "../api";
import {
  loadColorCutoffs,
  saveColorCutoffs,
  getDeckColorClass,
} from "../scoreColors";
import paperBinImg from "../Pictures/paper-bin.png";

export default function Home() {
  const loadedDecks = useLoaderData();
  const [decks, setDecks] = useState(loadedDecks);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [cutoffs, setCutoffs] = useState(loadColorCutoffs());
  const [showSettings, setShowSettings] = useState(false);
  const [yellowInput, setYellowInput] = useState(String(cutoffs.yellowMin));
  const [greenInput, setGreenInput] = useState(String(cutoffs.greenMin));
  const [error, setError] = useState("");

  useEffect(() => {
    setDecks(loadedDecks);
  }, [loadedDecks]);

  async function handleAddDeck(e) {
    e.preventDefault();
    try {
      const newDeck = await createDeck({ title, description });
      // prepend to match backend putting new decks at the top
      setDecks([{ ...newDeck, cards: [] }, ...decks]);
      setTitle("");
      setDescription("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTrashDeck(deck) {
    try {
      await updateDeck(deck.id, { deleted: true });
      setDecks(decks.filter((d) => d.id !== deck.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMoveDeck(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= decks.length) {
      return;
    }

    const reordered = [...decks];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    setDecks(reordered);

    try {
      await reorderDecks(reordered.map((d) => d.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSaveCutoffs(e) {
    e.preventDefault();
    const yellowMin = Number(yellowInput);
    const greenMin = Number(greenInput);
    // make sure yellow cutoff doesn't overlap or go past green
    if (
      Number.isNaN(yellowMin) ||
      Number.isNaN(greenMin) ||
      yellowMin < 0 ||
      greenMin > 100 ||
      yellowMin > greenMin
    ) {
      setError("Grades must be between 0 and 100, with Yellow <= Green.");
      return;
    }
    const next = { yellowMin, greenMin };
    setCutoffs(next);
    saveColorCutoffs(next);
    setShowSettings(false);
    setError("");
  }

  // hide up/down arrows while seacrhing so deck order doesn't break
  const isSearching = search.trim() !== "";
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
      <div className="deck-header">
        <h1>My Decks</h1>
        <button
          type="button"
          onClick={() => setShowSettings(!showSettings)}
          className="btn btn-secondary"
        >
          {showSettings ? "Close Settings" : "Grade Settings"}
        </button>
      </div>

      {showSettings && (
        <form onSubmit={handleSaveCutoffs} className="settings-box">
          <div className="settings-row">
            <label>
              Yellow &ge;
              <input
                type="number"
                min="0"
                max="100"
                value={yellowInput}
                onChange={(e) => setYellowInput(e.target.value)}
              />
              %
            </label>
            <label>
              Green &ge;
              <input
                type="number"
                min="0"
                max="100"
                value={greenInput}
                onChange={(e) => setGreenInput(e.target.value)}
              />
              %
            </label>
          </div>
          <button type="submit" className="btn">
            Save
          </button>
        </form>
      )}

      <form onSubmit={handleAddDeck} className="form">
        <input
          placeholder="Deck Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">Create Deck</button>
      </form>

      {error && <p className="error">{error}</p>}

      {decks.length === 0 ? (
        <p>No decks yet. Create your first deck above.</p>
      ) : (
        <>
          <div className="search-bar">
            <input
              placeholder="Search decks..."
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
            <p>No decks matching &quot;{search.trim()}&quot;.</p>
          ) : (
            <div className="deck-list">
              {filteredDecks.map((deck, index) => (
                <div
                  key={deck.id}
                  className={`card deck-row ${getDeckColorClass(deck, cutoffs)}`}
                >
                  <Link to={`/decks/${deck.id}`} className="deck-link">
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
                  </Link>
                  <div className="card-actions">
                    {!isSearching && (
                      <>
                        <button
                          type="button"
                          className="move-btn"
                          onClick={() => handleMoveDeck(index, -1)}
                          disabled={index === 0}
                          title="Move up"
                        >
                          &uarr;
                        </button>
                        <button
                          type="button"
                          className="move-btn"
                          onClick={() => handleMoveDeck(index, 1)}
                          disabled={index === decks.length - 1}
                          title="Move down"
                        >
                          &darr;
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleTrashDeck(deck)}
                      className="btn btn-secondary"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Link to="/trash" className="trash-fab" title="Deleted Decks">
        <img src={paperBinImg} alt="Trash" />
      </Link>
    </div>
  );
}
