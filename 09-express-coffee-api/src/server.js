import { app } from './app.js';

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`Poom Café API on http://localhost:${port}`));
