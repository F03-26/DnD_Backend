const express = require("express");
const router = new express.Router();
const { Op } = require('sequelize');
const crypto = require('crypto');
const { literal } = require('sequelize');

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function generateInviteCode(length = 8) {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
}

router.post("/", async (req, res) => {
    try{
        const { name, description, maxPlayers } = req.body;
        const inviteCode = generateInviteCode();
        const campaignData = {
            name,
            description,
            dmId: req.user.id,
            maxPlayers,
            status: 'active',
            inviteCode: inviteCode
        }

        const campaign = await req.orm.Campaigns.create(campaignData);
        const campaignMemberData = {
            campaign_id: campaign.id,
            user_id: req.user.id,
            role: 'dm',
            joinedAt: new Date()
        }
        await req.orm.CampaignMembers.create(campaignMemberData);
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

router.get("/member/all", async (req, res) => {
    try{
        const campaigns = await req.orm.Campaigns.findAll({
            attributes: {
            include: [
                [
                literal(`(
                    SELECT COUNT(*)
                    FROM "CampaignMembers" AS m
                    WHERE m."campaign_id" = "Campaigns"."id"
                )`),
                'memberCount',
                ],
            ],
            },
            include: [
                {
                    model: req.orm.CampaignMembers,
                    as: 'members',
                    where: { user_id: req.user.id },
                    attributes: ['role', 'joinedAt'],
                    required: true,
                },
            ],
            order: [['updatedAt', 'DESC']],
        });
        res.status(200).json(campaigns);
    }
    catch(err){
        console.log(err);
    }
});

router.get("/:id", async (req, res) => {
    try{
        const campaign = await req.orm.Campaigns.findByPk(req.params.id);
        const campaignMembers = await req.orm.CampaignMembers.findAll({
            where: { campaign_id: req.params.id },
            include: [
                {
                    model: req.orm.User,
                    attributes: ['id', 'username', 'email'],
                    required: true,
                },
            ],
            order: [['updatedAt', 'DESC']],
            raw: true,
        });

        const response = {...campaign.dataValues, members: campaignMembers};

        res.status(200).json(response);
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