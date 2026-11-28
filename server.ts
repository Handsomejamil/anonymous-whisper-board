import express, { Request, Response } from 'express';
import { handler as postsHandler } from './api/posts';
import { handler as reactionsHandler } from './api/reactions';

const app = express();
app.use(express.json());

// Helper to convert Express request/response to Vercel format
const adapter = (handler: any) => async (req: Request, res: Response) => {
  await handler(req, res);
};

app.all('/api/posts', adapter(postsHandler));
app.all('/api/reactions', adapter(reactionsHandler));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
