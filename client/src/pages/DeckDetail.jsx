import { useState, useEffect, useRef } from "react";
import { Link, useParams, useLoaderData } from "react-router-dom";
import {
  createCard,
  updateDeck,
  updateCard,
  reorderCards,
} from "../api";
import CardItem, { readImageFile } from "../components/CardItem";
import paperBinImg from "../Pictures/paper-bin.png";

export default function DeckDetail() {
  const { id } = useParams();
  const loadedDeck = useLoaderData();
  const [deck, setDeck] = useState(loadedDeck);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [search, setSearch] = useState("");
  const [hideAnswers, setHideAnswers] = useState(true);
  const [isEditingDeck, setIsEditingDeck] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setDeck(loadedDeck);
  }, [loadedDeck]);

  function startEditingDeck() {
    setEditTitle(deck.title);
    setEditDescription(deck.description || "");
    setIsEditingDeck(true);
  }

  async function handleSaveDeck(e) {
    e.preventDefault();
    try {
      const updated = await updateDeck(id, {
        title: editTitle,
        description: editDescription,
      });
      setDeck({
        ...deck,
        title: updated.title,
        description: updated.description,
      });
      setIsEditingDeck(false);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveCard(cardId, data) {
    try {
      const updated = await updateCard(cardId, data);
      setDeck({
        ...deck,
        cards: deck.cards.map((c) => (c.id === cardId ? updated : c)),
      });
      setError("");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  function handleRemoveNewImage() {
    setImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleAddCard(e) {
    e.preventDefault();
    try {
      const newCard = await createCard(id, { question, answer, imageUrl });
      setDeck({ ...deck, cards: [...deck.cards, newCard] });
      setQuestion("");
      setAnswer("");
      handleRemoveNewImage();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMoveCard(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= deck.cards.length) {
      return;
    }

    // swap locally right away before saving new order
    const reordered = [...deck.cards];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    setDeck({ ...deck, cards: reordered });

    try {
      await reorderCards(
        id,
        reordered.map((c) => c.id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleTrashCard(card) {
    try {
      await updateCard(card.id, { deleted: true });
      setDeck({ ...deck, cards: deck.cards.filter((c) => c.id !== card.id) });
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const isSearching = search.trim() !== "";
  const filteredCards = deck.cards.filter((card) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (card.question || "").toLowerCase().includes(q) ||
      card.answer.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <Link to="/" className="back-link">
        &larr; Back to decks
      </Link>

      <div className="deck-header">
        <div className="deck-info">
          {isEditingDeck ? (
            <form onSubmit={handleSaveDeck} className="edit-stack">
              <input
                placeholder="Deck Title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <input
                placeholder="Description (optional)"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
              <div className="button-row">
                <button type="submit" className="btn">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingDeck(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1>{deck.title}</h1>
              {deck.description && (
                <p className="subtitle">{deck.description}</p>
              )}
              <button
                type="button"
                onClick={startEditingDeck}
                className="move-btn edit-deck-btn"
              >
                Edit Deck
              </button>
            </>
          )}
          <p className="last-score">
            {deck.lastScore !== null && deck.lastTotal !== null
              ? `Last Score: ${deck.lastScore}/${deck.lastTotal}`
              : "Last Score: Not studied yet"}
          </p>
        </div>
        {deck.cards.length > 0 && (
          <div className="button-row">
            <button
              type="button"
              onClick={() => setHideAnswers(!hideAnswers)}
              className="btn btn-secondary"
            >
              {hideAnswers ? "Show Answers" : "Hide Answers"}
            </button>
            {deck.cards.some((c) => !c.mastered) && (
              <Link
                to={`/decks/${id}/study?mode=unmastered`}
                className="btn btn-secondary"
              >
                Study Unmastered (
                {deck.cards.filter((c) => !c.mastered).length})
              </Link>
            )}
            <Link to={`/decks/${id}/study`} className="btn">
              Study This Deck
            </Link>
          </div>
        )}
      </div>

      <form onSubmit={handleAddCard} className="form">
        <input
          placeholder="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <input
          placeholder="Answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => readImageFile(e.target.files[0], setImageUrl)}
          style={{ display: "none" }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          Choose Image
        </button>
        <button type="submit">Add Card</button>
      </form>

      {imageUrl && (
        <div className="image-preview-box">
          <img
            src={imageUrl}
            alt="Selected card preview"
            className="card-image image-preview"
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleRemoveNewImage}
          >
            Remove Image
          </button>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {deck.cards.length === 0 ? (
        <p>No cards yet. Add your first card above.</p>
      ) : (
        <>
          <div className="search-bar">
            <input
              placeholder="Search cards..."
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

          {filteredCards.length === 0 ? (
            <p>No cards matching &quot;{search.trim()}&quot;.</p>
          ) : (
            <div className="card-list">
              {filteredCards.map((card, index) => (
                <CardItem
                  key={card.id}
                  card={card}
                  index={index}
                  totalCards={deck.cards.length}
                  isSearching={isSearching}
                  hideAnswers={hideAnswers}
                  onMove={handleMoveCard}
                  onSave={handleSaveCard}
                  onTrash={handleTrashCard}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Link
        to={`/decks/${id}/trash`}
        className="trash-fab"
        title="Deleted Cards"
      >
        <img src={paperBinImg} alt="Trash" />
      </Link>
    </div>
  );
}
