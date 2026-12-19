import { getDecks, getTrashedDecks, getDeck, getDeckTrash } from "./api";

export async function homeLoader({ request }) {
  return getDecks(request.signal);
}

export async function homeTrashLoader({ request }) {
  return getTrashedDecks(request.signal);
}

export async function deckLoader({ params, request }) {
  try {
    return await getDeck(params.id, request.signal);
  } catch (err) {
    if (err.status === 404) {
      throw new Response("Deck not found", { status: 404 });
    }
    throw err;
  }
}

export async function deckTrashLoader({ params, request }) {
  const deck = await getDeck(params.id, request.signal);
  const cards = await getDeckTrash(params.id, request.signal);
  return { deck, cards };
}
