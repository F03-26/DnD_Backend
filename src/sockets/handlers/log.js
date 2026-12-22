const crypto = require('crypto');

const roomName = (campaignId) => `campaign:${campaignId}`;

// Tirada en servidor: nunca aceptes el resultado desde el cliente
function rollDice(count, sides) {
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(crypto.randomInt(1, sides + 1));
    return rolls;
}

function parseFormula(formula) {
    const match = /^(\d{1,2})d(\d{1,3})([+-]\d{1,3})?$/.exec(formula.replace(/\s/g, ''));
    if (!match) return null;
    const count = Number(match[1]);
    const sides = Number(match[2]);
    const modifier = match[3] ? Number(match[3]) : 0;
    if (count < 1 || count > 20 || sides < 2 || sides > 100) return null;
    return { count, sides, modifier };
}

module.exports = function registerLogHandlers(io, socket, db) {
    
    function requireJoined(campaignId) {
        const role = socket.data.campaigns?.get(campaignId);
        if (!role) throw new Error('NOT_JOINED');
        return role;
    }

    async function saveAndEmit({ campaignId, type, visibility, payload, characterId = null, sessionId = null }) {
        const entry = await db.SessionLogs.create({
            campaign_id: campaignId,
            session_id: sessionId,
            user_Id: socket.user.id,
            character_id: characterId,
            type,
            visibility,
            payload,
        });

        const event = {
            id: entry.id,
            campaignId,
            type,
            visibility,
            payload,
            author: { id: socket.user.id, username: socket.user.username },
            characterId,
            createdAt: entry.createdAt,
        };

        const room = roomName(campaignId);
        if (visibility === 'public') {
            io.to(room).emit('log:new', event);
        } else if (visibility === 'dm_only') {
            io.to(`${room}:dm`).emit('log:new', event);
            socket.emit('log:new', event);
        } else {
            socket.emit('log:new', event);
        }
        return event;
    }

    socket.on('log:chat', async ({ campaignId, text, whisperToDm = false } = {}, ack) => {
        try {
            requireJoined(campaignId);
            if (typeof text !== 'string' || !text.trim() || text.length > 1000) {
                throw new Error('INVALID_TEXT');
            }
            await saveAndEmit({
                campaignId,
                type: 'chat',
                visibility: whisperToDm ? 'dm_only' : 'public',
                payload: { text: text.trim() },
            });
            ack?.({ ok: true });
        } catch (err) {
            ack?.({ ok: false, error: err.message });
        }
    });

    socket.on('log:roll', async ({ campaignId, formula, hidden = false, characterId = null } = {}, ack) => {
        try {
            const role = requireJoined(campaignId);
            const parsed = typeof formula === 'string' ? parseFormula(formula) : null;
            if (!parsed) throw new Error('INVALID_FORMULA');

            const rolls = rollDice(parsed.count, parsed.sides);
            const total = rolls.reduce((a, b) => a + b, 0) + parsed.modifier;

            const visibility = hidden && role === 'dm' ? 'dm_only' : 'public';

            await saveAndEmit({
                campaignId,
                type: 'roll',
                visibility,
                characterId,
                payload: { formula, rolls, modifier: parsed.modifier, total },
            });
            ack?.({ ok: true });
        } catch (err) {
            ack?.({ ok: false, error: err.message });
        }
    });

    socket.on('log:history', async ({ campaignId, afterId = 0, limit = 50 } = {}, ack) => {
        try {
            const role = requireJoined(campaignId);
            const { Op } = db.Sequelize;

            const visibilityFilter =
                role === 'dm'
                    ? {}
                    : {
                          [Op.or]: [
                              { visibility: 'public' },
                              { user_id: socket.user.id },
                          ],
                      };

            const logs = await db.SessionLog.findAll({
                where: {
                    campaign_id: campaignId,
                    id: { [Op.gt]: afterId },
                    ...visibilityFilter,
                },
                order: [['id', 'ASC']],
                limit: Math.min(Number(limit) || 50, 200),
            });
            ack?.({ ok: true, logs });
        } catch (err) {
            ack?.({ ok: false, error: err.message });
        }
    });
};