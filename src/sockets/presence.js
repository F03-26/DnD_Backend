const rooms = new Map();

function add(campaignId, socketId, userId){
    if(!rooms.has(campaignId)){
        rooms.set(campaignId, new Map());
    }

    const users = rooms.get(campaignId)
    if(!users.has(socketId)){
        users.set(userId, new Set());
    }
    users.get(userId).add(socketId);
}

function remove(campaignId, userId, socketId){
    const users = rooms.get(campaignId);
    if(!users){
        console.error("User not found")
        return false;
    }

    console.log("Users:", users)
    const sockets = users.get(socketId);
    if(!sockets){
        console.error("Socket not found")
        return false;
    }

    console.log("Removing socket", socketId, "from user", userId, "in campaign", campaignId);
    console.log("Sockets before:", sockets);
    sockets.delete(userId);
    console.log("Sockets remaining:", sockets);

    if(sockets.size === 0){
        users.delete(userId);
        if(users.size === 0){
            console.log("No users left in campaign", campaignId)
            rooms.delete(campaignId);
        }
        return true;
    }
    
}

function listUsers(campaignId){
    const users = rooms.get(campaignId);
    return users ? [...users.keys()] : [];
}

function listConnectedPlayers(campaignId){
    console.log("Calling list of connected players")
    const users = rooms.get(campaignId).values();
    const players = new Set();
    for(const user of users){
        players.add(...user.values());
    }
    console.log("Players:", players)
    return users ? [...players.values()] : [];
}

module.exports = { add, remove, listUsers, listConnectedPlayers }