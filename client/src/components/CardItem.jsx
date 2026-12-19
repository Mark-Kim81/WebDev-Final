import { useState, useRef } from "react";

// image converter
export function readImageFile(file, onLoad) {
  if (!file) {
    onLoad("");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onLoad(reader.result);
  reader.readAsDataURL(file);
}

export default function CardItem({
  card,
  index,
  totalCards,
  isSearching,
  hideAnswers,
  onMove,
  onSave,
  onTrash,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const editFileInputRef = useRef(null);

  function startEditing() {
    setEditQuestion(card.question || "");
    setEditAnswer(card.answer);
    setEditImageUrl(card.imageUrl || "");
    setIsEditing(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const ok = await onSave(card.id, {
      question: editQuestion,
      answer: editAnswer,
      imageUrl: editImageUrl || null,
    });
    if (ok) {
      setIsEditing(false);
    }
  }

  if (isEditing) {
    return (
      <div className="card">
        <form onSubmit={handleSave} className="edit-stack">
          <input
            placeholder="Question"
            value={editQuestion}
            onChange={(e) => setEditQuestion(e.target.value)}
          />
          <input
            placeholder="Answer"
            value={editAnswer}
            onChange={(e) => setEditAnswer(e.target.value)}
          />
          {editImageUrl && (
            <img
              src={editImageUrl}
              alt="Card preview"
              className="card-image"
            />
          )}
          <input
            ref={editFileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) =>
              readImageFile(e.target.files[0], (img) => {
                if (img) setEditImageUrl(img);
              })
            }
            style={{ display: "none" }}
          />
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => editFileInputRef.current?.click()}
            >
              Choose Image
            </button>
            {editImageUrl && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditImageUrl("");
                  if (editFileInputRef.current) {
                    editFileInputRef.current.value = "";
                  }
                }}
              >
                Remove Image
              </button>
            )}
            <button type="submit" className="btn">
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-top">
        <p>
          <strong>Q:</strong> {card.question || "(Image)"}
        </p>
        <div className="card-actions">
          <span className={`badge ${card.mastered ? "badge-good" : ""}`}>
            {card.mastered ? "Mastered" : "Needs Review"}
          </span>
          {/* hide move arrows while searching */}
          {!isSearching && (
            <>
              <button
                type="button"
                className="move-btn"
                onClick={() => onMove(index, -1)}
                disabled={index === 0}
                title="Move up"
              >
                &uarr;
              </button>
              <button
                type="button"
                className="move-btn"
                onClick={() => onMove(index, 1)}
                disabled={index === totalCards - 1}
                title="Move down"
              >
                &darr;
              </button>
            </>
          )}
          <button
            type="button"
            className="move-btn"
            onClick={startEditing}
            title="Edit card"
          >
            Edit
          </button>
          <button
            type="button"
            className="move-btn"
            onClick={() => onTrash(card)}
            title="Delete card"
          >
            Delete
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
        <strong>A:</strong>{" "}
        <span className={hideAnswers ? "blurred" : ""}>{card.answer}</span>
      </p>
    </div>
  );
}
