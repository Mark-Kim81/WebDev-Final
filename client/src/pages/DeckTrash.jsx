import { useState, useEffect } from "react";
import { Link, useParams, useLoaderData } from "react-router-dom";
import { updateCard, deleteCard } from "../api";

export default function DeckTrash() {
  const { id } = useParams();
  const { deck, cards: loadedCards } = useLoaderData();
  const [cards, setCards] = useState(loadedCards);
  const [error, setError] = useState("");

  useEffect(() => {
    setCards(loadedCards);
  }, [loadedCards]);

  async function handleRestore(card) {
    try {
      await updateCard(card.id, { deleted: false });
      setCards(cards.filter((c) => c.id !== card.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePermanentDelete(card) {
    if (!window.confirm("Permanently delete this card? This cannot be undone.")) {
      return;
    }

    try {
      await deleteCard(card.id);
      setCards(cards.filter((c) => c.id !== card.id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <Link to={`/decks/${id}`} className="back-link">
        &larr; Back to {deck.title}
      </Link>

      <h1>{deck.title} - Trash</h1>
      {deck.description && <p className="subtitle">{deck.description}</p>}

      {error && <p className="error">{error}</p>}

      {cards.length === 0 ? (
        <p>No deleted cards in this deck.</p>
      ) : (
        <div className="card-list">
          {cards.map((card) => (
            <div key={card.id} className="card">
              <div className="card-top">
                <p>
                  <strong>Q:</strong> {card.question || "(Image)"}
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    onClick={() => handleRestore(card)}
                    className="btn"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePermanentDelete(card)}
                    className="btn btn-bad"
                  >
                    Permanently Delete
                  </button>
                </div>
              </div>
              {card.imageUrl && (
                <img
                  src={card.imageUrl}
                  alt={card.question || "Flashcard diagram"}
                  className="card-image"
                />
              )}
              <p>
                <strong>A:</strong> {card.answer}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
