import express from "express";
import { prisma } from "./lib/prisma";

const app = express();
app.use(express.json({ limit: "5mb" }));

// GET all decks
app.get("/api/decks", async (req, res) => {
  const showDeleted = req.query.deleted === "true";
  const decks = await prisma.deck.findMany({
    where: { deleted: showDeleted },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    include: {
      cards: {
        where: { deleted: false },
      },
    },
  });
  res.json(decks);
});

// VIEW one deck
app.get("/api/decks/:id", async (req, res) => {
  const deck = await prisma.deck.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      cards: {
        where: { deleted: false },
        orderBy: [{ position: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!deck) {
    return res.status(404).json({ error: "Deck not found" });
  }

  res.json(deck);
});

// GET deleted cards inside a specific deck's trash
app.get("/api/decks/:id/trash", async (req, res) => {
  const cards = await prisma.card.findMany({
    where: {
      deckId: Number(req.params.id),
      deleted: true,
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  res.json(cards);
});

// CREATE a new deck
app.post("/api/decks", async (req, res) => {
  const { title, description } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const deck = await prisma.deck.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
    },
  });
  res.status(201).json(deck);
});

// CREATE a new card inside a deck
app.post("/api/decks/:id/cards", async (req, res) => {
  const { question, answer, imageUrl } = req.body;
  const questionText = question?.trim() || "";
  const answerText = answer?.trim() || "";
  const savedImage = imageUrl || null;

  if ((!questionText && !savedImage) || !answerText) {
    return res
      .status(400)
      .json({ error: "A question or image, plus an answer, are required" });
  }

  const card = await prisma.card.create({
    data: {
      question: questionText,
      answer: answerText,
      imageUrl: savedImage,
      deckId: Number(req.params.id),
    },
  });
  res.status(201).json(card);
});

// REORDER cards inside a deck
app.patch("/api/decks/:id/reorder", async (req, res) => {
  const { cardIds } = req.body;

  for (let i = 0; i < cardIds.length; i++) {
    await prisma.card.update({
      where: { id: Number(cardIds[i]) },
      data: { position: i },
    });
  }

  res.json({ ok: true });
});

// UPDATE a deck
app.patch("/api/decks/:id", async (req, res) => {
  const { title, description, lastScore, lastTotal, deleted } = req.body;
  if (title !== undefined && !title.trim()) {
    return res.status(400).json({ error: "Title cannot be empty" });
  }

  const deck = await prisma.deck.update({
    where: { id: Number(req.params.id) },
    data: {
      title: title !== undefined ? title.trim() : undefined,
      description:
        description !== undefined ? description.trim() || null : undefined,
      lastScore,
      lastTotal,
      deleted,
    },
  });
  res.json(deck);
});

// REORDER decks
app.patch("/api/reorder-decks", async (req, res) => {
  const { deckIds } = req.body;

  for (let i = 0; i < deckIds.length; i++) {
    await prisma.deck.update({
      where: { id: Number(deckIds[i]) },
      data: { position: i },
    });
  }

  res.json({ ok: true });
});

// UPDATE a card
app.patch("/api/cards/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { question, answer, mastered, imageUrl, deleted } = req.body;

  if (answer !== undefined && !answer.trim()) {
    return res.status(400).json({ error: "Answer cannot be empty" });
  }

  const card = await prisma.card.update({
    where: { id },
    data: {
      question: question !== undefined ? question.trim() : undefined,
      answer: answer !== undefined ? answer.trim() : undefined,
      mastered,
      imageUrl,
      deleted,
    },
  });
  res.json(card);
});

// PERMANENTLY DELETE a deck with cascade
app.delete("/api/decks/:id", async (req, res) => {
  await prisma.deck.delete({
    where: { id: Number(req.params.id) },
  });
  res.status(204).end();
});

// PERMANENTLY DELETE a card
app.delete("/api/cards/:id", async (req, res) => {
  await prisma.card.delete({
    where: { id: Number(req.params.id) },
  });
  res.status(204).end();
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
