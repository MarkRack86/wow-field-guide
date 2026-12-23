"""Market refresh for the WoW Forever Field Guide, run by GitHub Actions (tools/ci_refresh.py) at five to every hour.
Reads the Normal-ruleset Horde Auction House (EU) from Blizzard's API and writes JSON files:
prices.json, recent.json, alerts.json, char.json and auctions.json (the tracked commodity listings, for sell speed).
usage: refresh.py <out_dir> [recent.json] [watch.json] [char.json] [gear.json]
       refresh.py speed <out_dir>   (waits for Blizzard's next hourly snapshot and counts the units sold in between)
       refresh.py pair <earlier auctions.json> <later auctions.json> <out_dir>   (the same count from two saved runs)
env: BNET_ID and BNET_SECRET, or a network secret for oauth.battle.net on the environment
"""
import json, os, subprocess, sys, time, datetime, statistics
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo

NAMES = {"2447":"Peacebloom","765":"Silverleaf","2449":"Earthroot","785":"Mageroyal","2450":"Briarthorn","2452":"Swiftthistle","3820":"Stranglekelp","2453":"Bruiseweed","3355":"Wild Steelbloom","3369":"Grave Moss","3356":"Kingsblood","3357":"Liferoot","3818":"Fadeleaf","3821":"Goldthorn","3358":"Khadgar's Whisker","3819":"Wintersbite","4625":"Firebloom","8831":"Purple Lotus","8836":"Arthas' Tears","8838":"Sungrass","8839":"Blindweed","8845":"Ghost Mushroom","8846":"Gromsblood","13464":"Golden Sansam","13463":"Dreamfoil","13465":"Mountain Silversage","13466":"Plaguebloom","13467":"Icecap","13468":"Black Lotus","8153":"Wildvine","3371":"Empty Vial","3372":"Leaded Vial","8925":"Crystal Vial","18256":"Imbued Vial","2678":"Mild Spices","2692":"Hot Spices","3713":"Soothing Spices","2320":"Coarse Thread","2321":"Fine Thread","4291":"Silken Thread","4289":"Salt","2880":"Weak Flux","3466":"Strong Flux","730":"Murloc Eye","6359":"Firefin Snapper","6358":"Oily Blackmouth","6370":"Blackmouth Oil","6371":"Fire Oil","13422":"Stonescale Eel","13423":"Stonescale Oil","6522":"Deviate Fish","247754":"Minor Arcane Elixir","247755":"Elixir of Minor Force","5997":"Elixir of Minor Defense","2455":"Minor Mana Potion","2458":"Elixir of Minor Fortitude","3383":"Elixir of Wisdom","3385":"Lesser Mana Potion","6373":"Elixir of Fire Power","3827":"Mana Potion","3825":"Elixir of Lesser Fortitude","8951":"Elixir of Defense","6052":"Nature Protection Potion","6149":"Greater Mana Potion","9154":"Draught of Detect Undead","13443":"Superior Mana Potion","13445":"Elixir of Greater Defense","9264":"Elixir of Shadow Power","250943":"Major Frenzy Potion","2457":"Elixir of Minor Agility","2459":"Swiftness Potion","3390":"Elixir of Lesser Agility","13444":"Major Mana Potion","2454":"Elixir of Minor Strength","3382":"Minor Troll's Blood Elixir","4596":"Minor Discolored Healing Potion","247239":"Lesser Discolored Healing Potion","2456":"Minor Rejuvenation Potion","1251":"Linen Bandage","2581":"Heavy Linen Bandage","3530":"Wool Bandage","3531":"Heavy Wool Bandage","6450":"Silk Bandage","6451":"Heavy Silk Bandage","8544":"Mageweave Bandage","8545":"Heavy Mageweave Bandage","14529":"Runecloth Bandage","14530":"Heavy Runecloth Bandage","118":"Minor Healing Potion","858":"Lesser Healing Potion","929":"Healing Potion","1710":"Greater Healing Potion","3928":"Superior Healing Potion","13446":"Major Healing Potion","2589":"Linen Cloth","2592":"Wool Cloth","4306":"Silk Cloth","4338":"Mageweave Cloth","14047":"Runecloth","2934":"Ruined Leather Scraps","2318":"Light Leather","783":"Light Hide","2319":"Medium Leather","4232":"Medium Hide","4234":"Heavy Leather","4231":"Cured Light Hide","4233":"Cured Medium Hide","4236":"Cured Heavy Hide","2304":"Light Armor Kit","2313":"Medium Armor Kit","2996":"Bolt of Linen Cloth","2997":"Bolt of Woolen Cloth","4305":"Bolt of Silk Cloth","4339":"Bolt of Mageweave","4238":"Linen Bag","2770":"Copper Ore","2771":"Tin Ore","2775":"Silver Ore","2772":"Iron Ore","2776":"Gold Ore","3858":"Mithril Ore","2835":"Rough Stone","2836":"Coarse Stone","2840":"Copper Bar","3576":"Tin Bar","2841":"Bronze Bar","2842":"Silver Bar","3575":"Iron Bar","3577":"Gold Bar","3859":"Steel Bar","3860":"Mithril Bar","2862":"Rough Sharpening Stone","4357":"Rough Blasting Powder","4359":"Handful of Copper Bolts","4361":"Copper Tube","4363":"Copper Modulator","4364":"Coarse Blasting Powder","4371":"Bronze Tube","4375":"Whirring Bronze Gizmo","4382":"Bronze Framework","10558":"Gold Power Core","4387":"Iron Strut","10559":"Mithril Tube","10560":"Unstable Trigger","10561":"Mithril Casing","10940":"Strange Dust","11083":"Soul Dust","11137":"Vision Dust","10938":"Lesser Magic Essence","10939":"Greater Magic Essence","10998":"Lesser Astral Essence","11082":"Greater Astral Essence","11135":"Greater Mystic Essence","10978":"Small Glimmering Shard","11084":"Large Glimmering Shard","11138":"Small Glowing Shard","11139":"Large Glowing Shard","11177":"Small Radiant Shard","11178":"Large Radiant Shard","248682":"Waylaid Crate: Apprentice Herbs","248683":"Waylaid Crate: Apprentice Ore","248684":"Waylaid Crate: Apprentice Textiles","248685":"Waylaid Crate: Apprentice Curiosities","248702":"Waylaid Crate: Apprentice Fabrics","248703":"Waylaid Crate: Apprentice Ingots","248704":"Waylaid Crate: Apprentice Parts","248686":"Waylaid Crate: Journeyman Herbs","248687":"Waylaid Crate: Journeyman Ore","248688":"Waylaid Crate: Journeyman Textiles","248689":"Waylaid Crate: Journeyman Curiosities","248705":"Waylaid Crate: Journeyman Fabrics","248706":"Waylaid Crate: Journeyman Ingots","248707":"Waylaid Crate: Journeyman Parts","248690":"Waylaid Crate: Earthly Expert Herbs","248691":"Waylaid Crate: Flowering Expert Herbs","248692":"Waylaid Crate: Expert Ore","248693":"Waylaid Crate: Expert Textiles","248694":"Waylaid Crate: Expert Curiosities","248708":"Waylaid Crate: Expert Fabrics","248709":"Waylaid Crate: Expert Ingots","248710":"Waylaid Crate: Expert Parts","769":"Chunk of Boar Meat","818":"Tigerseye","1206":"Moss Agate","1210":"Shadowgem","2325":"Black Dye","2604":"Red Dye","2605":"Green Dye","2673":"Coyote Meat","2838":"Heavy Stone","3470":"Rough Grinding Stone","3478":"Coarse Grinding Stone","3486":"Heavy Grinding Stone","4246":"Fine Leather Belt","4304":"Thick Leather","4340":"Gray Dye","4377":"Heavy Blasting Powder","4470":"Simple Wood","4603":"Raw Spotted Yellowtail","5051":"Dig Rat","5500":"Iridescent Pearl","5504":"Tangy Clam Meat","6037":"Truesilver Bar","6217":"Copper Rod","6261":"Orange Dye","6338":"Silver Rod","6362":"Raw Rockscale Cod","7067":"Elemental Earth","7071":"Iron Buckle","7075":"Core of Earth","7076":"Essence of Earth","7910":"Star Ruby","7912":"Solid Stone","7966":"Solid Grinding Stone","7971":"Black Pearl","7972":"Ichor of Undeath","8170":"Rugged Leather","8343":"Heavy Silken Thread","8365":"Raw Mithril Head Trout","10505":"Solid Blasting Powder","11128":"Golden Rod","11144":"Truesilver Rod","11176":"Dream Dust","12359":"Thorium Bar","12365":"Dense Stone","12644":"Dense Grinding Stone","13760":"Raw Sunscale Salmon","13926":"Golden Pearl","14048":"Bolt of Runecloth","14256":"Felcloth","14341":"Rune Thread","14342":"Mooncloth","14343":"Small Brilliant Shard","14344":"Large Brilliant Shard","16203":"Greater Eternal Essence","16204":"Illusion Dust","16206":"Arcanite Rod","18255":"Runn Tum Tuber","247786":"Mote of Magic","249726":"Azerothium Bar","251291":"Heavy Thorium Bar","249399":"Frilled Lichen","249424":"Rosecap","249274":"Stranglevine","248821":"Demonsage","248822":"Death Lotus","248823":"Marefoil","268415":"Commonplace Herb Seeds","268416":"Uncommon Herb Seeds","268417":"Unusual Herb Seeds","268418":"Scarce Herb Seeds","1288":"Large Venom Sac","2553":"Recipe: Elixir of Minor Agility","2555":"Recipe: Swiftness Potion","3384":"Minor Magic Resistance Potion","3386":"Potion of Poison Cleansing","3387":"Limited Invulnerability Potion","3388":"Lesser Troll's Blood Elixir","3389":"Elixir of Lesser Defense","3391":"Elixir of Ogre Strength","3393":"Recipe: Minor Magic Resistance Potion","3394":"Recipe: Potion of Poison Cleansing","3395":"Recipe: Limited Invulnerability Potion","3396":"Recipe: Elixir of Lesser Agility","3823":"Lesser Invisibility Potion","3824":"Shadow Oil","3826":"Troll's Blood Elixir","3828":"Draught of Detect Lesser Invisibility","3829":"Frost Oil","3830":"Recipe: Elixir of Lesser Fortitude","3831":"Recipe: Troll's Blood Elixir","3832":"Recipe: Elixir of Detect Lesser Invisibility","4342":"Purple Dye","4623":"Lesser Stoneshield Potion","4624":"Recipe: Lesser Stoneshield Potion","5631":"Rage Potion","5633":"Great Rage Potion","5634":"Free Action Potion","5635":"Sharp Claw","5637":"Large Fang","5640":"Recipe: Rage Potion","5642":"Recipe: Free Action Potion","5643":"Recipe: Great Rage Potion","5996":"Draught of Water Breathing","6048":"Shadow Protection Potion","6050":"Frost Protection Potion","6051":"Holy Protection Potion","6211":"Recipe: Elixir of Ogre's Strength","6372":"Swim Speed Potion","6662":"Elixir of Giant Growth","6663":"Recipe: Elixir of Giant Growth","7068":"Elemental Fire","7069":"Elemental Air","7070":"Elemental Water","7078":"Essence of Fire","7080":"Essence of Water","7082":"Essence of Air","8827":"Draught of Water Walking","8949":"Elixir of Agility","8956":"Oil of Immolation","9030":"Restorative Potion","9036":"Magic Resistance Potion","9088":"Gift of Arthas","9144":"Wildvine Potion","9155":"Arcane Elixir","9172":"Invisibility Potion","9179":"Elixir of Greater Intellect","9187":"Elixir of Greater Agility","9197":"Draught of Dream Vision","9206":"Elixir of Greater Strength","9210":"Ghost Dye","9224":"Potion of Demon Slaying","9233":"Draught of Detect Demon","9262":"Black Vitriol","9293":"Recipe: Magic Resistance Potion","9294":"Recipe: Wildvine Potion","9295":"Recipe: Invisibility Potion","9296":"Recipe: Gift of Arthas","9297":"Recipe: Draught of Dream Vision","9298":"Recipe: Elixir of Giants","9301":"Recipe: Elixir of Shadow Power","9303":"Recipe: Philosopher's Stone","10286":"Heart of the Wild","10592":"Catseye Draught","12190":"Dreamless Sleep Potion","12803":"Living Essence","12804":"Powerful Mojo","13442":"Mighty Rage Potion","13447":"Elixir of the Sages","13452":"Elixir of the Mongoose","13453":"Elixir of Brute Force","13454":"Greater Arcane Elixir","13456":"Greater Frost Protection Potion","13457":"Greater Fire Protection Potion","13458":"Greater Nature Protection Potion","13459":"Greater Shadow Protection Potion","13460":"Greater Holy Protection Potion","13461":"Greater Arcane Protection Potion","13462":"Purification Potion","13476":"Recipe: Mighty Rage Potion","13477":"Recipe: Superior Mana Potion","13478":"Recipe: Elixir of Superior Defense","13479":"Recipe: Elixir of the Sages","13481":"Recipe: Elixir of Brute Force","13491":"Recipe: Elixir of the Mongoose","13492":"Recipe: Purification Potion","13493":"Recipe: Greater Arcane Elixir","13494":"Recipe: Greater Fire Protection Potion","13495":"Recipe: Greater Frost Protection Potion","13496":"Recipe: Greater Nature Protection Potion","13497":"Recipe: Greater Arcane Protection Potion","13499":"Recipe: Greater Shadow Protection Potion","13500":"Recipe: Greater Holy Protection Potion","13506":"Flask of Petrification","13510":"Flask of the Titans","13511":"Flask of Distilled Wisdom","13512":"Flask of Supreme Power","13513":"Flask of Chromatic Resistance","13518":"Recipe: Flask of Petrification","13519":"Recipe: Flask of the Titans","13520":"Recipe: Flask of Distilled Wisdom","13521":"Recipe: Flask of Supreme Power","13522":"Recipe: Flask of Chromatic Resistance","17708":"Elixir of Frost Power","17709":"Recipe: Elixir of Frost Power","18253":"Major Rejuvenation Potion","18257":"Recipe: Major Rejuvenation Potion","18294":"Draught of Greater Water Breathing","19931":"Gurubashi Mojo Madness","19943":"Massive Mojo","20002":"Greater Dreamless Sleep Potion","20004":"Major Troll's Blood Elixir","20007":"Mageblood Elixir","20008":"Living Action Potion","21546":"Elixir of Holy Power","21547":"Recipe: Elixir of Greater Firepower","246948":"Distilled Firewater","247240":"Discolored Healing Potion","247241":"Greater Discolored Healing Potion","247242":"Superior Discolored Healing Potion","249409":"Cerulean Dye","249430":"Magenta Dye","249431":"Viridian Dye","250327":"Potion of Predatory Senses","250328":"Elixir of Cunning","250329":"Elixir of the Phalanx","250330":"Minor Cleric's Elixir","250331":"Lesser Cleric's Elixir","250332":"Cleric's Elixir","250333":"Greater Cleric's Elixir","250334":"Elixir of Fortitude","250335":"Elixir of Greater Fortitude","250336":"Elixir of Wicked Regeneration","250337":"Elixir of the Owl","250338":"Elixir of Sages","250339":"Minor Mageblood Elixir","250340":"Lesser Mageblood Elixir","250341":"Greater Mageblood Elixir","250342":"Lesser Arcane Elixir","250343":"Elixir of Nature Power","250344":"Elixir of Minor Spirit","250345":"Elixir of Lesser Spirit","250346":"Elixir of Spirit","250347":"Elixir of Greater Spirit","250348":"Elixir of the Whale","250349":"Elixir of Strength","250350":"Elixir of Ferocity","250351":"Elixir of the Grizzly","250353":"Elixir of Lesser Intellect","250354":"Elixir of Intellect","250363":"Recipe: Potion of Predatory Senses","250366":"Recipe: Minor Cleric's Elixir","250368":"Recipe: Cleric's Elixir","250370":"Recipe: Elixir of Fortitude","250375":"Recipe: Minor Mageblood Elixir","250380":"Recipe: Elixir of Minor Spirit","250382":"Recipe: Elixir of Spirit","250385":"Recipe: Elixir of Strength","250389":"Recipe: Elixir of Intellect","250932":"Minor Spellblasting Potion","250933":"Lesser Spellblasting Potion","250934":"Spellblasting Potion","250935":"Greater Spellblasting Potion","250936":"Superior Spellblasting Potion","250937":"Major Spellblasting Potion","250938":"Minor Frenzy Potion","250939":"Lesser Frenzy Potion","250940":"Frenzy Potion","250941":"Greater Frenzy Potion","250942":"Superior Frenzy Potion","250944":"Minor Mender's Potion","250945":"Lesser Mender's Potion","250946":"Mender's Potion","250947":"Greater Mender's Potion","250948":"Superior Mender's Potion","250949":"Major Mender's Potion","250950":"Potion of Venomous Blood","250951":"Caustic Smog Potion","250953":"Dragonfire Potion","250954":"Potion of Elemental Purging","250955":"Potion of Beast Slaying","250976":"Recipe: Minor Spellblasting Potion","250977":"Recipe: Lesser Spellblasting Potion","250980":"Recipe: Superior Spellblasting Potion","250982":"Recipe: Minor Frenzy Potion","250983":"Recipe: Lesser Frenzy Potion","250986":"Recipe: Superior Frenzy Potion","250988":"Recipe: Minor Mender's Potion","250989":"Recipe: Lesser Mender's Potion","250992":"Recipe: Superior Mender's Potion","255723":"Manual: Greater Healing Potion","255725":"Manual: Superior Healing Potion","255729":"Manual: Major Healing Potion","273085":"Blueprint: Fermenter","274273":"Flask of Natural Accuracy","274274":"Flask of Natural Aggression","274275":"Flask of Natural Precision","274276":"Flask of Natural Swiftness","279956":"Mana Well","279970":"Fermenter","9061":"Goblin Rocket Fuel","9260":"Volatile Rum","10644":"Recipe: Goblin Rocket Fuel","814":"Flask of Oil","1529":"Jade","2324":"Bleach","2569":"Linen Boots","2570":"Linen Cloak","2572":"Red Linen Robe","2575":"Red Linen Shirt","2576":"White Linen Shirt","2577":"Blue Linen Shirt","2578":"Barbaric Linen Vest","2579":"Green Linen Shirt","2580":"Reinforced Linen Cape","2582":"Green Woolen Vest","2583":"Woolen Boots","2585":"Gray Woolen Robe","2587":"Gray Woolen Shirt","2598":"Pattern: Red Linen Robe","2601":"Pattern: Gray Woolen Robe","3182":"Spider's Silk","3864":"Citrine","4240":"Woolen Bag","4241":"Green Woolen Bag","4245":"Small Silk Pack","4292":"Pattern: Green Woolen Bag","4307":"Heavy Linen Gloves","4308":"Green Linen Bracers","4309":"Handstitched Linen Britches","4310":"Heavy Woolen Gloves","4311":"Heavy Woolen Cloak","4312":"Soft-soled Linen Boots","4313":"Red Woolen Boots","4315":"Reinforced Woolen Shoulders","4316":"Heavy Woolen Pants","4317":"Phoenix Pants","4319":"Azure Silk Gloves","4320":"Spidersilk Boots","4321":"Spider Silk Slippers","4322":"Enchanter's Cowl","4323":"Shadow Hood","4324":"Azure Silk Vest","4325":"Boots of the Enchanter","4326":"Long Silken Cloak","4327":"Icy Cloak","4328":"Spider Belt","4329":"Star Belt","4330":"Stylish Red Shirt","4331":"Phoenix Gloves","4332":"Bright Yellow Shirt","4333":"Dark Silk Shirt","4334":"Formal White Shirt","4335":"Rich Purple Silk Shirt","4336":"Black Swashbuckler's Shirt","4337":"Thick Spider's Silk","4341":"Yellow Dye","4343":"Brown Linen Pants","4344":"Brown Linen Shirt","4345":"Pattern: Red Woolen Boots","4346":"Pattern: Heavy Woolen Cloak","4347":"Pattern: Reinforced Woolen Shoulders","4348":"Pattern: Phoenix Gloves","4349":"Pattern: Phoenix Pants","4350":"Pattern: Spider Silk Slippers","4351":"Pattern: Shadow Hood","4352":"Pattern: Boots of the Enchanter","4353":"Pattern: Spider Belt","4354":"Pattern: Rich Purple Silk Shirt","4355":"Pattern: Icy Cloak","4356":"Pattern: Star Belt","4589":"Long Elegant Feather","5498":"Small Lustrous Pearl","5542":"Pearl-clasped Cloak","5762":"Red Linen Bag","5763":"Red Woolen Bag","5764":"Green Silk Pack","5765":"Black Silk Pack","5766":"Lesser Wizard's Robe","5770":"Robes of Arcana","5771":"Pattern: Red Linen Bag","5772":"Pattern: Red Woolen Bag","5773":"Pattern: Robes of Arcana","5774":"Pattern: Green Silk Pack","5775":"Pattern: Black Silk Pack","6238":"Brown Linen Robe","6239":"Red Linen Vest","6240":"Blue Linen Vest","6241":"White Linen Robe","6242":"Blue Linen Robe","6260":"Blue Dye","6263":"Blue Overalls","6264":"Greater Adept's Robe","6270":"Pattern: Blue Linen Vest","6271":"Pattern: Red Linen Vest","6272":"Pattern: Blue Linen Robe","6274":"Pattern: Blue Overalls","6275":"Pattern: Greater Adept's Robe","6384":"Stylish Blue Shirt","6385":"Stylish Green Shirt","6390":"Pattern: Stylish Blue Shirt","6391":"Pattern: Stylish Green Shirt","6786":"Simple Dress","6787":"White Woolen Dress","6795":"White Swashbuckler's Shirt","7046":"Azure Silk Pants","7047":"Hands of Darkness","7048":"Azure Silk Hood","7049":"Truefaith Gloves","7050":"Silk Headband","7052":"Azure Silk Belt","7053":"Azure Silk Cloak","7055":"Crimson Silk Belt","7056":"Crimson Silk Cloak","7057":"Green Silken Shoulders","7059":"Crimson Silk Shoulders","7060":"Azure Shoulders","7061":"Earthen Silk Belt","7062":"Crimson Silk Pantaloons","7063":"Crimson Silk Robe","7064":"Crimson Silk Gloves","7065":"Green Silk Armor","7072":"Naga Scale","7077":"Heart of Fire","7079":"Globe of Water","7084":"Pattern: Crimson Silk Shoulders","7085":"Pattern: Azure Shoulders","7086":"Pattern: Earthen Silk Belt","7090":"Pattern: Green Silk Armor","7091":"Pattern: Truefaith Gloves","7092":"Pattern: Hands of Darkness","9999":"Black Mageweave Leggings","10001":"Black Mageweave Robe","10002":"Shadoweave Pants","10003":"Black Mageweave Gloves","10004":"Shadoweave Robe","10007":"Red Mageweave Vest","10008":"White Bandit Mask","10009":"Red Mageweave Pants","10010":"Stormcloth Pants","10011":"Stormcloth Gloves","10018":"Red Mageweave Gloves","10019":"Dreamweave Gloves","10021":"Dreamweave Vest","10023":"Shadoweave Gloves","10024":"Black Mageweave Headband","10025":"Shadoweave Mask","10026":"Black Mageweave Boots","10027":"Black Mageweave Shoulders","10028":"Shadoweave Shoulders","10029":"Red Mageweave Shoulders","10030":"Admiral's Hat","10031":"Shadoweave Boots","10032":"Stormcloth Headband","10033":"Red Mageweave Headband","10034":"Tuxedo Shirt","10035":"Tuxedo Pants","10036":"Tuxedo Jacket","10038":"Stormcloth Shoulders","10039":"Stormcloth Boots","10040":"White Wedding Dress","10041":"Dreamweave Circlet","10042":"Cindercloth Robe","10044":"Cindercloth Boots","10045":"Simple Linen Pants","10046":"Simple Linen Boots","10047":"Simple Kilt","10048":"Colorful Kilt","10050":"Mageweave Bag","10051":"Red Mageweave Bag","10052":"Orange Martial Shirt","10053":"Simple Black Dress","10054":"Lavender Mageweave Shirt","10055":"Pink Mageweave Shirt","10285":"Shadow Silk","10290":"Pink Dye","10300":"Pattern: Red Mageweave Vest","10301":"Pattern: White Bandit Mask","10302":"Pattern: Red Mageweave Pants","10311":"Pattern: Orange Martial Shirt","10312":"Pattern: Red Mageweave Gloves","10314":"Pattern: Lavender Mageweave Shirt","10315":"Pattern: Red Mageweave Shoulders","10316":"Pattern: Colorful Kilt","10317":"Pattern: Pink Mageweave Shirt","10318":"Pattern: Admiral's Hat","10320":"Pattern: Red Mageweave Headband","10321":"Pattern: Tuxedo Shirt","10323":"Pattern: Tuxedo Pants","10325":"Pattern: White Wedding Dress","10326":"Pattern: Tuxedo Jacket","10463":"Pattern: Shadoweave Mask","11040":"Morrowgrain","11134":"Lesser Mystic Essence","11174":"Lesser Nether Essence","11287":"Lesser Magic Wand","11289":"Lesser Mystic Wand","11291":"Star Wood","12360":"Arcanite Bar","12364":"Huge Emerald","12655":"Enchanted Thorium Bar","12662":"Demonic Rune","12800":"Azerothian Diamond","12808":"Essence of Undeath","12809":"Guardian Stone","12810":"Enchanted Leather","13856":"Runecloth Belt","13857":"Runecloth Tunic","13858":"Runecloth Robe","13860":"Runecloth Cloak","13863":"Runecloth Gloves","13864":"Runecloth Boots","13865":"Runecloth Pants","13866":"Runecloth Headband","13867":"Runecloth Shoulders","13868":"Frostweave Robe","13869":"Frostweave Tunic","13870":"Frostweave Gloves","13871":"Frostweave Pants","14042":"Cindercloth Vest","14043":"Cindercloth Gloves","14044":"Cindercloth Cloak","14045":"Cindercloth Pants","14046":"Runecloth Bag","14100":"Brightcloth Robe","14101":"Brightcloth Gloves","14103":"Brightcloth Cloak","14104":"Brightcloth Pants","14106":"Felcloth Robe","14107":"Felcloth Pants","14108":"Felcloth Boots","14111":"Felcloth Hood","14112":"Felcloth Shoulders","14128":"Wizardweave Robe","14130":"Wizardweave Turban","14132":"Wizardweave Leggings","14134":"Cloak of Fire","14136":"Robe of Winter Night","14137":"Mooncloth Leggings","14138":"Mooncloth Vest","14139":"Mooncloth Shoulders","14140":"Mooncloth Circlet","14141":"Ghostweave Vest","14142":"Ghostweave Gloves","14143":"Ghostweave Belt","14144":"Ghostweave Pants","14146":"Gloves of Spell Mastery","14155":"Mooncloth Bag","14156":"Bottomless Bag","14227":"Ironweb Spider Silk","14466":"Pattern: Frostweave Tunic","14467":"Pattern: Frostweave Robe","14468":"Pattern: Runecloth Bag","14470":"Pattern: Runecloth Tunic","14471":"Pattern: Cindercloth Vest","14473":"Pattern: Ghostweave Belt","14474":"Pattern: Frostweave Gloves","14476":"Pattern: Cindercloth Gloves","14477":"Pattern: Ghostweave Gloves","14478":"Pattern: Brightcloth Robe","14479":"Pattern: Brightcloth Gloves","14480":"Pattern: Ghostweave Vest","14482":"Pattern: Cindercloth Cloak","14484":"Pattern: Brightcloth Cloak","14485":"Pattern: Wizardweave Leggings","14489":"Pattern: Frostweave Pants","14490":"Pattern: Cindercloth Pants","14491":"Pattern: Runecloth Pants","14492":"Pattern: Felcloth Boots","14494":"Pattern: Brightcloth Pants","14495":"Pattern: Ghostweave Pants","14496":"Pattern: Felcloth Hood","14497":"Pattern: Mooncloth Leggings","14498":"Pattern: Runecloth Headband","14499":"Pattern: Mooncloth Bag","14500":"Pattern: Wizardweave Robe","14501":"Pattern: Mooncloth Vest","14504":"Pattern: Runecloth Shoulders","14505":"Pattern: Wizardweave Turban","14506":"Pattern: Felcloth Robe","14507":"Pattern: Mooncloth Shoulders","14508":"Pattern: Felcloth Shoulders","14509":"Pattern: Mooncloth Circlet","14510":"Pattern: Bottomless Bag","14511":"Pattern: Gloves of Spell Mastery","16202":"Lesser Eternal Essence","16979":"Flarecore Gloves","16980":"Flarecore Mantle","17010":"Fiery Core","17011":"Lava Core","17012":"Core Leather","17034":"Maple Seed","17035":"Stranglethorn Seed","17723":"Green Holiday Shirt","17724":"Pattern: Green Holiday Shirt","18263":"Flarecore Wraps","18405":"Belt of the Archmage","18407":"Felcloth Gloves","18408":"Inferno Gloves","18409":"Mooncloth Gloves","18413":"Cloak of Warding","18486":"Mooncloth Robe","19047":"Wisdom of the Timbermaw","19050":"Mantle of the Timbermaw","19056":"Argent Boots","19059":"Argent Shoulders","19156":"Flarecore Robe","19165":"Flarecore Leggings","19682":"Bloodvine Vest","19683":"Bloodvine Leggings","19684":"Bloodvine Boots","19726":"Bloodvine","20520":"Dark Rune","20537":"Runed Stygian Boots","20538":"Runed Stygian Leggings","20539":"Runed Stygian Belt","20744":"Minor Wizard Oil","20745":"Minor Mana Oil","20746":"Lesser Wizard Oil","20748":"Brilliant Mana Oil","20749":"Brilliant Wizard Oil","20750":"Wizard Oil","20752":"Formula: Minor Mana Oil","20753":"Formula: Lesser Wizard Oil","20758":"Formula: Minor Wizard Oil","21154":"Festival Dress","21340":"Soul Pouch","21341":"Felcloth Bag","21342":"Core Felcloth Bag","21358":"Pattern: Soul Pouch","21542":"Festival Suit","22246":"Enchanted Mageweave Pouch","22248":"Enchanted Runecloth Bag","22249":"Big Bag of Enchantment","22251":"Cenarion Herb Bag","22252":"Satchel of Cenarius","22307":"Pattern: Enchanted Mageweave Pouch","22652":"Glacial Vest","22654":"Glacial Gloves","22655":"Glacial Wrists","22658":"Glacial Cloak","22660":"Gaea's Embrace","22682":"Frozen Rune","22756":"Sylvan Vest","22757":"Sylvan Crown","22758":"Sylvan Shoulders","34085":"Red Winter Clothes","34087":"Green Winter Clothes","210781":"Phoenix Bindings","215366":"Invoker's Cord","215369":"Pattern: Invoker's Cord","217287":"Greater Mystic Wand","247789":"Novice's Practice Wand","249144":"Twisted Nether Wand","249232":"Lesser Eternal Wand","249234":"Dreambough Wand","249427":"Pristine Leather","249428":"Pristine Hide","249429":"Pristine Scale","253664":"Linen Reagent Bag","253665":"Pattern: Linen Reagent Bag","253667":"Woolen Reagent Bag","253668":"Pattern: Woolen Reagent Bag","253973":"Silk Reagent Bag","253999":"Earthen Leggings","254000":"Pattern: Earthen Leggings","254013":"Earthen Silk Slippers","254014":"Pattern: Earthen Silk Slippers","254015":"Earthen Silk Hood","254016":"Pattern: Earthen Silk Hood","254017":"Earthen Silk Gloves","254018":"Pattern: Earthen Silk Gloves","254019":"Earthen Silk Cuffs","254020":"Pattern: Earthen Silk Cuffs","254021":"Gilded Handwraps","254022":"Pattern: Gilded Handwraps","254033":"Earthen Silk Shoulders","254034":"Pattern: Earthen Silk Shoulders","254035":"Mageweave Reagent Bag","254073":"Ghostweave Cord","254074":"Pattern: Ghostweave Cord","254075":"Earthenweave Gloves","254076":"Pattern: Earthenweave Gloves","254077":"Earthenweave Cord","254078":"Pattern: Earthenweave Cord","254079":"Runecloth Reagent Bag","254093":"Earthenweave Boots","254094":"Pattern: Earthenweave Boots","254119":"Earthenweave Mantle","254120":"Pattern: Earthenweave Mantle","254121":"Earthenweave Vest","254122":"Pattern: Earthenweave Vest","254123":"Runecloth Cuffs","254125":"Earthenweave Leggings","254126":"Pattern: Earthenweave Leggings","254131":"Earthenweave Cuffs","254132":"Pattern: Earthenweave Cuffs","254133":"Mooncloth Reagent Bag","254137":"Earthenweave Crown","254138":"Pattern: Earthenweave Crown","254139":"Bottomless Reagent Bag","254140":"Pattern: Bottomless Reagent Bag","254681":"Pattern: Stormcloth Pants","254684":"Pattern: Stormcloth Headband","254685":"Pattern: Stormcloth Shoulders","254686":"Pattern: Stormcloth Boots","275604":"Venomspew Gloves","275605":"Venomspew Cord","275606":"Venomspew Footpads","275607":"Swarmtender's Gloves","275608":"Swarmtender's Cord","275609":"Swarmtender's Footpads","277010":"Cloudy Stormsewn Vest","277011":"Cloudy Stormsewn Cuffs","277012":"Cloudy Stormsewn Handwraps","277013":"Cloudy Stormsewn Cord","277014":"Cloudy Stormsewn Leggings","277015":"Cloudy Stormsewn Shoes","277034":"Azure Stormsewn Vest","277035":"Azure Stormsewn Cuffs","277036":"Azure Stormsewn Handwraps","277037":"Azure Stormsewn Cord","277038":"Azure Stormsewn Leggings","277039":"Azure Stormsewn Shoes","277046":"Cloudy Stormsewn Cowl","277047":"Cloudy Stormsewn Epaulets","277054":"Azure Stormsewn Cowl","277055":"Azure Stormsewn Epaulets"}
GEAR = {int(k): v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools', 'gear_items.json'), encoding='utf-8')).items()}
ITEMS = [int(k) for k in NAMES]
RULESET, DEFAULT_HOUSE, API = 2, 114, 'https://eu.api.blizzard.com'
# General price alerts (and their history) cover what a herbalist and alchemist buys and sells; starred items always alert.
ALERT_IDS = {2447, 765, 2449, 785, 2450, 2452, 3820, 2453, 3355, 3369, 3356, 3357, 3818, 3821, 3358, 3819, 4625, 8831, 8836, 8838,
             8839, 8845, 8846, 13464, 13463, 13465, 13466, 13467, 13468, 249399, 249424, 249274, 248821, 248822, 248823, 8153,
             268415, 268416, 268417, 268418, 3371, 3372, 8925, 18256, 2678, 2692, 3713,
             247754, 247755, 5997, 2454, 3382, 2455, 2456, 2458, 2457, 4596, 2459, 3383, 3385, 247239, 3390, 6371, 6373, 3827, 3825,
             8951, 6052, 6149, 1251, 2581, 3530, 3531, 6450, 6451, 8544, 8545, 14529, 14530, 118, 858, 929, 1710}
# Sell speed compares two runs' snapshots taken 30 minutes to 3 hours apart (the page ignores longer samples).
PAIR_MINUTES = (30, 180)
# Gear: who can use what (Classic rules; mail and plate from level 40), and stat weights per playstyle.
ARMOR = {'Warrior': {1, 2, 3, 4, 6}, 'Paladin': {1, 2, 3, 4, 6, 7}, 'Hunter': {1, 2, 3}, 'Rogue': {1, 2}, 'Priest': {1},
         'Shaman': {1, 2, 3, 6, 9}, 'Mage': {1}, 'Warlock': {1}, 'Druid': {1, 2, 8}}
WEAPON = {'Warrior': {0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 13, 15, 16, 18}, 'Paladin': {0, 1, 4, 5, 6, 7, 8},
          'Hunter': {0, 1, 2, 3, 6, 7, 8, 10, 13, 15, 16, 18}, 'Rogue': {2, 3, 4, 7, 13, 15, 16, 18}, 'Priest': {4, 10, 15, 19},
          'Shaman': {0, 1, 4, 5, 10, 13, 15}, 'Mage': {7, 10, 15, 19}, 'Warlock': {7, 10, 15, 19}, 'Druid': {4, 5, 10, 13, 15}}
SCHOOLS = {'Shaman': ('SN', 'SF', 'SR'), 'Mage': ('SF', 'SR', 'SA'), 'Warlock': ('SS', 'SF'), 'Priest': ('SS', 'SH'),
           'Druid': ('SN', 'SA'), 'Paladin': ('SH',)}
WEIGHTS = {
    # What a point of each stat is worth, by level (values in between are worked out). Enhancement, Affliction and
    # Demonology were measured in WoWSims Forever at levels 11 to 60 on 23 Dec 2026, with level-appropriate gear and the
    # talents the page recommends; Restoration comes from Blizzard's spell numbers. The main stat is 1 (Strength, healing
    # or spell power). CR, HR and HA are per 1%. DPS is a weapon's damage a second, SPD a two-hander's seconds a swing,
    # WD a wand's damage a second. Stamina and armour have small hand-set values, because they don't add damage.
    'enh': {10: {'S': 1, 'A': .35, 'I': .3, 'P': .15, 'AP': .5, 'SP': .5, 'SN': .4, 'CR': 2.5, 'HR': 3, 'HA': 1.2, 'T': .35, 'ARM': .01, 'DPS': 5.5, 'SPD': 4},
            30: {'S': 1, 'A': .41, 'I': .74, 'P': .12, 'AP': .5, 'SP': .6, 'SN': .46, 'CR': 4.7, 'HR': 6.3, 'HA': 2.3, 'T': .3, 'ARM': .005, 'DPS': 5.8, 'SPD': 9.6},
            40: {'S': 1, 'A': .55, 'I': 1.1, 'P': .18, 'AP': .5, 'SP': .84, 'SN': .72, 'CR': 6.7, 'HR': 7.8, 'HA': 3.8, 'T': .3, 'ARM': .005, 'DPS': 6.1, 'SPD': 25},
            46: {'S': 1, 'A': .6, 'I': 1.12, 'P': .2, 'AP': .5, 'SP': .93, 'SN': .8, 'CR': 8.5, 'HR': 1.5, 'HA': 4.5, 'T': .3, 'ARM': .005, 'DPS': 6.5, 'SPD': 43},
            50: {'S': 1, 'A': .69, 'I': 1.11, 'P': .3, 'AP': .5, 'SP': .92, 'SN': .8, 'CR': 11.7, 'HR': 1.5, 'HA': 6.4, 'T': .3, 'ARM': .005, 'DPS': 6.8, 'SPD': 55},
            60: {'S': 1, 'A': .72, 'I': 1.2, 'P': .42, 'AP': .5, 'SP': .92, 'SN': .78, 'CR': 14.9, 'HR': 3, 'HA': 8.9, 'T': .3, 'ARM': .005, 'DPS': 6.6, 'SPD': 61}},
    'resto': {30: {'H': 1, 'SP': 1, 'I': .83, 'P': .63, 'CR': 2.5, 'MP': 1.7, 'T': .25, 'ARM': .003},
              40: {'H': 1, 'SP': 1, 'I': .85, 'P': .61, 'CR': 4, 'MP': 1.6, 'T': .25, 'ARM': .003},
              50: {'H': 1, 'SP': 1, 'I': 1.08, 'P': .7, 'CR': 6, 'MP': 1.9, 'T': .25, 'ARM': .003},
              60: {'H': 1, 'SP': 1, 'I': 1.34, 'P': .82, 'CR': 9, 'MP': 2.2, 'T': .25, 'ARM': .003}},
    'aff': {10: {'SP': 1, 'SS': .75, 'SF': .2, 'I': .3, 'T': .4, 'P': .15, 'CR': .9, 'HR': 1.2, 'HA': 1.1, 'ARM': .004, 'WD': 4.6},
            30: {'SP': 1, 'SS': .8, 'SF': .25, 'I': .3, 'T': .4, 'P': .15, 'CR': 2.6, 'HR': .5, 'HA': 2, 'ARM': .004, 'WD': 4.2},
            39: {'SP': 1, 'SS': .85, 'SF': .25, 'I': .3, 'T': .4, 'P': .15, 'CR': 2.6, 'HR': .5, 'HA': 1, 'ARM': .004, 'WD': 3},
            40: {'SP': 1, 'SS': 1, 'I': .25, 'T': .35, 'P': .1, 'CR': 2.1, 'HR': .3, 'ARM': .004, 'WD': .3},
            60: {'SP': 1, 'SS': 1, 'I': .25, 'T': .3, 'P': .08, 'CR': 5, 'HR': .4, 'ARM': .003, 'WD': .1}},
    'demo': {30: {'SP': 1, 'SS': .52, 'SF': .54, 'I': .3, 'T': .4, 'P': .12, 'CR': 1.9, 'HR': 2.4, 'HA': 2, 'ARM': .004, 'WD': 2},
             40: {'SP': 1, 'SS': .4, 'SF': .64, 'I': .25, 'T': .35, 'P': .1, 'CR': 1.9, 'HR': 2.5, 'HA': 1.3, 'ARM': .004, 'WD': .3},
             60: {'SP': 1, 'SS': .45, 'SF': .6, 'I': .25, 'T': .3, 'P': .08, 'CR': 3.7, 'HR': .9, 'HA': 2.5, 'ARM': .003, 'WD': .1}},
    # Plain weights for the other classes, and for a spec picked by its main stat
    'str': {'S': 1.0, 'A': 0.5, 'T': 0.35, 'I': 0.15, 'P': 0.1, 'AP': 0.45, 'SP': 0.15, 'CR': 12, 'HR': 10, 'ARM': 0.02, 'DPS': 5},
    'agi': {'A': 1.0, 'S': 0.5, 'T': 0.35, 'I': 0.05, 'P': 0.05, 'AP': 0.45, 'CR': 13, 'HR': 11, 'ARM': 0.02, 'DPS': 5},
    'int': {'I': 1.0, 'SP': 1.0, 'SCH': 0.7, 'T': 0.35, 'P': 0.3, 'S': 0.05, 'A': 0.05, 'CR': 4, 'HR': 4, 'MP': 0.8, 'ARM': 0.005, 'DPS': 0.5},
    'heal': {'I': 1.0, 'H': 0.8, 'SP': 0.8, 'P': 0.5, 'T': 0.35, 'MP': 1.8, 'CR': 3, 'ARM': 0.005},
}
# How much more damage (or healing) one point of the main stat gives, in percent, by level. From the same simulations.
PER_POINT = {'enh': {30: .20, 35: .155, 40: .121, 45: .102, 50: .087, 55: .08, 60: .064}, 'resto': {30: .222, 40: .134, 50: .092, 60: .062},
             'aff': {10: .62, 15: .61, 20: .39, 30: .28, 39: .27, 40: .44, 50: .29, 60: .19}, 'demo': {30: .33, 40: .31, 50: .21, 60: .15}}
SPEC_DEFAULT = {'Warrior': 'str', 'Paladin': 'str', 'Shaman': 'enh', 'Hunter': 'agi', 'Rogue': 'agi', 'Druid': 'agi',
                'Mage': 'int', 'Warlock': 'aff', 'Priest': 'int'}
SPEC_OLD = {('Shaman', 'str'): 'enh', ('Shaman', 'heal'): 'resto', ('Warlock', 'int'): 'aff'}  # what earlier settings called them

def weights(spec, lvl):
    """The weights for a spec at a level, worked out between the levels measured."""
    t = WEIGHTS[spec]
    if not all(isinstance(k, int) for k in t):
        return t
    ks = sorted(t)
    a, b = max([k for k in ks if k <= lvl] or ks[:1]), min([k for k in ks if k >= lvl] or ks[-1:])
    f = (lvl - a) / (b - a) if b > a else 0
    return {k: t[a].get(k, 0) * (1 - f) + t[b].get(k, 0) * f for k in {**t[a], **t[b]}}
SLOTS = [('HEAD', ('HEAD',)), ('NECK', ('NECK',)), ('SHOULDER', ('SHOULDER',)), ('BACK', ('CLOAK',)), ('CHEST', ('CHEST', 'ROBE')),
         ('WRIST', ('WRIST',)), ('HANDS', ('HAND',)), ('WAIST', ('WAIST',)), ('LEGS', ('LEGS',)), ('FEET', ('FEET',)),
         ('FINGER', ('FINGER',)), ('TRINKET', ('TRINKET',)), ('MAIN_HAND', ('WEAPON', 'WEAPONMAINHAND', 'TWOHWEAPON')),
         ('OFF_HAND', ('SHIELD', 'HOLDABLE', 'WEAPONOFFHAND')), ('RANGED', ('RELIC', 'RANGED', 'RANGEDRIGHT', 'THROWN'))]
STAT_CODE = {'STRENGTH': 'S', 'AGILITY': 'A', 'STAMINA': 'T', 'INTELLECT': 'I', 'SPIRIT': 'P', 'ATTACK_POWER': 'AP',
             'SPELL_POWER': 'SP', 'SPELL_DAMAGE_DONE': 'SP', 'SPELL_HEALING_DONE': 'H', 'CRIT_RATING': 'CR', 'HIT_RATING': 'HR',
             'HASTE_RATING': 'HA', 'MANA_REGENERATION': 'MP', 'EXTRA_ARMOR': 'ARM', 'BONUS_STAT_FROST_DAMAGE_DONE': 'SR', 'BONUS_STAT_FIRE_DAMAGE_DONE': 'SF',
             'BONUS_STAT_NATURE_DAMAGE_DONE': 'SN', 'BONUS_STAT_SHADOW_DAMAGE_DONE': 'SS', 'BONUS_STAT_ARCANE_DAMAGE_DONE': 'SA',
             'BONUS_STAT_HOLY_DAMAGE_DONE': 'SH'}
# Rating points to 1%, at every level, from Blizzard's own rating table (Fletcher's Gloves' 14 crit rating is 1%).
RATING = {'CR': 14, 'HR': 10, 'HA': 10}
STAT_LABEL = {'S': 'Str', 'A': 'Agi', 'T': 'Sta', 'I': 'Int', 'P': 'Spi', 'AP': 'attack power', 'SP': 'spell power', 'H': 'healing',
              'CR': '% crit', 'HR': '% hit', 'HA': '% haste', 'MP': 'mana per 5s', 'SR': 'frost damage', 'SF': 'fire damage', 'SN': 'nature damage',
              'SS': 'shadow damage', 'SA': 'arcane damage', 'SH': 'holy damage'}

def curl(args, timeout=150):
    r = subprocess.run(['curl', '-sS', '--compressed', '-m', str(timeout)] + args, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return r.stdout

def token():
    args = ['-d', 'grant_type=client_credentials', 'https://oauth.battle.net/token']
    if os.environ.get('BNET_ID') and os.environ.get('BNET_SECRET'):
        args = ['-u', os.environ['BNET_ID'] + ':' + os.environ['BNET_SECRET']] + args
    d = {}
    for i in range(3):
        try:
            d = json.loads(curl(args, 30))
            break
        except (ValueError, RuntimeError) as e:
            d = {'error': str(e)}
            time.sleep(5 * (i + 1))
    if not d.get('access_token'):
        raise SystemExit('Blizzard login failed: ' + str(d.get('error_description') or d.get('error') or 'no token')[:120])
    return d['access_token']

def last_modified(hf):
    lm = None
    try:
        for ln in open(hf, encoding='latin-1'):
            if ln.lower().startswith('last-modified:'):
                lm = ln.split(':', 1)[1].strip()
    except OSError:
        pass
    return lm

def get(tok, path, ns, tries=3, timeout=150, hdr=None):
    """GET with retries. With hdr (a dict), also notes the reply's Last-Modified there: when Blizzard took the snapshot."""
    sep = '&' if '?' in path else '?'
    hf = '/tmp/wowf_hdr_%d.txt' % os.getpid()
    for i in range(tries):
        try:
            args = ['-H', 'Authorization: Bearer ' + tok, '-w', '\n%{http_code}'] + (['-D', hf] if hdr is not None else [])
            out = curl(args + [API + path + sep + 'namespace=' + ns + '&locale=en_GB'], timeout)
            body, code = out.rsplit('\n', 1)
            if code == '200':
                if hdr is not None:
                    hdr['last-modified'] = last_modified(hf)
                return json.loads(body)
            if code == '404':
                return None
            err = 'HTTP ' + code
        except Exception as e:
            err = str(e)
        time.sleep(3 * (i + 1))
    raise RuntimeError(path + ': ' + err)

def getc(tok, path, ns, since=None, timeout=150):
    """GET returning (status, body, last_modified); with since, Blizzard answers 304 until its next snapshot."""
    sep = '&' if '?' in path else '?'
    hf = '/tmp/wowf_hdr_%d.txt' % os.getpid()
    args = ['-H', 'Authorization: Bearer ' + tok, '-D', hf, '-w', '\n%{http_code}']
    if since:
        args += ['-H', 'If-Modified-Since: ' + since]
    out = curl(args + [API + path + sep + 'namespace=' + ns + '&locale=en_GB'], timeout)
    body, code = out.rsplit('\n', 1)
    return code, body, last_modified(hf)

def utcnow():
    t = os.environ.get('WOWF_NOW')  # tests only: pretend it's this UTC time
    return datetime.datetime.fromisoformat(t.replace('Z', '+00:00')) if t else datetime.datetime.now(datetime.timezone.utc)

def money(c):
    c = int(c + 0.5); g, s, cp = c // 10000, (c % 10000) // 100, c % 100
    parts = ([('{:,}'.format(g) + 'g')] if g else []) + ([str(s) + 's'] if s else []) + ([str(cp) + 'c'] if cp or not (g or s) else [])
    return ' '.join(parts[:2])

def wmedian(rows):
    tot = sum(q for u, q in rows); acc = 0
    for u, q in rows:
        acc += q
        if acc * 2 >= tot:
            return u
    return rows[-1][0]

def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    load = lambda i: json.load(open(sys.argv[i])) if len(sys.argv) > i and sys.argv[i] and os.path.exists(sys.argv[i]) else None
    recent, watch, char, gearcfg = load(2) or {}, load(3) or {}, load(4) or {}, load(5) or {}
    tz = ZoneInfo('Europe/London')
    D = utcnow().astimezone(tz).strftime('%Y-%m-%d')
    tok = token()
    house = DEFAULT_HOUSE
    rows, com, gearp, hdr, dump, track = {}, set(), {}, {}, [], set(ITEMS)
    for kind in ('/commodities', ''):
        try:
            d = get(tok, '/data/wow/ruleset/%d/auctions/%d%s' % (RULESET, house, kind), 'dynamic-forever-eu', hdr=hdr if kind else None) or {}
        except RuntimeError as e:
            if kind:
                raise
            print('Non-commodity auctions skipped: ' + str(e)[:120], file=sys.stderr); d = {}
        if kind:
            com = {a['item']['id'] for a in d.get('auctions', [])} & track
            # the tracked listings, so the next hourly run can count what sold in between (see pair)
            dump = [[a['id'], a['item']['id'], a.get('unit_price') or 0, a.get('quantity') or 1, a.get('time_left')]
                    for a in d.get('auctions', []) if a['item']['id'] in track]
        for a in d.get('auctions', []):
            q = a.get('quantity') or 1
            u = a.get('unit_price') or (a['buyout'] // q if a.get('buyout') else None)
            if u:
                iid = a['item']['id']
                rows.setdefault(iid, []).append((u, q))
                if not kind and iid in GEAR and not a['item'].get('bonus_lists') and (iid not in gearp or u < gearp[iid]):
                    gearp[iid] = u  # gear with fixed stats only: random 'of the Bear' bonuses aren't in Blizzard's item data
    m, book = {}, {}
    for i in ITEMS:
        r = sorted(rows.get(i, []))
        if not r:
            continue
        med, need, cost, got = wmedian(r), 20, 0, 0
        for u, q in r:
            if u > med * 3:
                break  # a few far-off listings shouldn't set the price of a thin market
            take = min(q, need - got); cost += u * take; got += take
            if got >= need:
                break
        m[str(i)] = [r[0][0], med, sum(q for u, q in r), round(cost / got), sum(q for u, q in r if u == r[0][0])]
        # what the cheapest 100 and 500 would cost each, for the Trader tab: null when fewer are listed
        deep = []
        for need in (100, 500):
            cost = got = 0
            for u, q in r:
                take = min(q, need - got); cost += u * take; got += take
                if got >= need:
                    break
            deep.append(round(cost / got) if got >= need else None)
        if deep[0] is not None:
            book[str(i)] = deep
    if len(m) < 40 or len(com) < 100:
        raise SystemExit('Too few items priced (%d, %d commodities); the auction house data looks wrong.' % (len(m), len(com)))
    at = utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    lm, snap = hdr.get('last-modified'), None
    try:
        snap = parsedate_to_datetime(lm).astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if lm else None
    except (TypeError, ValueError):
        lm = None
    doc = {'d': D, 'at': at, 'src': 'blizzard', 'house': house, 'm': m}
    if snap:
        doc = {'d': D, 'at': at, 'snap': snap, 'src': 'blizzard', 'house': house, 'm': m}  # snap: when Blizzard took it
        json.dump({'lm': lm, 'snap': snap, 'a': dump}, open(out + '/auctions.json', 'w'), separators=(',', ':'))
    json.dump(doc, open(out + '/prices.json', 'w'), separators=(',', ':'))
    if recent.get('k') != 'buy':
        recent = {}  # older history held the median of everything listed, which isn't comparable
    days = [x for x in (recent.get('days') or []) if isinstance(x, str)]
    h = recent.get('h') if isinstance(recent.get('h'), dict) else {}
    keep = [i for i, x in enumerate(days) if x < D][-7:]
    days = [days[i] for i in keep]
    h = {k: [(v[i] if i < len(v) else None) for i in keep] for k, v in h.items() if isinstance(v, list)}
    alerts = []
    wl = watch.get('items', {}) if isinstance(watch.get('items'), dict) else {}
    scope = {str(i) for i in ALERT_IDS} | set(wl)
    for k, v in m.items():
        if k not in scope:
            continue
        prev = [x for x in h.get(k, []) if isinstance(x, (int, float))]
        usual = statistics.median(prev) if len(prev) >= 3 else None
        price, mn, qty = v[3], v[0], v[2]  # price: what the cheapest 20 cost each
        w = wl.get(k)
        why, thr = None, False
        if usual:
            ch = (price - usual) / usual
            big = abs(ch) >= (0.2 if w is not None else 0.4) and abs(price - usual) >= (10 if w is not None else 25) and qty >= (5 if w is not None else 10)
            if big:
                why = '%s %s, %s %d%% on its usual %s' % (NAMES.get(k, k), money(price), 'up' if ch > 0 else 'down', round(abs(ch) * 100), money(usual))
        if isinstance(w, dict):
            lo, hi = w.get('lo'), w.get('hi')
            if isinstance(lo, (int, float)) and lo > 0 and mn <= lo:
                why, thr = '%s cheapest listing %s, at or below your %s' % (NAMES.get(k, k), money(mn), money(lo)), True
            elif isinstance(hi, (int, float)) and hi > 0 and mn >= hi:
                why, thr = '%s cheapest listing %s, at or above your %s' % (NAMES.get(k, k), money(mn), money(hi)), True
        if why:
            alerts.append({'id': int(k), 'watch': w is not None, 'size': 9 if thr else abs((price - usual) / usual), 'why': why})
    days.append(D)
    nh = {}
    for k in sorted(scope, key=lambda x: int(x) if x.isdigit() else 0):
        if k not in m and k not in h:
            continue
        col = (h.get(k) or [None] * (len(days) - 1))[-(len(days) - 1):] if len(days) > 1 else []
        col = [None] * (len(days) - 1 - len(col)) + col
        col.append(m[k][3] if k in m else None)
        col = col[-7:]
        if any(x is not None for x in col):
            nh[k] = col
    days = days[-7:]
    alerts.sort(key=lambda a: (not a['watch'], -a['size']))
    json.dump({'d': D, 'k': 'buy', 'days': days, 'h': nh}, open(out + '/recent.json', 'w'), separators=(',', ':'))
    json.dump(alerts, open(out + '/alerts.json', 'w'), separators=(',', ':'))
    nm, sn = (char.get('name') or '').strip(), (char.get('surname') or '').strip()
    json.dump({'d': D, 'at': at, 'b': book}, open(out + '/book.json', 'w'), separators=(',', ':'))
    # today's cheapest price for wearable items, for the Build tab's gear list
    json.dump({'d': D, 'at': at, 'p': {str(k): v for k, v in sorted(gearp.items())}}, open(out + '/gear.json', 'w'), separators=(',', ':'))
    print(json.dumps({'date': D, 'house': house, 'items': len(m), 'of': len(ITEMS), 'alerts': len(alerts)}), flush=True)
    try:
        sync_char(tok, nm, sn, at, out, gearp, gearcfg)
    except Exception as e:
        print('Character sync failed: ' + str(e)[:200])
    # Alts (config/char.json "alts"): each to alts/<slug>.json, with the gear check scored for its own class.
    for alt in char.get('alts') or []:
        an, asn, slug = (alt.get('name') or '').strip(), (alt.get('surname') or '').strip(), alt_slug(alt)
        if not slug:
            continue
        os.makedirs(out + '/alts', exist_ok=True)
        try:
            sync_char(tok, an, asn, at, out, gearp, {'spec': alt.get('spec')}, out + '/alts/' + slug + '.json')
        except Exception as e:
            print('Character sync failed for %s: %s' % (an, str(e)[:200]))

def alt_slug(alt):
    """The alt's short name for file names and the page: its first name in lower case, letters and digits only."""
    return ''.join(ch for ch in (alt.get('name') or '').lower() if ch.isalnum())[:30]

def sync_char(tok, nm, sn, at, out, gearp=None, gearcfg=None, dest=None):
    dest = dest or out + '/char.json'
    if nm and sn:
        slug = ('/profile/wow/character/%s-%s' % (nm, sn)).lower()
        p = get(tok, slug, 'profile-forever-eu', 2, 30)
        if p:
            nmof = lambda o: (o or {}).get('name') if isinstance(o, dict) else o
            c = {'name': p.get('name'), 'surname': p.get('surname'), 'level': p.get('level'), 'race': nmof(p.get('race')),
                 'cls': nmof(p.get('character_class')), 'faction': nmof(p.get('faction')), 'ruleset': nmof(p.get('ruleset')),
                 'guild': nmof(p.get('guild')), 'xp': p.get('experience'), 'ilvl': p.get('equipped_item_level'),
                 'login': p.get('last_login_timestamp'), 'at': at}
            def part(path):  # one failed call shouldn't lose the rest
                try:
                    return get(tok, slug + path, 'profile-forever-eu', 2, 30) or {}
                except Exception as e:
                    print('Character %s failed: %s' % (path, str(e)[:100]), file=sys.stderr)
                    return {}
            pr = part('/professions')
            profs = []
            for grp in ('primaries', 'secondaries'):
                for x in pr.get(grp, []) or []:
                    for t in x.get('tiers', []) or [x]:
                        sp, mx = t.get('skill_points'), t.get('max_skill_points')
                        if sp is not None:
                            rec = [r.get('id') for r in (t.get('known_recipes') or [])]
                            profs.append([nmof(x.get('profession')), sp, mx, rec])
            c['profs'] = profs
            rp = part('/reputations')
            c['reps'] = [[nmof(r.get('faction')), nmof(r.get('standing')), (r.get('standing') or {}).get('value'), (r.get('standing') or {}).get('max')]
                         for r in rp.get('reputations', []) or []]
            sp = part('/specializations')
            tal = []
            for g in sp.get('specialization_groups', []) or []:
                if g.get('is_active'):
                    for s in g.get('specializations', []) or []:
                        tal.append([s.get('specialization_name'), s.get('spent_points'),
                                    [[(t.get('talent') or {}).get('name'), t.get('talent_rank')] for t in s.get('talents', []) or []]])
            c['talents'] = tal
            try:  # the quest log, so the page can tick class quests you've finished
                qc = get(tok, slug + '/quests/completed', 'profile-forever-eu', 2, 30) or {}
                qp = get(tok, slug + '/quests', 'profile-forever-eu', 2, 30) or {}
                c['qdone'] = sorted({q.get('name') for q in qc.get('quests', []) or [] if q.get('name')})
                c['qnow'] = sorted({q.get('name') for q in qp.get('in_progress', []) or [] if q.get('name')})
            except Exception as e:
                print('Quest log sync failed: ' + str(e)[:120])
            eq = part('/equipment')
            if eq:
                try:
                    c['gear'] = gear_check(eq, c, gearp or {}, (gearcfg or {}).get('spec'))
                except Exception as e:
                    print('Gear check failed: ' + str(e)[:120], file=sys.stderr)
            for key, got in (('profs', pr), ('reps', rp), ('talents', sp)):
                if not got:
                    c.pop(key)  # keeps yesterday's value under a merge write
            json.dump(c, open(dest, 'w'), separators=(',', ':'))
        else:
            json.dump({'missing': True, 'name': nm, 'surname': sn, 'at': at}, open(dest, 'w'))

def item_stats(stats, armor=0, dps=0):
    """Blizzard stat list -> {code: value}."""
    out = {}
    for x in stats or []:
        code = STAT_CODE.get(((x.get('type') or {}).get('type') or '').rstrip(','))
        if code:
            out[code] = out.get(code, 0) + (x.get('value') or 0)
    for k, per in RATING.items():
        if k in out:
            out[k] = round(out[k] / per, 2)
    if (out.get('H') or 0) and (out.get('SP') or 0):
        out['H'] = max(0, out['H'] - out['SP'])  # "9 healing, 3 damage" is 3 spell power and 6 more healing
    if armor:
        out['ARM'] = out.get('ARM', 0) + armor
    if dps:
        out['DPS'] = round(dps, 1)
    return out

def score(st, w, cls):
    sch = SCHOOLS.get(cls, ()) if 'SCH' in w else ()
    return sum(v * (w['SCH'] if k in sch else w.get(k, 0)) for k, v in st.items())

def stat_text(st):
    bits = ['%s DPS' % st['DPS']] if st.get('DPS') else []
    for k in ('S', 'A', 'T', 'I', 'P', 'AP', 'SP', 'H', 'SN', 'SF', 'SR', 'SS', 'SA', 'SH', 'CR', 'HR', 'HA', 'MP'):
        if st.get(k):
            bits.append(('%g%s' if k in RATING else '+%d %s') % (st[k], STAT_LABEL[k]))
    if st.get('ARM'):
        bits.append('%d armor' % st['ARM'])
    return ', '.join(bits)

def gear_check(eq, c, gearp, spec):
    """Best-value Auction House upgrades per slot for the synced character."""
    cls, lvl = c.get('cls') or '', c.get('level') or 1
    spec = SPEC_OLD.get((cls, spec), spec)
    spec = spec if spec in WEIGHTS else SPEC_DEFAULT.get(cls, 'str')
    w = weights(spec, lvl)
    wand = dict(w, DPS=w['WD']) if 'WD' in w else w  # a wand's damage counts for a caster; a staff's doesn't
    cur = {}
    for e in eq.get('equipped_items', []) or []:
        wp, where = e.get('weapon') or {}, (e.get('slot') or {}).get('type')
        st = item_stats(e.get('stats'), (e.get('armor') or {}).get('value') or 0, (wp.get('dps') or {}).get('value') or 0)
        spd = (wp.get('attack_speed') or {}).get('value')
        if spd and (e.get('inventory_type') or {}).get('type') == 'TWOHWEAPON':
            st['SPD'] = round(spd / 1000 if spd > 100 else spd, 1)
        cur[where] = [(e.get('item') or {}).get('id'), e.get('name'), ((e.get('quality') or {}).get('type') or '')[:1],
                      (e.get('level') or {}).get('value'), round(score(st, wand if where == 'RANGED' else w, cls), 1),
                      (e.get('inventory_type') or {}).get('type'), st]
    two_hand = (cur.get('MAIN_HAND') or [None] * 6)[5] == 'TWOHWEAPON'
    slots = {}
    for slot, invs in SLOTS:
        if slot == 'OFF_HAND' and two_hand:
            continue
        have = [cur[s] for s in ((slot + '_1', slot + '_2') if slot in ('FINGER', 'TRINKET') else (slot,)) if s in cur]
        base = min([h[4] for h in have]) if have and len(have) == (2 if slot in ('FINGER', 'TRINKET') else 1) else 0
        cands = []
        for iid, price in gearp.items():
            g = GEAR.get(iid)
            if not g or g[0] not in invs or g[3] > lvl + 2:
                continue
            inv, icls, sub, req, q, ilvl, st, name, classes, skill = g
            if classes and cls not in classes:
                continue
            if skill and not any(pr[0] == skill[0] and (pr[1] or 0) >= (skill[1] or 0) for pr in c.get('profs') or []):
                continue  # needs a profession you don't have, such as Engineering for goggles
            if icls == 4 and sub not in (0,) and sub not in ARMOR.get(cls, set()):
                continue
            if icls == 4 and sub in (3, 4) and lvl < 40:
                continue  # mail and plate come at 40
            if icls == 2 and sub not in WEAPON.get(cls, set()):
                continue
            if slot == 'MAIN_HAND' and (inv == 'TWOHWEAPON') != two_hand and 'MAIN_HAND' in cur:
                continue  # compare two-handers with two-handers, one-handers with one-handers
            gain = score(st, wand if slot == 'RANGED' else w, cls) - base
            if gain > 0.5:
                cands.append((price, -gain, iid, req))
        cands.sort()
        front, best = [], 0
        for price, ng, iid, req in cands:  # cheapest first; keep each item that beats everything cheaper
            if -ng > best + 0.5:
                front.append((price, -ng, iid, req)); best = -ng
        pick = []
        if front:
            pick = [front[-1]] + ([front[len(front) // 2]] if len(front) > 2 else []) + ([front[0]] if len(front) > 1 else [])
        ups, seen = [], set()
        for price, gain, iid, req in pick:
            if iid in seen:
                continue
            seen.add(iid)
            g = GEAR[iid]
            ups.append([iid, g[7], g[4], g[3], price, round(gain, 1), stat_text(g[6])])
        ups.sort(key=lambda x: x[4])
        if have or ups:
            slots[slot] = {'cur': [h[:5] + [h[6]] for h in have], 'up': ups[:3]}
    return {'spec': spec, 'lvl': lvl, 'slots': slots}

def compare(A, B, ta, tb):
    """Units sold between two of Blizzard's hourly commodity snapshots: A at time ta ({auction id: (item, unit price,
    quantity, time left)}) and B at tb ({auction id: quantity}). Buyers always take the cheapest listings first, so a
    listing that vanished while a cheaper one stayed untouched was cancelled, not bought, and doesn't count.
    Returns the sell-speed document and a one-line summary."""
    stock = {}
    for i, p, q, tl in A.values():
        stock[i] = stock.get(i, 0) + q
    mins = max(1, round((tb - ta).total_seconds() / 60))
    # How far up each item's price ladder buyers reached: the dearest listing they bought part of, or else
    # (when nothing was part-bought) the cheapest listing nobody touched.
    part, kept = {}, {}
    for aid, (i, p, qa, tl) in A.items():
        qb = B.get(aid)
        if qb is not None and qb < qa:
            part[i] = max(part.get(i, 0), p)
        elif qb is not None:
            kept[i] = min(kept.get(i, float('inf')), p)
    sold = {i: 0 for i in stock}
    for aid, (i, p, qa, tl) in A.items():
        if tl not in ('LONG', 'VERY_LONG') or (mins > 115 and tl != 'VERY_LONG'):
            continue  # it could have expired in between (2 to 12 hours left over a gap of two hours or more)
        qb = B.get(aid, 0)
        if qb < qa and p <= part.get(i, kept.get(i, float('inf'))):
            sold[i] += qa - qb
    sid = tb.strftime('%Y-%m-%dT%H')
    # only items that sold: an item with listings and no entry sold nothing, which keeps the document small enough to save by hand
    doc = {'at': tb.strftime('%Y-%m-%dT%H:%M:%SZ'), 'from': ta.strftime('%Y-%m-%dT%H:%M:%SZ'), 'w': mins, 'n': len(stock),
           'u': {str(k): v for k, v in sorted(sold.items()) if v > 0}}
    return doc, {'speed': sid, 'items': len(stock), 'sold': len(doc['u']), 'minutes': mins, 'units': sum(sold.values())}

def speed(out):
    """Sell speed from one run: reads the current snapshot, then waits up to 78 minutes for Blizzard's next one."""
    os.makedirs(out, exist_ok=True)
    tok = token()
    path, ns = '/data/wow/ruleset/%d/auctions/%d/commodities' % (RULESET, DEFAULT_HOUSE), 'dynamic-forever-eu'
    code, body, la = getc(tok, path, ns)
    if code != '200' or not la:
        raise SystemExit('Speed sample skipped: no snapshot (HTTP %s)' % code)
    track, A = set(ITEMS), {}
    for a in json.loads(body).get('auctions', []):
        i = a['item']['id']
        if i in track:
            A[a['id']] = (i, a.get('unit_price') or 0, a.get('quantity') or 1, a.get('time_left'))
    if os.environ.get('WOWF_KEEP_RAW'):
        open(out + '/A.json', 'w').write(body)
    body = None
    deadline, lb = time.time() + 78 * 60, None
    while time.time() < deadline:
        time.sleep(60)
        try:
            code, body, lb = getc(tok, path, ns, since=la)
        except RuntimeError:
            continue
        if code == '200' and lb and lb != la:
            break
        body = None
    if not body:
        raise SystemExit('Speed sample skipped: Blizzard published no new snapshot within 78 minutes')
    if os.environ.get('WOWF_KEEP_RAW'):
        open(out + '/B.json', 'w').write(body)
    B = {a['id']: a.get('quantity') or 1 for a in json.loads(body).get('auctions', []) if a['item']['id'] in track}
    doc, info = compare(A, B, parsedate_to_datetime(la), parsedate_to_datetime(lb))
    json.dump(doc, open(out + '/speed.json', 'w'), separators=(',', ':'))
    print(json.dumps(info), flush=True)

def pair(prev, cur):
    """Sell speed from two runs' auctions.json (see main). Returns (document, summary), or (None, why not)."""
    try:
        ta, tb = parsedate_to_datetime(prev['lm']), parsedate_to_datetime(cur['lm'])
        A = {x[0]: (x[1], x[2], x[3], x[4]) for x in prev['a']}
        B = {x[0]: x[3] for x in cur['a']}
    except (KeyError, TypeError, ValueError, IndexError):
        return None, 'a saved snapshot is unreadable'
    mins = (tb - ta).total_seconds() / 60
    if mins <= 0:
        return None, 'no new snapshot since the last run'
    if not PAIR_MINUTES[0] <= mins <= PAIR_MINUTES[1]:
        return None, 'the last run was %d minutes earlier; sell speed needs runs %d minutes to %d hours apart' % (
            round(mins), PAIR_MINUTES[0], PAIR_MINUTES[1] // 60)
    return compare(A, B, ta, tb)

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'speed':
        speed(sys.argv[2])
    elif len(sys.argv) > 4 and sys.argv[1] == 'pair':
        doc, info = pair(json.load(open(sys.argv[2])), json.load(open(sys.argv[3])))
        if not doc:
            raise SystemExit('Speed sample skipped: ' + info)
        os.makedirs(sys.argv[4], exist_ok=True)
        json.dump(doc, open(sys.argv[4] + '/speed.json', 'w'), separators=(',', ':'))
        print(json.dumps(info), flush=True)
    else:
        main()
