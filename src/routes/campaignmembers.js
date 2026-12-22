const express = require("express");
const router = new express.Router();
const { Op, where } = require('sequelize');


async function joinCampaign(req, res, role) {
    const { code, user_id } = req.body;

    const campaign = await req.orm.Campaigns.findOne({
        where: {
            inviteCode: code
        }
    });
    if (!campaign) {
        return res.status(404).json({ error: "Invalid invite code" });
    }

    const campaignMember = await req.orm.CampaignMembers.findOne({
        where: {
            campaign_id: campaign.id,
            user_id
        }
    });
    if (campaignMember) {
        return res.status(400).json({ error: "You are already a member of this campaign" });

    }
    const newCampaignMember = await req.orm.CampaignMembers.create({campaign_id: campaign.id, user_id, role, joinedAt: new Date()});
    return res.status(200).json({
        message: "You have joined the campaign",
        newCampaignMember
        });
}

router.post("/join/player", async(req, res) => {
    joinCampaign(req, res, "player");
});

router.post("/join/dm", async(req, res) => {
    joinCampaign(req, res, "dm");
});

router.post("/join/co_dm", async(req, res) => {
    joinCampaign(req, res, "co_dm");
});

router.post("/join/spectator", async(req, res) => {
    joinCampaign(req, res, "spectator");
});

router.patch("/change-role", async(req, res) => {
    const { campaign_id, user_id, role } = req.body;
    const campaignMember = await req.orm.CampaignMembers.findOne({
        where: {
            campaign_id,
            user_id
        }
       });
    if (!campaignMember) {
        return res.status(404).json({
            message: "Campaign member not found"
            });
        }
    await campaignMember.update({role: role});
    return res.status(200).json({
        message: "Campaign member updated"
    });
});

router.delete("/leave", async(req, res) => {
    const { campaign_id, user_id } = req.body;
    const campaignMember = await req.orm.CampaignMembers.findOne({
        where: {
            campaign_id,
            user_id
        }
        });
    if (!campaignMember) {
        return res.status(404).json({
            message: "Campaign member not found"
        });
    }
    await campaignMember.destroy();
    return res.status(200).json({
        message: "Campaign member deleted"
    });
});

module.exports = router;