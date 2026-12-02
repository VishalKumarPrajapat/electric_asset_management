const app = require('./app').default;
const { sequelize } = require('./config/db');
const http = require('http');

const PORT = process.env.PORT || 3001;
const server = http.createServer(app);

sequelize.authenticate()
    .then(() => console.log('Database connected'))
    .catch((err:any) => console.error("Database Connection Error:- ", err));

server.listen(PORT, () => {
    console.log(`Server Is Running On Port ${PORT}`);
});