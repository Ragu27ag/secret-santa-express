
import app from './app.js';

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Secret Santa service listening on port ${port}`);
});
