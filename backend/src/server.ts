import 'dotenv/config';
import { createApp } from './presentation/app';

const port = Number(process.env.PORT) || 5000;
const app = createApp();

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
