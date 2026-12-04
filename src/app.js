const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const multer = require('multer');
const router = require('./router.js');
const orm = require('./models');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(morgan('dev'));

app.use((req, res, next) => {
    req.orm = orm;
    next();
});

app.use(router);

app.use((err, req, res, next) => {
    if(err instanceof multer.MulterError){
        const message = err.code === 'LIMIT_FILE_SIZE' ? 'File size exceeds the limit of 5MB.' : err.message;
        return res.status(400).json({ error: message });
    }
    if(err){
        return res.status(400).json({ error: err.message || 'An unexpected error occurred.' });
    }
    next();
});

app.use((err, req, res, next) => {
    res.status(404).send('ruta no encontrada');
});

app.get('/', (req, res) => {
    res.send('API Funcionando');
});

/*
app.listen(PORT, () => {
    console.log(`Iniciando app. Escuchando en el puerto ${PORT}.`);
}).on('error', (err) => {
    if(err.code === 'EADDRINUSE'){
        console.error(`Port ${PORT} is already in use.`);
        process.exit(1);
    }
    else{
        throw err;
    } 
});
*/

module.exports = app