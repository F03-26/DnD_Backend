const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const db = require('./models');
const http = require('http');
const { initSockets } = require('./sockets');


const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
initSockets(server, db);


server.listen(PORT, () => {
    console.log('Server running...')
})

db.sequelize
    .authenticate()
    .then(() => {
        console.log('Connection to the database has been established successfully.');
        console.log(`Listening in port ${PORT}`);
    })
    .catch((error) => { console.log('Unable to connect to the database:', error); });