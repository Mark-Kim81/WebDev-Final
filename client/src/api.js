import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const customError = new Error(err.response?.data?.error || err.message);
    customError.status = err.response?.status;
    throw customError;
  }
);

export const getDecks = (signal) =>
  api.get("/decks", { signal }).then((res) => res.data);

export const getTrashedDecks = (signal) =>
  api.get("/decks?deleted=true", { signal }).then((res) => res.data);

export const getDeck = (id, signal) =>
  api.get(`/decks/${id}`, { signal }).then((res) => res.data);

export const getDeckTrash = (deckId, signal) =>
  api.get(`/decks/${deckId}/trash`, { signal }).then((res) => res.data);

export const createDeck = (data) =>
  api.post("/decks", data).then((res) => res.data);

export const updateDeck = (id, data) =>
  api.patch(`/decks/${id}`, data).then((res) => res.data);

export const reorderDecks = (deckIds) =>
  api.patch("/reorder-decks", { deckIds }).then((res) => res.data);

export const createCard = (deckId, data) =>
  api.post(`/decks/${deckId}/cards`, data).then((res) => res.data);

export const updateCard = (cardId, data) =>
  api.patch(`/cards/${cardId}`, data).then((res) => res.data);

export const reorderCards = (deckId, cardIds) =>
  api.patch(`/decks/${deckId}/reorder`, { cardIds }).then((res) => res.data);

export const deleteDeck = (id) => api.delete(`/decks/${id}`);

export const deleteCard = (cardId) => api.delete(`/cards/${cardId}`);
