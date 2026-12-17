const { Server } = require('socket.io');
const { authMiddleware } = require('./authMiddleware');
const registerCampaignHandlers = require('./handlers/campaign');
const registerLogHandlers = require('./handlers/log');
const presence = require('./presence');

function initSockets(httpServer, db) {
    console.log('Initiating sockets...');
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL,
            methods: ['GET', 'POST'],
            credentials: true,
        },
        transports: ['websocket'],
    });

    io.use(authMiddleware(db));

    io.on('connection', (socket) => {
        console.log(`Socket conectado: ${socket.id} (user ${socket.user.id})`);

        registerCampaignHandlers(io, socket, db, presence);
        registerLogHandlers(io, socket, db);

        socket.on('disconnect', (reason) => {
            console.log(`Socket desconectado: ${socket.id} (${reason})`);
        });
    });

    console.log('Initiated sockets');

    return io;
}

module.exports = { initSockets };