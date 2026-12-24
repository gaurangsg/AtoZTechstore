const app = require('./app');
const { environment } = require('./config/environment');

app.listen(environment.port, () => {
  console.log(`AtoZTechstore API listening on port ${environment.port}`);
});
