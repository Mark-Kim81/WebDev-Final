import { useState, useEffect } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useLoaderData,
} from "react-router-dom";
import { updateDeck, updateCard } from "../api";

function filterStudyCards(deckCards, onlyUnmastered) {
  return onlyUnmastered ? deckCards.filter((c) => !c.mastered) : deckCards;
}

function shuffleCards(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function Study() {
  const { id } = useParams();
  const deck = useLoaderData();
  const [searchParams] = useSearchParams();
  const onlyUnmastered = searchParams.get("mode") === "unmastered";

  const [cards, setCards] = useState(
    filterStudyCards(deck.cards, onlyUnmastered)
  );
  const [isFullDeck, setIsFullDeck] = useState(!onlyUnmastered);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedCards, setMissedCards] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [error, setError] = useState("");

  const currentCard = cards[currentIndex];

  // reset study session if user switches decks or study mode
  useEffect(() => {
    startRound(filterStudyCards(deck.cards, onlyUnmastered), !onlyUnmastered);
  }, [deck, onlyUnmastered]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.repeat || cards.length === 0 || isFinished) return;

      if (e.code === "Space") {
        // stop spacebar from scrolling down the page
        e.preventDefault();
        if (!showAnswer) {
          setShowAnswer(true);
        }
      } else if (showAnswer && e.key.toLowerCase() === "a") {
        handleAnswer(true);
      } else if (showAnswer && e.key.toLowerCase() === "d") {
        handleAnswer(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    cards,
    currentIndex,
    isFinished,
    showAnswer,
    correctCount,
    missedCards,
    isFullDeck,
    id,
  ]);

  async function handleAnswer(gotIt) {
    try {
      await updateCard(currentCard.id, { mastered: gotIt });
    } catch (err) {
      setError(err.message);
      return;
    }

    const nextCorrect = gotIt ? correctCount + 1 : correctCount;
    const nextMissed = gotIt ? missedCards : [...missedCards, currentCard];

    setCorrectCount(nextCorrect);
    setMissedCards(nextMissed);

    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((i) => i + 1);
      setShowAnswer(false);
    } else {
      // prevent full deck score oveerwrite
      if (isFullDeck) {
        try {
          await updateDeck(id, {
            lastScore: nextCorrect,
            lastTotal: cards.length,
          });
        } catch (err) {
          setError(err.message);
        }
      }
      setIsFinished(true);
    }
  }

  function startRound(nextCards, fullDeckRun) {
    setCards(nextCards);
    setIsFullDeck(fullDeckRun);
    setCurrentIndex(0);
    setShowAnswer(false);
    setCorrectCount(0);
    setMissedCards([]);
    setIsFinished(false);
  }

  if (error) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/">Back to decks</Link>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="study-box">
        <h1>{deck.title}</h1>
        {deck.cards.length === 0 ? (
          <>
            <p>This deck has no cards yet.</p>
            <Link to={`/decks/${id}`}>Add cards first</Link>
          </>
        ) : (
          <>
            <p>All cards in this deck are already mastered!</p>
            <div className="button-row">
              <button
                type="button"
                onClick={() => startRound([...deck.cards], true)}
                className="btn"
              >
                Study Entire Deck
              </button>
              <Link to={`/decks/${id}`} className="btn btn-secondary">
                Back to Deck
              </Link>
            </div>
          </>
        )}
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="study-box">
        <h1>Session Complete!</h1>
        <p className="study-score">
          {isFullDeck ? "Last Score" : "Session Score"}: {correctCount}/
          {cards.length}
        </p>
        <div className="button-row">
          {missedCards.length > 0 && (
            <button
              type="button"
              onClick={() => startRound(missedCards, false)}
              className="btn"
            >
              Retry Missed Cards ({missedCards.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => startRound([...deck.cards], true)}
            className={missedCards.length > 0 ? "btn btn-secondary" : "btn"}
          >
            Retry Entire Deck
          </button>
          <button
            type="button"
            onClick={() => startRound(shuffleCards(deck.cards), true)}
            className="btn btn-secondary"
          >
            Shuffle Entire Deck
          </button>
          <Link to={`/decks/${id}`} className="btn btn-secondary">
            Back to Deck
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link to={`/decks/${id}`} className="back-link">
        &larr; Back to {deck.title}
      </Link>

      <div className="study-header">
        <p>
          Card {currentIndex + 1} of {cards.length}
        </p>
        <button
          type="button"
          onClick={() => startRound(shuffleCards(cards), isFullDeck)}
          className="btn btn-secondary"
        >
          Shuffle
        </button>
      </div>

      <div className="study-box">
        <p className="study-label">Question</p>
        {currentCard.imageUrl && (
          <img
            src={currentCard.imageUrl}
            alt={currentCard.question || "Flashcard diagram"}
            className="card-image"
          />
        )}
        {currentCard.question && <h2>{currentCard.question}</h2>}

        {!showAnswer && (
          <button
            type="button"
            onClick={() => setShowAnswer(true)}
            className="btn"
          >
            Reveal Answer
          </button>
        )}

        {showAnswer && (
          <>
            <hr className="divider" />
            <p className="study-label">Answer</p>
            <p className="study-answer">{currentCard.answer}</p>

            <div className="button-row">
              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="btn btn-good"
              >
                Got It
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="btn btn-bad"
              >
                Missed It
              </button>
            </div>
          </>
        )}
      </div>

      <p className="shortcut-hint">
        Shortcuts: Space = Reveal Answer &middot; A = Got It &middot; D = Missed
        It
      </p>
    </div>
  );
}
