const express = require("express");
const router = new express.Router();
const { Op } = require('sequelize');
const crypto = require('crypto');

function generateInviteCode() {
  const code = crypto.randomBytes(4).toString('hex');
  return code;
}

router.post("/", async (req, res) => {
    try{
        const { name, description, dmId, maxPlayers } = req.body;
        const inviteCode = generateInviteCode();
        const campaignData = {
            name,
            description,
            dmId,
            maxPlayers,
            status: 'active',
            inviteCode: inviteCode
        }

        const campaign = await req.orm.Campaigns.create(campaignData);
        res.status(201).json(campaign);
    }
    catch(err){
        console.log(err);
        res.status(500).send(err);
    }
});

module.exports = router;

router.get("/user/all/:id", async (req, res) => {
    try{
        const campaigns = await req.orm.Campaigns.findAll({
            where: {
                dmId: req.user.id
            }
        });
        res.status(200).json(campaigns);
    }
    catch(err){
        console.log(err);
    }
});

router.get("/:id", async (req, res) => {
    try{
        const campaign = await req.orm.Campaigns.findByPk(req.params.id, 
            {
                include: [
                    {
                        model: req.orm.Character,
                        through: {attributes: []}
                    },
                    {
                        model: req.orm.User,
                        through: {attributes: []}
                    }
                ]
            }
        );
        res.status(200).json(campaign);
    }
    catch(err){
        console.log(err);
        res.status(500).send(err);
    }
});

router.put("/:id", async (req, res) => {
    try{
        const campaign = await req.orm.Campaigns.findByPk(req.params.id);
        const { name, description, maxPlayers } = req.body;
        await campaign.update({name, description, maxPlayers});
        res.status(200).json(campaign);

    }
    catch(err){
        console.log(err);
        res.status(500).send(err);
    }
});

router.patch("/invite-code/refresh/:id", async (req, res) => {
    try{
        const campaign = await req.orm.Campaigns.findByPk(req.params.campaignId);
        const inviteCode = generateInviteCode();
        await campaign.update({inviteCode: inviteCode});
        res.status(200).json(inviteCode);
    }
    catch(err){
        console.log(err);
    }
});

module.exports = router;