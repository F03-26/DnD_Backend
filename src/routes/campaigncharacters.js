const express = require("express");
const router = new express.Router();
const { Op, where } = require('sequelize');

router.post("/join", async(req, res) => {
    try{
        const { campaign_id, character_id } = req.body;
        const campaign = await req.orm.CampaignCharacters.findOne({
            where: {
                campaign_id,
                character_id
            }
        });
        if (campaign) {
            return res.status(400).json({ error: "You are already a member of this campaign" });

        }
        const newCampaignMember = await req.orm.CampaignCharacters.create({campaign_id, character_id, status: 'pending', joinedAt: new Date()});
        return res.status(200).json(newCampaignMember);
    }
    catch(err){
        console.log(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

router.patch("/update-status", async(req, res) => {
    try{
        const { campaign_id, character_id, status } = req.body;
        const campaign = await req.orm.CampaignCharacters.findOne({
            where: {
                campaign_id,
                character_id
            }
        });
        if (!campaign) {
            return res.status(400).json({ error: "You are not a member of this campaign" });
        }
        await campaign.update({status});
        return res.status(200).json(campaign);

    }
    catch(err){
        console.log(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

router.delete("/delete", async(req, res) => {
    try{
        const { campaign_id, character_id } = req.body;
        const campaign = await req.orm.CampaignCharacters.findOne({
            where: {
                campaign_id,
                character_id
                }
        });
        if (!campaign) {
            return res.status(400).json({ error: "You are not a member of this campaign" });
            }
        await campaign.destroy();
        return res.status(200).json(campaign);

    }
    catch(err){
        console.log(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;