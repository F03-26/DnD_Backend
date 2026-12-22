function getRoomName(campaignId){
    return `campaign:${campaignId}`;
}

module.exports = function registerCampaignHandlers(io, socket, db, presence){
    socket.data.campaigns = new Map();
    
    socket.on('campaign:join', async({ campaignId } = {}, ack) => {
        try{
            if(!campaignId){
                throw new Error('Campaign id is required');
            }

            const membership = await db.CampaignMembers.findOne({
                where: { campaign_id: campaignId, user_id: socket.user.id },
                attributes: ['role']
            });

            if(!membership){
                throw new Error('User is not a member of the campaign');
            }

            await socket.join(getRoomName(campaignId));
            socket.data.campaigns.set(campaignId, membership.role);

            if(membership.role === 'dm'){
                await socket.join(`${getRoomName(campaignId)}:dm`);
            }

            presence.add(campaignId, socket.user.id, socket.id);

            io.to(getRoomName(campaignId)).emit('presence:update', {
                userId: socket.user.id,
                status: 'online'
            });

            io.to(getRoomName(campaignId)).emit('presence:list', {
                users: presence.listConnectedPlayers(campaignId)
            });

            ack?.({
                ok: true,
                role: membership.role,
                online: presence.listUsers(campaignId)
            });

            console.log(`User ${socket.user.id} joined campaign room ${campaignId}`);
        }
        catch(error){
            ack?.({
                ok: false,
                error: error.message
            })
        }
    });

    socket.on('campaign:leave', async({campaignId} = {}, ack) => {
        console.log("Campaign leave called with id:", campaignId);
        await leaveCampaignRoom(campaignId);
        ack?.({ ok: true });
    });

    socket.on('disconnecting', () => {
        try{
            for(const campaignId of socket.data.campaigns.keys()){
                leaveCampaignRoom(campaignId, true);
            }
        }
        catch(error){
            console.error(error);
        }
        
    });

    async function leaveCampaignRoom(campaignId, skipSocketLeave = false){
        try{
            console.log("Campaigns:", socket.data.campaigns);
            if(!socket.data.campaigns.has(campaignId)){
                console.log("Campaign not found");
                return;
            }

            if(!skipSocketLeave){
                console.log("Leaving campaign room");
                await socket.leave(getRoomName(campaignId));
                await socket.leave(`${getRoomName(campaignId)}:dm`);
            }
            //socket.data.campaigns.delete(campaignId);

            const fullyLeft = presence.remove(campaignId, socket.user.id, socket.id);
            if(fullyLeft){
                io.to(getRoomName(campaignId)).emit('presence:update', {
                    userId: socket.user.id,
                    status: 'offline'
                });
                io.to(getRoomName(campaignId)).emit('presence:list', {
                    users: presence.listConnectedPlayers(campaignId)
                });
            }
        }
        catch(error){
            console.error(error);
        }
    }
}

