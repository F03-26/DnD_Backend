const jwt = require('jsonwebtoken');

function authMiddleware(db){

    return async(socket, next) => {
        try{
            const token = socket.handshake.auth.token;
            if(!token){
                return next(new Error('Token has not been provided'));
            }

            const payload = jwt.verify(token, process.env.JWT_SECRET);

            const user = await db.User.findByPk(payload.sub, {
                attributes: ['id', 'username', 'email']
            });
            if(!user){
                return next(new Error('User not found'));
            }

            socket.user = {
                id: user.id,
                username: user.username,
                email: user.email
            };
            next();
        }
        catch(error){
            return next(new Error('Authentication error'));
        }
    }
}

module.exports = { authMiddleware };