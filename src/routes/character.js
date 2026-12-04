const express = require("express");
const router = new express.Router();
const { Op } = require('sequelize');
const upload = require('../middlewares/uploadCharacterImage.js');
const { uploadCharacterImage, deleteImage } = require('../services/imageStorage.js');

router.post('/', upload.single('image'), async(req, res) => {
    let imageKey;
    try{
        const data = JSON.parse(req.body.character);
        if(req.file){
            imageKey = await uploadCharacterImage(req.file.buffer);
        }
        const character = await req.orm.Character.create({
            ...data,
            image_key: imageKey,
            uid: req.user.id        
        });
        return res.status(201).json(character)
    }
    catch(error){
        await deleteImage(imageKey);
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

router.get('/', async(req, res) => {
    try{
        const characters = await req.orm.Character.findAll();
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

const flatten = (items, through, { amount = false } = {}) =>
  items.map(item => {
    const { [through]: t, ...rest } = item.toJSON();
    return {
      ...rest,
      association_id: t?.id ?? null,
      ...(amount && { amount: t?.amount ?? null }),
    };
  });

router.get('/:id', async (req, res) => {
  try {
    const orm = req.orm;

    const character = await orm.Character.findByPk(req.params.id, {
      include: [
        { model: orm.Class },
        { model: orm.Race },
        { model: orm.AbilityScore, as: 'strength' },
        { model: orm.AbilityScore, as: 'dexterity' },
        { model: orm.AbilityScore, as: 'constitution' },
        { model: orm.AbilityScore, as: 'inteligence' },
        { model: orm.AbilityScore, as: 'wisdom' },
        { model: orm.AbilityScore, as: 'charisma' },
      ],
    });

    if (!character) {
      return res.status(404).json({ error: 'Personaje no encontrado' });
    }

    const [weapons, armors, feats, languages, gears, spells, tools, traits, profs] =
      await Promise.all([
        character.getWeapons({
          joinTableAttributes: ['id'],
          include: [{
            model: orm.Properties,
            through: { attributes: ['values'] },
          }],
        }),
        character.getArmors({ joinTableAttributes: ['id'] }),
        character.getFeats({ joinTableAttributes: ['id'] }),
        character.getLanguages({ joinTableAttributes: [] }),
        character.getGears({ joinTableAttributes: ['id', 'amount'] }),
        character.getSpells({ joinTableAttributes: [] }),
        character.getTools({ joinTableAttributes: ['id'] }),
        character.getTraits({ joinTableAttributes: [] }),
        character.getProfs(),
      ]);

    const charObj = character.toJSON();

    charObj.Weapons = weapons.map(w => {
      const { CharacterWeapon, Properties, ...rest } = w.toJSON();
      return {
        ...rest,
        association_id: CharacterWeapon?.id ?? null,
        Properties: (Properties || []).map(({ WeaponsProperties, ...p }) => ({
          ...p,
          values: WeaponsProperties?.values ?? null,
        })),
      };
    });

    charObj.Armors = flatten(armors, 'CharacterArmor')
      .sort((a, b) => a.association_id - b.association_id);
    charObj.Feats = flatten(feats, 'CharacterFeat');
    charObj.Gears = flatten(gears, 'CharacterGear', { amount: true });
    charObj.Tools = flatten(tools, 'CharacterTool');
    charObj.Languages = languages.map(l => { const { CharacterLanguage, ...r } = l.toJSON(); return r; });
    charObj.Spells = spells.map(s => { const { CharacterSpell, ...r } = s.toJSON(); return r; });
    charObj.Traits = traits.map(t => { const { CharacterTrait, ...r } = t.toJSON(); return r; });
    charObj.profs = profs.map(p => p.toJSON());

    return res.status(200).json(charObj);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al obtener el personaje' });
  }
});

router.get('/user/:id', async(req, res) => {
    try{
        const characters = await req.orm.Character.findAll({
            where: {
                uid: req.params.id
            },
            include: [{
                model: req.orm.Class,
            },{
                model: req.orm.Race,
            }]
        });
        if(characters != []){
            return res.status(200).json(characters);
        }
        else{
            return res.status(404).json({error: "Characters not found"});
        }
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

router.patch('/:id/image', upload.single('image'), async(req, res) => {
    try{
        const character = await req.orm.Character.findByPk(req.params.id);
        if(!character){
            return res.status(404).json({error: 'character not found'});
        }
        if(req.file){
            const oldImageKey = character.image_key;
            const imageKey = await uploadCharacterImage(req.file.buffer);
            await character.update({image_key: imageKey});
            await deleteImage(oldImageKey);
            return res.status(200).json(character);          
        }
        else{
            return res.status(400).json({error: 'No image file provided'});
        }
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

router.put('/:id/hp', async(req, res) => {
    try{
        const character = req.orm.Character.findByPk(req.params.id);
        if(character){
            await character.update({hit_points: req.body});
            return res.status(200).json(character);
        }
        else{
            return res.status(404).json({error: 'character not found'});
        }
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

router.patch('/:id', async(req, res) => {
    try{
        const character = await req.orm.Character.findByPk(req.params.id);
        if(character){
            await character.update(req.body);
            return res.status(200).json(character);
        }
        else{
            return res.status(404).json({error: 'character not found'});
        }
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

router.delete('/:id', async(req, res) => {
    try{
        const character = await req.orm.Character.findByPk(req.params.id);
        if(character){
            await character.destroy();
            return res.status(200).json(character);
        }
        else{
            return res.status(404).json({error: 'character not found'});
        }
    }
    catch(error){
        console.log(error.message);
        return res.status(400).json({error: error.message});
    }
});

module.exports = router;