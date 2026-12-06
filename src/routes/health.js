const express = require('express');
const router = express.Router();

router.get('/', async(req, res) => {
    try{
        return res.status(200).json({ status: 'ok' });
    }
    catch(error){
        return res.status(400).json({ error: error.message });
    }
});

module.exports = router;