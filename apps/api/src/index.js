import Fastify from 'fastify';
import cors from '@fastify/cors';

const app = Fastify({ logger: false });
await app.register(cors, { origin: true });

let auctions = [];
function seed() {
  const cats = ['electronics','fashion','art','collectibles'];
  auctions = Array.from({ length: 8 }).map((_, i) => ({
    id: String(i + 1),
    title: `Item ${i + 1}`,
    category: cats[i % cats.length],
    currentBid: 10 + i,
    bidStep: 1,
    endAt: Date.now() + (3 + i) * 60 * 1000,
    bids: [],
  }));
}
seed();

app.get('/health', async () => ({ ok: true }));
app.get('/auctions', async () => auctions.map(a => ({
  id: a.id, title: a.title, category: a.category,
  currentBid: a.currentBid, endAt: a.endAt
})));
app.get('/auction/:id', async (req, reply) => {
  const a = auctions.find(x => x.id === req.params.id);
  if (!a) return reply.code(404).send({ ok: false, error: 'not_found' });
  return a;
});
app.post('/auction/:id/bid', async (req, reply) => {
  const a = auctions.find(x => x.id === req.params.id);
  if (!a) return reply.code(404).send({ ok: false, error: 'not_found' });
  const amount = Number((req.body ?? {}).amount);
  if (!Number.isFinite(amount)) return reply.code(400).send({ ok: false, error: 'bad_amount' });
  const minAllowed = a.currentBid + a.bidStep;
  if (amount < minAllowed) return reply.code(400).send({ ok: false, error: 'too_low', minAllowed });
  a.currentBid = amount;
  a.bids.push({ amount, at: Date.now() });
  if (a.endAt - Date.now() <= 60_000) a.endAt += 120_000;
  return { ok: true, auction: a };
});

const PORT = 3000;
app.listen({ port: PORT, host: '0.0.0.0' }).then(() => {
  console.log(`API listening on http://localhost:${PORT}`);
});
