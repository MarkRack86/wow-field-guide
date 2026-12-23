/* WoW Forever Field Guide: data-driven tabs. The Gold tab's prices, your synced character on the Class guide,
   the Skill-up and Herb zones tabs, all fed by data/latest.json (hourly Auction House prices and your character). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plural(n, one, many) { return n.toLocaleString('en-GB') + ' ' + (n === 1 ? one : (many || one + 's')); }
  /* Each character keeps its own settings: index.html's WOWF_KEY adds "@<alt>" to the keys that belong to one character. */
  var KEY = window.WOWF_KEY || function (k) { return k; }, WHO = window.WOWF_WHO || '';
  var store = {
    get: function (k, d) { try { var v = window.localStorage.getItem(KEY(k)); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { window.localStorage.setItem(KEY(k), JSON.stringify(v)); } catch (e) {} }
  };
  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var mPanel = $('#panel-market'), sPanel = $('#panel-skillup'), hPanel = $('#panel-herbs'), charBox = $('#bd-char');
  if (!mPanel) return;

    /* Generated from Blizzard's Forever game data (static-1.60.1 build), Questie's Forever object data and the guides credited on the page. */
    var NAMES = {"2447":"Peacebloom","765":"Silverleaf","2449":"Earthroot","785":"Mageroyal","2450":"Briarthorn","2452":"Swiftthistle","3820":"Stranglekelp","2453":"Bruiseweed","3355":"Wild Steelbloom","3369":"Grave Moss","3356":"Kingsblood","3357":"Liferoot","3818":"Fadeleaf","3821":"Goldthorn","3358":"Khadgar's Whisker","3819":"Wintersbite","4625":"Firebloom","8831":"Purple Lotus","8836":"Arthas' Tears","8838":"Sungrass","8839":"Blindweed","8845":"Ghost Mushroom","8846":"Gromsblood","13464":"Golden Sansam","13463":"Dreamfoil","13465":"Mountain Silversage","13466":"Plaguebloom","13467":"Icecap","13468":"Black Lotus","8153":"Wildvine","3371":"Empty Vial","3372":"Leaded Vial","8925":"Crystal Vial","18256":"Imbued Vial","2678":"Mild Spices","2692":"Hot Spices","3713":"Soothing Spices","2320":"Coarse Thread","2321":"Fine Thread","4291":"Silken Thread","4289":"Salt","2880":"Weak Flux","3466":"Strong Flux","730":"Murloc Eye","6359":"Firefin Snapper","6358":"Oily Blackmouth","6370":"Blackmouth Oil","6371":"Fire Oil","13422":"Stonescale Eel","13423":"Stonescale Oil","6522":"Deviate Fish","247754":"Minor Arcane Elixir","247755":"Elixir of Minor Force","5997":"Elixir of Minor Defense","2455":"Minor Mana Potion","2458":"Elixir of Minor Fortitude","3383":"Elixir of Wisdom","3385":"Lesser Mana Potion","6373":"Elixir of Fire Power","3827":"Mana Potion","3825":"Elixir of Lesser Fortitude","8951":"Elixir of Defense","6052":"Nature Protection Potion","6149":"Greater Mana Potion","9154":"Draught of Detect Undead","13443":"Superior Mana Potion","13445":"Elixir of Greater Defense","9264":"Elixir of Shadow Power","250943":"Major Frenzy Potion","2457":"Elixir of Minor Agility","2459":"Swiftness Potion","3390":"Elixir of Lesser Agility","13444":"Major Mana Potion","2454":"Elixir of Minor Strength","3382":"Minor Troll's Blood Elixir","4596":"Minor Discolored Healing Potion","247239":"Lesser Discolored Healing Potion","2456":"Minor Rejuvenation Potion","1251":"Linen Bandage","2581":"Heavy Linen Bandage","3530":"Wool Bandage","3531":"Heavy Wool Bandage","6450":"Silk Bandage","6451":"Heavy Silk Bandage","8544":"Mageweave Bandage","8545":"Heavy Mageweave Bandage","14529":"Runecloth Bandage","14530":"Heavy Runecloth Bandage","118":"Minor Healing Potion","858":"Lesser Healing Potion","929":"Healing Potion","1710":"Greater Healing Potion","3928":"Superior Healing Potion","13446":"Major Healing Potion","2589":"Linen Cloth","2592":"Wool Cloth","4306":"Silk Cloth","4338":"Mageweave Cloth","14047":"Runecloth","2934":"Ruined Leather Scraps","2318":"Light Leather","783":"Light Hide","2319":"Medium Leather","4232":"Medium Hide","4234":"Heavy Leather","4231":"Cured Light Hide","4233":"Cured Medium Hide","4236":"Cured Heavy Hide","2304":"Light Armor Kit","2313":"Medium Armor Kit","2996":"Bolt of Linen Cloth","2997":"Bolt of Woolen Cloth","4305":"Bolt of Silk Cloth","4339":"Bolt of Mageweave","4238":"Linen Bag","2770":"Copper Ore","2771":"Tin Ore","2775":"Silver Ore","2772":"Iron Ore","2776":"Gold Ore","3858":"Mithril Ore","2835":"Rough Stone","2836":"Coarse Stone","2840":"Copper Bar","3576":"Tin Bar","2841":"Bronze Bar","2842":"Silver Bar","3575":"Iron Bar","3577":"Gold Bar","3859":"Steel Bar","3860":"Mithril Bar","2862":"Rough Sharpening Stone","4357":"Rough Blasting Powder","4359":"Handful of Copper Bolts","4361":"Copper Tube","4363":"Copper Modulator","4364":"Coarse Blasting Powder","4371":"Bronze Tube","4375":"Whirring Bronze Gizmo","4382":"Bronze Framework","10558":"Gold Power Core","4387":"Iron Strut","10559":"Mithril Tube","10560":"Unstable Trigger","10561":"Mithril Casing","10940":"Strange Dust","11083":"Soul Dust","11137":"Vision Dust","10938":"Lesser Magic Essence","10939":"Greater Magic Essence","10998":"Lesser Astral Essence","11082":"Greater Astral Essence","11135":"Greater Mystic Essence","10978":"Small Glimmering Shard","11084":"Large Glimmering Shard","11138":"Small Glowing Shard","11139":"Large Glowing Shard","11177":"Small Radiant Shard","11178":"Large Radiant Shard","248682":"Waylaid Crate: Apprentice Herbs","248683":"Waylaid Crate: Apprentice Ore","248684":"Waylaid Crate: Apprentice Textiles","248685":"Waylaid Crate: Apprentice Curiosities","248702":"Waylaid Crate: Apprentice Fabrics","248703":"Waylaid Crate: Apprentice Ingots","248704":"Waylaid Crate: Apprentice Parts","248686":"Waylaid Crate: Journeyman Herbs","248687":"Waylaid Crate: Journeyman Ore","248688":"Waylaid Crate: Journeyman Textiles","248689":"Waylaid Crate: Journeyman Curiosities","248705":"Waylaid Crate: Journeyman Fabrics","248706":"Waylaid Crate: Journeyman Ingots","248707":"Waylaid Crate: Journeyman Parts","248690":"Waylaid Crate: Earthly Expert Herbs","248691":"Waylaid Crate: Flowering Expert Herbs","248692":"Waylaid Crate: Expert Ore","248693":"Waylaid Crate: Expert Textiles","248694":"Waylaid Crate: Expert Curiosities","248708":"Waylaid Crate: Expert Fabrics","248709":"Waylaid Crate: Expert Ingots","248710":"Waylaid Crate: Expert Parts","769":"Chunk of Boar Meat","818":"Tigerseye","1206":"Moss Agate","1210":"Shadowgem","2325":"Black Dye","2604":"Red Dye","2605":"Green Dye","2673":"Coyote Meat","2838":"Heavy Stone","3470":"Rough Grinding Stone","3478":"Coarse Grinding Stone","3486":"Heavy Grinding Stone","4246":"Fine Leather Belt","4304":"Thick Leather","4340":"Gray Dye","4377":"Heavy Blasting Powder","4470":"Simple Wood","4603":"Raw Spotted Yellowtail","5051":"Dig Rat","5500":"Iridescent Pearl","5504":"Tangy Clam Meat","6037":"Truesilver Bar","6217":"Copper Rod","6261":"Orange Dye","6338":"Silver Rod","6362":"Raw Rockscale Cod","7067":"Elemental Earth","7071":"Iron Buckle","7075":"Core of Earth","7076":"Essence of Earth","7910":"Star Ruby","7912":"Solid Stone","7966":"Solid Grinding Stone","7971":"Black Pearl","7972":"Ichor of Undeath","8170":"Rugged Leather","8343":"Heavy Silken Thread","8365":"Raw Mithril Head Trout","10505":"Solid Blasting Powder","11128":"Golden Rod","11144":"Truesilver Rod","11176":"Dream Dust","12359":"Thorium Bar","12365":"Dense Stone","12644":"Dense Grinding Stone","13760":"Raw Sunscale Salmon","13926":"Golden Pearl","14048":"Bolt of Runecloth","14256":"Felcloth","14341":"Rune Thread","14342":"Mooncloth","14343":"Small Brilliant Shard","14344":"Large Brilliant Shard","16203":"Greater Eternal Essence","16204":"Illusion Dust","16206":"Arcanite Rod","18240":"Ogre Tannin","18255":"Runn Tum Tuber","247786":"Mote of Magic","249726":"Azerothium Bar","251291":"Heavy Thorium Bar","2681":"Roasted Boar Meat","2684":"Coyote Steak","5478":"Dig Rat Stew","5527":"Goblin Deviled Clams","4594":"Rockscale Cod","274976":"Plain Ol' Paletusk","8364":"Mithril Head Trout","6887":"Spotted Yellowtail","13932":"Poached Sunscale Salmon","18254":"Runn Tum Tuber Surprise","3472":"Runed Copper Gauntlets","2857":"Runed Copper Belt","2865":"Rough Bronze Leggings","2868":"Patterned Bronze Bracers","7956":"Bronze Warhammer","3835":"Green Iron Bracers","6040":"Golden Scale Bracers","7919":"Heavy Mithril Gauntlet","7918":"Heavy Mithril Shoulder","7922":"Steel Plate Helm","7969":"Mithril Spurs","7928":"Ornate Mithril Shoulders","7931":"Mithril Coif","250543":"Shining Mithril Helm","7959":"Blight","12425":"Imperial Plate Bracers","250613":"Thorium Greatmace","12775":"Huge Thorium Battleaxe","4239":"Embossed Leather Gloves","7282":"Light Leather Pants","4249":"Dark Leather Belt","4247":"Hillman's Leather Gloves","5963":"Barbaric Leggings","5739":"Barbaric Harness","5966":"Guardian Gloves","8176":"Nightscape Headband","8193":"Nightscape Pants","15564":"Rugged Armor Kit","15083":"Wicked Leather Gauntlets","8197":"Nightscape Boots","252553":"Tooled Leather Gauntlets","2568":"Brown Linen Vest","7026":"Linen Belt","2584":"Woolen Cape","4314":"Double-Stitched Woolen Shoulders","4318":"Gloves of Meditation","6796":"Red Swashbuckler's Shirt","7051":"Earthen Vest","7058":"Crimson Silk Vest","10056":"Orange Mageweave Shirt","9998":"Black Mageweave Vest","18258":"Gordok Ogre Suit","15802":"Mooncloth Boots","6219":"Arclight Spanner","4360":"Rough Copper Bomb","4365":"Coarse Dynamite","4404":"Silver Contact","4368":"Flying Tiger Goggles","4406":"Standard Scope","4384":"Explosive Sheep","10498":"Gyromatic Micro-Adjustor","10562":"Hi-Explosive Bomb","15992":"Dense Blasting Powder","15994":"Thorium Widget","16000":"Thorium Tube","6218":"Runed Copper Rod","11288":"Greater Magic Wand","6339":"Runed Silver Rod","11130":"Runed Golden Rod","11145":"Runed Truesilver Rod","20747":"Lesser Mana Oil","16207":"Runed Arcanite Rod","249399":"Frilled Lichen","249424":"Rosecap","249274":"Stranglevine","248821":"Demonsage","248822":"Death Lotus","248823":"Marefoil","268415":"Commonplace Herb Seeds","268416":"Uncommon Herb Seeds","268417":"Unusual Herb Seeds","268418":"Scarce Herb Seeds","1288":"Large Venom Sac","2553":"Recipe: Elixir of Minor Agility","2555":"Recipe: Swiftness Potion","3384":"Minor Magic Resistance Potion","3386":"Potion of Poison Cleansing","3387":"Limited Invulnerability Potion","3388":"Lesser Troll's Blood Elixir","3389":"Elixir of Lesser Defense","3391":"Elixir of Ogre Strength","3393":"Recipe: Minor Magic Resistance Potion","3394":"Recipe: Potion of Poison Cleansing","3395":"Recipe: Limited Invulnerability Potion","3396":"Recipe: Elixir of Lesser Agility","3823":"Lesser Invisibility Potion","3824":"Shadow Oil","3826":"Troll's Blood Elixir","3828":"Draught of Detect Lesser Invisibility","3829":"Frost Oil","3830":"Recipe: Elixir of Lesser Fortitude","3831":"Recipe: Troll's Blood Elixir","3832":"Recipe: Elixir of Detect Lesser Invisibility","4342":"Purple Dye","4597":"Recipe: Minor Discolored Healing Potion","4623":"Lesser Stoneshield Potion","4624":"Recipe: Lesser Stoneshield Potion","5631":"Rage Potion","5633":"Great Rage Potion","5634":"Free Action Potion","5635":"Sharp Claw","5637":"Large Fang","5640":"Recipe: Rage Potion","5642":"Recipe: Free Action Potion","5643":"Recipe: Great Rage Potion","5996":"Draught of Water Breathing","6048":"Shadow Protection Potion","6050":"Frost Protection Potion","6051":"Holy Protection Potion","6053":"Recipe: Holy Protection Potion","6054":"Recipe: Shadow Protection Potion","6056":"Recipe: Frost Protection Potion","6057":"Recipe: Nature Protection Potion","6068":"Recipe: Shadow Oil","6211":"Recipe: Elixir of Ogre's Strength","6372":"Swim Speed Potion","6662":"Elixir of Giant Growth","6663":"Recipe: Elixir of Giant Growth","7068":"Elemental Fire","7069":"Elemental Air","7070":"Elemental Water","7078":"Essence of Fire","7080":"Essence of Water","7082":"Essence of Air","8827":"Draught of Water Walking","8949":"Elixir of Agility","8956":"Oil of Immolation","9030":"Restorative Potion","9036":"Magic Resistance Potion","9088":"Gift of Arthas","9144":"Wildvine Potion","9149":"Philosopher's Stone","9155":"Arcane Elixir","9172":"Invisibility Potion","9179":"Elixir of Greater Intellect","9187":"Elixir of Greater Agility","9197":"Draught of Dream Vision","9206":"Elixir of Greater Strength","9210":"Ghost Dye","9224":"Potion of Demon Slaying","9233":"Draught of Detect Demon","9262":"Black Vitriol","9293":"Recipe: Magic Resistance Potion","9294":"Recipe: Wildvine Potion","9295":"Recipe: Invisibility Potion","9296":"Recipe: Gift of Arthas","9297":"Recipe: Draught of Dream Vision","9298":"Recipe: Elixir of Giants","9300":"Recipe: Potion of Demon Slaying","9301":"Recipe: Elixir of Shadow Power","9302":"Recipe: Ghost Dye","9303":"Recipe: Philosopher's Stone","10286":"Heart of the Wild","10592":"Catseye Draught","12190":"Dreamless Sleep Potion","12803":"Living Essence","12804":"Powerful Mojo","12938":"Blood of Heroes","13442":"Mighty Rage Potion","13447":"Elixir of the Sages","13452":"Elixir of the Mongoose","13453":"Elixir of Brute Force","13454":"Greater Arcane Elixir","13456":"Greater Frost Protection Potion","13457":"Greater Fire Protection Potion","13458":"Greater Nature Protection Potion","13459":"Greater Shadow Protection Potion","13460":"Greater Holy Protection Potion","13461":"Greater Arcane Protection Potion","13462":"Purification Potion","13476":"Recipe: Mighty Rage Potion","13477":"Recipe: Superior Mana Potion","13478":"Recipe: Elixir of Superior Defense","13479":"Recipe: Elixir of the Sages","13481":"Recipe: Elixir of Brute Force","13491":"Recipe: Elixir of the Mongoose","13492":"Recipe: Purification Potion","13493":"Recipe: Greater Arcane Elixir","13494":"Recipe: Greater Fire Protection Potion","13495":"Recipe: Greater Frost Protection Potion","13496":"Recipe: Greater Nature Protection Potion","13497":"Recipe: Greater Arcane Protection Potion","13499":"Recipe: Greater Shadow Protection Potion","13500":"Recipe: Greater Holy Protection Potion","13501":"Recipe: Major Mana Potion","13503":"Alchemist's Stone","13506":"Flask of Petrification","13510":"Flask of the Titans","13511":"Flask of Distilled Wisdom","13512":"Flask of Supreme Power","13513":"Flask of Chromatic Resistance","13517":"Recipe: Alchemist's Stone","13518":"Recipe: Flask of Petrification","13519":"Recipe: Flask of the Titans","13520":"Recipe: Flask of Distilled Wisdom","13521":"Recipe: Flask of Supreme Power","13522":"Recipe: Flask of Chromatic Resistance","14634":"Recipe: Frost Oil","17708":"Elixir of Frost Power","17709":"Recipe: Elixir of Frost Power","18253":"Major Rejuvenation Potion","18257":"Recipe: Major Rejuvenation Potion","18294":"Draught of Greater Water Breathing","19931":"Gurubashi Mojo Madness","19943":"Massive Mojo","20002":"Greater Dreamless Sleep Potion","20004":"Major Troll's Blood Elixir","20007":"Mageblood Elixir","20008":"Living Action Potion","20011":"Recipe: Mageblood Elixir","20012":"Recipe: Greater Dreamless Sleep","20013":"Recipe: Living Action Potion","20014":"Recipe: Major Troll's Blood Elixir","21546":"Elixir of Holy Power","21547":"Recipe: Elixir of Greater Firepower","236754":"Recipe: Distilled Firewater","246948":"Distilled Firewater","247240":"Discolored Healing Potion","247241":"Greater Discolored Healing Potion","247242":"Superior Discolored Healing Potion","249409":"Cerulean Dye","249430":"Magenta Dye","249431":"Viridian Dye","250327":"Potion of Predatory Senses","250328":"Elixir of Cunning","250329":"Elixir of the Phalanx","250330":"Minor Cleric's Elixir","250331":"Lesser Cleric's Elixir","250332":"Cleric's Elixir","250333":"Greater Cleric's Elixir","250334":"Elixir of Fortitude","250335":"Elixir of Greater Fortitude","250336":"Elixir of Wicked Regeneration","250337":"Elixir of the Owl","250338":"Elixir of Sages","250339":"Minor Mageblood Elixir","250340":"Lesser Mageblood Elixir","250341":"Greater Mageblood Elixir","250342":"Lesser Arcane Elixir","250343":"Elixir of Nature Power","250344":"Elixir of Minor Spirit","250345":"Elixir of Lesser Spirit","250346":"Elixir of Spirit","250347":"Elixir of Greater Spirit","250348":"Elixir of the Whale","250349":"Elixir of Strength","250350":"Elixir of Ferocity","250351":"Elixir of the Grizzly","250353":"Elixir of Lesser Intellect","250354":"Elixir of Intellect","250363":"Recipe: Potion of Predatory Senses","250364":"Recipe: Elixir of Cunning","250365":"Recipe: Elixir of the Phalanx","250366":"Recipe: Minor Cleric's Elixir","250367":"Recipe: Lesser Cleric's Elixir","250368":"Recipe: Cleric's Elixir","250369":"Recipe: Greater Cleric's Elixir","250370":"Recipe: Elixir of Fortitude","250371":"Recipe: Elixir of Greater Fortitude","250372":"Recipe: Elixir of Wicked Regeneration","250373":"Recipe: Elixir of the Owl","250374":"Recipe: Elixir of Sages","250375":"Recipe: Minor Mageblood Elixir","250376":"Recipe: Lesser Mageblood Elixir","250377":"Recipe: Greater Mageblood Elixir","250378":"Recipe: Lesser Arcane Elixir","250379":"Recipe: Elixir of Nature Power","250380":"Recipe: Elixir of Minor Spirit","250381":"Recipe: Elixir of Lesser Spirit","250382":"Recipe: Elixir of Spirit","250383":"Recipe: Elixir of Greater Spirit","250384":"Recipe: Elixir of the Whale","250385":"Recipe: Elixir of Strength","250386":"Recipe: Elixir of Ferocity","250387":"Recipe: Elixir of the Grizzly","250388":"Recipe: Elixir of Lesser Intellect","250389":"Recipe: Elixir of Intellect","250932":"Minor Spellblasting Potion","250933":"Lesser Spellblasting Potion","250934":"Spellblasting Potion","250935":"Greater Spellblasting Potion","250936":"Superior Spellblasting Potion","250937":"Major Spellblasting Potion","250938":"Minor Frenzy Potion","250939":"Lesser Frenzy Potion","250940":"Frenzy Potion","250941":"Greater Frenzy Potion","250942":"Superior Frenzy Potion","250944":"Minor Mender's Potion","250945":"Lesser Mender's Potion","250946":"Mender's Potion","250947":"Greater Mender's Potion","250948":"Superior Mender's Potion","250949":"Major Mender's Potion","250950":"Potion of Venomous Blood","250951":"Caustic Smog Potion","250953":"Dragonfire Potion","250954":"Potion of Elemental Purging","250955":"Potion of Beast Slaying","250976":"Recipe: Minor Spellblasting Potion","250977":"Recipe: Lesser Spellblasting Potion","250978":"Recipe: Spellblasting Potion","250979":"Recipe: Greater Spellblasting Potion","250980":"Recipe: Superior Spellblasting Potion","250981":"Recipe: Major Spellblasting Potion","250982":"Recipe: Minor Frenzy Potion","250983":"Recipe: Lesser Frenzy Potion","250984":"Recipe: Frenzy Potion","250985":"Recipe: Greater Frenzy Potion","250986":"Recipe: Superior Frenzy Potion","250987":"Recipe: Major Frenzy Potion","250988":"Recipe: Minor Mender's Potion","250989":"Recipe: Lesser Mender's Potion","250990":"Recipe: Mender's Potion","250991":"Recipe: Greater Mender's Potion","250992":"Recipe: Superior Mender's Potion","250993":"Recipe: Major Mender's Potion","250994":"Recipe: Potion of Venomous Blood","250995":"Recipe: Caustic Smog Potion","250997":"Recipe: Dragonfire Potion","250998":"Recipe: Potion of Elemental Purging","250999":"Recipe: Potion of Beast Slaying","255723":"Manual: Greater Healing Potion","255725":"Manual: Superior Healing Potion","255729":"Manual: Major Healing Potion","273085":"Blueprint: Fermenter","274273":"Flask of Natural Accuracy","274274":"Flask of Natural Aggression","274275":"Flask of Natural Precision","274276":"Flask of Natural Swiftness","274277":"Recipe: Flask of Natural Accuracy","274278":"Recipe: Flask of Natural Aggression","274279":"Recipe: Flask of Natural Precision","274280":"Recipe: Flask of Natural Swiftness","279956":"Mana Well","279970":"Fermenter","9061":"Goblin Rocket Fuel","9260":"Volatile Rum","10644":"Recipe: Goblin Rocket Fuel","814":"Flask of Oil","1529":"Jade","2324":"Bleach","2569":"Linen Boots","2570":"Linen Cloak","2572":"Red Linen Robe","2575":"Red Linen Shirt","2576":"White Linen Shirt","2577":"Blue Linen Shirt","2578":"Barbaric Linen Vest","2579":"Green Linen Shirt","2580":"Reinforced Linen Cape","2582":"Green Woolen Vest","2583":"Woolen Boots","2585":"Gray Woolen Robe","2587":"Gray Woolen Shirt","2598":"Pattern: Red Linen Robe","2601":"Pattern: Gray Woolen Robe","3182":"Spider's Silk","3864":"Citrine","4240":"Woolen Bag","4241":"Green Woolen Bag","4245":"Small Silk Pack","4292":"Pattern: Green Woolen Bag","4307":"Heavy Linen Gloves","4308":"Green Linen Bracers","4309":"Handstitched Linen Britches","4310":"Heavy Woolen Gloves","4311":"Heavy Woolen Cloak","4312":"Soft-soled Linen Boots","4313":"Red Woolen Boots","4315":"Reinforced Woolen Shoulders","4316":"Heavy Woolen Pants","4317":"Phoenix Pants","4319":"Azure Silk Gloves","4320":"Spidersilk Boots","4321":"Spider Silk Slippers","4322":"Enchanter's Cowl","4323":"Shadow Hood","4324":"Azure Silk Vest","4325":"Boots of the Enchanter","4326":"Long Silken Cloak","4327":"Icy Cloak","4328":"Spider Belt","4329":"Star Belt","4330":"Stylish Red Shirt","4331":"Phoenix Gloves","4332":"Bright Yellow Shirt","4333":"Dark Silk Shirt","4334":"Formal White Shirt","4335":"Rich Purple Silk Shirt","4336":"Black Swashbuckler's Shirt","4337":"Thick Spider's Silk","4341":"Yellow Dye","4343":"Brown Linen Pants","4344":"Brown Linen Shirt","4345":"Pattern: Red Woolen Boots","4346":"Pattern: Heavy Woolen Cloak","4347":"Pattern: Reinforced Woolen Shoulders","4348":"Pattern: Phoenix Gloves","4349":"Pattern: Phoenix Pants","4350":"Pattern: Spider Silk Slippers","4351":"Pattern: Shadow Hood","4352":"Pattern: Boots of the Enchanter","4353":"Pattern: Spider Belt","4354":"Pattern: Rich Purple Silk Shirt","4355":"Pattern: Icy Cloak","4356":"Pattern: Star Belt","4589":"Long Elegant Feather","5498":"Small Lustrous Pearl","5542":"Pearl-clasped Cloak","5762":"Red Linen Bag","5763":"Red Woolen Bag","5764":"Green Silk Pack","5765":"Black Silk Pack","5766":"Lesser Wizard's Robe","5770":"Robes of Arcana","5771":"Pattern: Red Linen Bag","5772":"Pattern: Red Woolen Bag","5773":"Pattern: Robes of Arcana","5774":"Pattern: Green Silk Pack","5775":"Pattern: Black Silk Pack","6238":"Brown Linen Robe","6239":"Red Linen Vest","6240":"Blue Linen Vest","6241":"White Linen Robe","6242":"Blue Linen Robe","6260":"Blue Dye","6263":"Blue Overalls","6264":"Greater Adept's Robe","6270":"Pattern: Blue Linen Vest","6271":"Pattern: Red Linen Vest","6272":"Pattern: Blue Linen Robe","6274":"Pattern: Blue Overalls","6275":"Pattern: Greater Adept's Robe","6384":"Stylish Blue Shirt","6385":"Stylish Green Shirt","6390":"Pattern: Stylish Blue Shirt","6391":"Pattern: Stylish Green Shirt","6786":"Simple Dress","6787":"White Woolen Dress","6795":"White Swashbuckler's Shirt","7046":"Azure Silk Pants","7047":"Hands of Darkness","7048":"Azure Silk Hood","7049":"Truefaith Gloves","7050":"Silk Headband","7052":"Azure Silk Belt","7053":"Azure Silk Cloak","7055":"Crimson Silk Belt","7056":"Crimson Silk Cloak","7057":"Green Silken Shoulders","7059":"Crimson Silk Shoulders","7060":"Azure Shoulders","7061":"Earthen Silk Belt","7062":"Crimson Silk Pantaloons","7063":"Crimson Silk Robe","7064":"Crimson Silk Gloves","7065":"Green Silk Armor","7072":"Naga Scale","7077":"Heart of Fire","7079":"Globe of Water","7084":"Pattern: Crimson Silk Shoulders","7085":"Pattern: Azure Shoulders","7086":"Pattern: Earthen Silk Belt","7090":"Pattern: Green Silk Armor","7091":"Pattern: Truefaith Gloves","7092":"Pattern: Hands of Darkness","9999":"Black Mageweave Leggings","10001":"Black Mageweave Robe","10002":"Shadoweave Pants","10003":"Black Mageweave Gloves","10004":"Shadoweave Robe","10007":"Red Mageweave Vest","10008":"White Bandit Mask","10009":"Red Mageweave Pants","10010":"Stormcloth Pants","10011":"Stormcloth Gloves","10018":"Red Mageweave Gloves","10019":"Dreamweave Gloves","10021":"Dreamweave Vest","10023":"Shadoweave Gloves","10024":"Black Mageweave Headband","10025":"Shadoweave Mask","10026":"Black Mageweave Boots","10027":"Black Mageweave Shoulders","10028":"Shadoweave Shoulders","10029":"Red Mageweave Shoulders","10030":"Admiral's Hat","10031":"Shadoweave Boots","10032":"Stormcloth Headband","10033":"Red Mageweave Headband","10034":"Tuxedo Shirt","10035":"Tuxedo Pants","10036":"Tuxedo Jacket","10038":"Stormcloth Shoulders","10039":"Stormcloth Boots","10040":"White Wedding Dress","10041":"Dreamweave Circlet","10042":"Cindercloth Robe","10044":"Cindercloth Boots","10045":"Simple Linen Pants","10046":"Simple Linen Boots","10047":"Simple Kilt","10048":"Colorful Kilt","10050":"Mageweave Bag","10051":"Red Mageweave Bag","10052":"Orange Martial Shirt","10053":"Simple Black Dress","10054":"Lavender Mageweave Shirt","10055":"Pink Mageweave Shirt","10285":"Shadow Silk","10290":"Pink Dye","10300":"Pattern: Red Mageweave Vest","10301":"Pattern: White Bandit Mask","10302":"Pattern: Red Mageweave Pants","10311":"Pattern: Orange Martial Shirt","10312":"Pattern: Red Mageweave Gloves","10314":"Pattern: Lavender Mageweave Shirt","10315":"Pattern: Red Mageweave Shoulders","10316":"Pattern: Colorful Kilt","10317":"Pattern: Pink Mageweave Shirt","10318":"Pattern: Admiral's Hat","10320":"Pattern: Red Mageweave Headband","10321":"Pattern: Tuxedo Shirt","10323":"Pattern: Tuxedo Pants","10325":"Pattern: White Wedding Dress","10326":"Pattern: Tuxedo Jacket","10463":"Pattern: Shadoweave Mask","11040":"Morrowgrain","11134":"Lesser Mystic Essence","11174":"Lesser Nether Essence","11287":"Lesser Magic Wand","11289":"Lesser Mystic Wand","11291":"Star Wood","12360":"Arcanite Bar","12364":"Huge Emerald","12655":"Enchanted Thorium Bar","12662":"Demonic Rune","12800":"Azerothian Diamond","12808":"Essence of Undeath","12809":"Guardian Stone","12810":"Enchanted Leather","13856":"Runecloth Belt","13857":"Runecloth Tunic","13858":"Runecloth Robe","13860":"Runecloth Cloak","13863":"Runecloth Gloves","13864":"Runecloth Boots","13865":"Runecloth Pants","13866":"Runecloth Headband","13867":"Runecloth Shoulders","13868":"Frostweave Robe","13869":"Frostweave Tunic","13870":"Frostweave Gloves","13871":"Frostweave Pants","14042":"Cindercloth Vest","14043":"Cindercloth Gloves","14044":"Cindercloth Cloak","14045":"Cindercloth Pants","14046":"Runecloth Bag","14100":"Brightcloth Robe","14101":"Brightcloth Gloves","14103":"Brightcloth Cloak","14104":"Brightcloth Pants","14106":"Felcloth Robe","14107":"Felcloth Pants","14108":"Felcloth Boots","14111":"Felcloth Hood","14112":"Felcloth Shoulders","14128":"Wizardweave Robe","14130":"Wizardweave Turban","14132":"Wizardweave Leggings","14134":"Cloak of Fire","14136":"Robe of Winter Night","14137":"Mooncloth Leggings","14138":"Mooncloth Vest","14139":"Mooncloth Shoulders","14140":"Mooncloth Circlet","14141":"Ghostweave Vest","14142":"Ghostweave Gloves","14143":"Ghostweave Belt","14144":"Ghostweave Pants","14146":"Gloves of Spell Mastery","14155":"Mooncloth Bag","14156":"Bottomless Bag","14227":"Ironweb Spider Silk","14466":"Pattern: Frostweave Tunic","14467":"Pattern: Frostweave Robe","14468":"Pattern: Runecloth Bag","14470":"Pattern: Runecloth Tunic","14471":"Pattern: Cindercloth Vest","14473":"Pattern: Ghostweave Belt","14474":"Pattern: Frostweave Gloves","14476":"Pattern: Cindercloth Gloves","14477":"Pattern: Ghostweave Gloves","14478":"Pattern: Brightcloth Robe","14479":"Pattern: Brightcloth Gloves","14480":"Pattern: Ghostweave Vest","14482":"Pattern: Cindercloth Cloak","14484":"Pattern: Brightcloth Cloak","14485":"Pattern: Wizardweave Leggings","14489":"Pattern: Frostweave Pants","14490":"Pattern: Cindercloth Pants","14491":"Pattern: Runecloth Pants","14492":"Pattern: Felcloth Boots","14494":"Pattern: Brightcloth Pants","14495":"Pattern: Ghostweave Pants","14496":"Pattern: Felcloth Hood","14497":"Pattern: Mooncloth Leggings","14498":"Pattern: Runecloth Headband","14499":"Pattern: Mooncloth Bag","14500":"Pattern: Wizardweave Robe","14501":"Pattern: Mooncloth Vest","14504":"Pattern: Runecloth Shoulders","14505":"Pattern: Wizardweave Turban","14506":"Pattern: Felcloth Robe","14507":"Pattern: Mooncloth Shoulders","14508":"Pattern: Felcloth Shoulders","14509":"Pattern: Mooncloth Circlet","14510":"Pattern: Bottomless Bag","14511":"Pattern: Gloves of Spell Mastery","16202":"Lesser Eternal Essence","16979":"Flarecore Gloves","16980":"Flarecore Mantle","17010":"Fiery Core","17011":"Lava Core","17012":"Core Leather","17034":"Maple Seed","17035":"Stranglethorn Seed","17723":"Green Holiday Shirt","17724":"Pattern: Green Holiday Shirt","18263":"Flarecore Wraps","18405":"Belt of the Archmage","18407":"Felcloth Gloves","18408":"Inferno Gloves","18409":"Mooncloth Gloves","18413":"Cloak of Warding","18486":"Mooncloth Robe","19047":"Wisdom of the Timbermaw","19050":"Mantle of the Timbermaw","19056":"Argent Boots","19059":"Argent Shoulders","19156":"Flarecore Robe","19165":"Flarecore Leggings","19682":"Bloodvine Vest","19683":"Bloodvine Leggings","19684":"Bloodvine Boots","19726":"Bloodvine","20520":"Dark Rune","20537":"Runed Stygian Boots","20538":"Runed Stygian Leggings","20539":"Runed Stygian Belt","20744":"Minor Wizard Oil","20745":"Minor Mana Oil","20746":"Lesser Wizard Oil","20748":"Brilliant Mana Oil","20749":"Brilliant Wizard Oil","20750":"Wizard Oil","20752":"Formula: Minor Mana Oil","20753":"Formula: Lesser Wizard Oil","20758":"Formula: Minor Wizard Oil","21154":"Festival Dress","21340":"Soul Pouch","21341":"Felcloth Bag","21342":"Core Felcloth Bag","21358":"Pattern: Soul Pouch","21542":"Festival Suit","22246":"Enchanted Mageweave Pouch","22248":"Enchanted Runecloth Bag","22249":"Big Bag of Enchantment","22251":"Cenarion Herb Bag","22252":"Satchel of Cenarius","22307":"Pattern: Enchanted Mageweave Pouch","22652":"Glacial Vest","22654":"Glacial Gloves","22655":"Glacial Wrists","22658":"Glacial Cloak","22660":"Gaea's Embrace","22682":"Frozen Rune","22756":"Sylvan Vest","22757":"Sylvan Crown","22758":"Sylvan Shoulders","34085":"Red Winter Clothes","34087":"Green Winter Clothes","210781":"Phoenix Bindings","215366":"Invoker's Cord","215369":"Pattern: Invoker's Cord","217287":"Greater Mystic Wand","247789":"Novice's Practice Wand","249144":"Twisted Nether Wand","249232":"Lesser Eternal Wand","249234":"Dreambough Wand","249427":"Pristine Leather","249428":"Pristine Hide","249429":"Pristine Scale","253664":"Linen Reagent Bag","253665":"Pattern: Linen Reagent Bag","253667":"Woolen Reagent Bag","253668":"Pattern: Woolen Reagent Bag","253973":"Silk Reagent Bag","253999":"Earthen Leggings","254000":"Pattern: Earthen Leggings","254013":"Earthen Silk Slippers","254014":"Pattern: Earthen Silk Slippers","254015":"Earthen Silk Hood","254016":"Pattern: Earthen Silk Hood","254017":"Earthen Silk Gloves","254018":"Pattern: Earthen Silk Gloves","254019":"Earthen Silk Cuffs","254020":"Pattern: Earthen Silk Cuffs","254021":"Gilded Handwraps","254022":"Pattern: Gilded Handwraps","254033":"Earthen Silk Shoulders","254034":"Pattern: Earthen Silk Shoulders","254035":"Mageweave Reagent Bag","254073":"Ghostweave Cord","254074":"Pattern: Ghostweave Cord","254075":"Earthenweave Gloves","254076":"Pattern: Earthenweave Gloves","254077":"Earthenweave Cord","254078":"Pattern: Earthenweave Cord","254079":"Runecloth Reagent Bag","254093":"Earthenweave Boots","254094":"Pattern: Earthenweave Boots","254119":"Earthenweave Mantle","254120":"Pattern: Earthenweave Mantle","254121":"Earthenweave Vest","254122":"Pattern: Earthenweave Vest","254123":"Runecloth Cuffs","254125":"Earthenweave Leggings","254126":"Pattern: Earthenweave Leggings","254131":"Earthenweave Cuffs","254132":"Pattern: Earthenweave Cuffs","254133":"Mooncloth Reagent Bag","254137":"Earthenweave Crown","254138":"Pattern: Earthenweave Crown","254139":"Bottomless Reagent Bag","254140":"Pattern: Bottomless Reagent Bag","254681":"Pattern: Stormcloth Pants","254684":"Pattern: Stormcloth Headband","254685":"Pattern: Stormcloth Shoulders","254686":"Pattern: Stormcloth Boots","275604":"Venomspew Gloves","275605":"Venomspew Cord","275606":"Venomspew Footpads","275607":"Swarmtender's Gloves","275608":"Swarmtender's Cord","275609":"Swarmtender's Footpads","277010":"Cloudy Stormsewn Vest","277011":"Cloudy Stormsewn Cuffs","277012":"Cloudy Stormsewn Handwraps","277013":"Cloudy Stormsewn Cord","277014":"Cloudy Stormsewn Leggings","277015":"Cloudy Stormsewn Shoes","277034":"Azure Stormsewn Vest","277035":"Azure Stormsewn Cuffs","277036":"Azure Stormsewn Handwraps","277037":"Azure Stormsewn Cord","277038":"Azure Stormsewn Leggings","277039":"Azure Stormsewn Shoes","277046":"Cloudy Stormsewn Cowl","277047":"Cloudy Stormsewn Epaulets","277054":"Azure Stormsewn Cowl","277055":"Azure Stormsewn Epaulets"};
    var SELL = {"2447":10,"765":10,"2449":20,"785":20,"2450":25,"2452":15,"3820":100,"2453":25,"3355":50,"3369":25,"3356":30,"3357":75,"3818":125,"3821":150,"3358":175,"3819":100,"4625":250,"8831":300,"8836":95,"8838":60,"8839":375,"8845":375,"8846":250,"13464":100,"13463":100,"13465":150,"13466":250,"13467":250,"13468":1000,"8153":5,"3371":1,"3372":10,"8925":125,"18256":1500,"2678":1,"2692":10,"3713":40,"2320":2,"2321":25,"4291":125,"4289":12,"2880":25,"3466":500,"730":16,"6359":5,"6358":4,"6370":10,"6371":12,"13422":10,"13423":125,"6522":4,"247754":25,"247755":25,"5997":5,"2455":10,"2458":15,"3383":100,"3385":30,"6373":35,"3827":120,"3825":110,"8951":200,"6052":300,"6149":120,"9154":300,"13443":400,"13445":500,"9264":35,"250943":1,"2457":15,"2459":25,"3390":35,"13444":1500,"2454":20,"3382":10,"4596":25,"247239":25,"2456":15,"1251":10,"2581":20,"3530":28,"3531":57,"6450":200,"6451":400,"8544":400,"8545":600,"14529":500,"14530":1000,"118":5,"858":25,"929":75,"1710":125,"3928":250,"13446":1000,"2589":13,"2592":33,"4306":150,"4338":250,"14047":400,"2934":7,"2318":15,"783":50,"2319":50,"4232":125,"4234":150,"4231":110,"4233":200,"4236":225,"2304":15,"2313":200,"2996":40,"2997":100,"4305":600,"4339":1250,"4238":200,"2770":5,"2771":25,"2775":75,"2772":150,"2776":500,"3858":250,"2835":2,"2836":15,"2840":10,"3576":35,"2841":50,"2842":100,"3575":200,"3577":600,"3859":60,"3860":400,"2862":3,"4357":4,"4359":12,"4361":120,"4363":50,"4364":12,"4371":200,"4375":115,"4382":600,"10558":250,"4387":400,"10559":750,"10560":1000,"10561":1000,"10940":1,"11083":1,"11137":1,"10938":1,"10939":1,"10998":1,"11082":1,"11135":1,"10978":1,"11084":1,"11138":1,"11139":1,"11177":1,"11178":1,"769":3,"818":100,"1206":400,"1210":250,"2325":250,"2604":12,"2605":25,"2673":10,"2838":60,"3470":5,"3478":10,"3486":100,"4246":125,"4304":300,"4340":87,"4377":150,"4470":9,"4603":4,"5051":1,"5500":750,"5504":22,"6037":1250,"6217":24,"6261":250,"6338":125,"6362":4,"7067":400,"7071":100,"7075":400,"7076":400,"7910":5000,"7912":100,"7966":200,"7971":1000,"7972":400,"8170":500,"8343":500,"8365":4,"10505":250,"11128":500,"11144":1000,"11176":1,"12359":600,"12365":250,"12644":200,"13760":10,"13926":10000,"14048":2000,"14256":2000,"14341":1250,"14342":4000,"14343":1,"14344":1,"16203":1,"16204":1,"16206":1000,"18255":15,"247786":1,"249726":3000,"251291":1500,"2681":6,"2684":20,"5478":70,"5527":95,"4594":6,"274976":75,"8364":6,"6887":5,"13932":12,"18254":18,"3472":71,"2857":198,"2865":577,"2868":507,"7956":1544,"3835":1106,"6040":1315,"7919":2476,"7918":3701,"7922":1944,"7969":250,"7928":4857,"7931":7955,"250543":10255,"7959":33857,"12425":6044,"250613":48384,"12775":39949,"4239":71,"7282":599,"4249":703,"4247":1049,"5963":3151,"5739":2738,"5966":1374,"8176":2922,"8193":8708,"15564":1000,"15083":6872,"8197":7158,"2568":31,"7026":22,"2584":142,"4314":331,"4318":610,"6796":750,"7051":2696,"7058":2052,"10056":1500,"9998":4815,"15802":11648,"6219":144,"4360":60,"4365":75,"4404":25,"4368":408,"4406":600,"4384":1000,"10498":16,"10562":750,"15992":250,"15994":2500,"16000":3750,"6218":24,"11288":200,"6339":24,"11130":500,"11145":1250,"20747":1000,"16207":1250,"249399":30,"249424":95,"249274":250,"248821":225,"248822":1500,"248823":150,"268415":10,"268416":25,"268417":90,"268418":115,"1288":185,"2553":25,"2555":40,"3384":20,"3386":35,"3387":30,"3388":40,"3389":40,"3391":20,"3393":250,"3394":250,"3395":250,"3396":250,"3823":100,"3824":150,"3826":105,"3828":150,"3829":150,"3830":500,"3831":550,"3832":550,"4342":625,"4597":250,"4623":375,"4624":550,"5631":30,"5633":150,"5634":75,"5635":45,"5637":75,"5640":25,"5642":450,"5643":500,"5996":95,"6048":100,"6050":300,"6051":62,"6053":200,"6054":225,"6056":500,"6057":500,"6068":375,"6211":450,"6372":35,"6662":95,"6663":150,"7068":400,"7069":400,"7070":400,"7078":400,"7080":400,"7082":400,"8827":125,"8949":200,"8956":200,"9030":200,"9036":20,"9088":250,"9144":250,"9149":250,"9155":400,"9172":500,"9179":1000,"9187":600,"9197":600,"9206":700,"9210":750,"9224":700,"9233":500,"9262":1000,"9293":1250,"9294":2000,"9295":2000,"9296":2000,"9297":2500,"9298":2250,"9300":2500,"9301":2500,"9302":2250,"9303":2000,"10286":400,"10592":150,"12190":250,"12803":500,"12804":2000,"13442":500,"13447":1250,"13452":1250,"13453":1250,"13454":750,"13456":750,"13457":750,"13458":750,"13459":100,"13460":750,"13461":750,"13462":750,"13476":3000,"13477":3000,"13478":3250,"13479":3500,"13481":3750,"13491":4000,"13492":5000,"13493":5000,"13494":6000,"13495":6000,"13496":6000,"13497":6000,"13499":6000,"13500":6000,"13501":7500,"13503":25000,"13506":5000,"13510":5000,"13511":5000,"13512":5000,"13513":5000,"13518":10000,"13519":10000,"13520":10000,"13521":10000,"13522":10000,"14634":625,"17708":35,"17709":500,"18253":15,"18257":50000,"18294":250,"19943":2000,"20002":1000,"20004":1000,"20007":1000,"20008":600,"20011":12500,"20012":12500,"20013":12500,"20014":12500,"21546":35,"21547":2500,"236754":2500,"246948":200,"247240":75,"247241":125,"247242":250,"249409":75,"249430":250,"249431":375,"250327":100,"250328":125,"250329":125,"250330":25,"250331":50,"250332":75,"250333":100,"250334":75,"250335":100,"250336":125,"250337":125,"250338":125,"250339":25,"250340":50,"250341":100,"250342":50,"250343":125,"250344":25,"250345":50,"250346":75,"250347":100,"250348":125,"250349":75,"250350":125,"250351":125,"250353":50,"250354":75,"250364":1375,"250365":1250,"250367":475,"250369":975,"250371":1000,"250372":1425,"250373":1400,"250374":1375,"250376":375,"250377":875,"250378":600,"250379":1425,"250381":325,"250383":825,"250384":1375,"250386":1375,"250387":1500,"250388":475,"250932":1,"250933":25,"250934":25,"250935":1,"250936":1,"250937":1,"250938":1,"250939":1,"250940":1,"250941":1,"250942":1,"250944":1,"250945":1,"250946":1,"250947":1,"250948":1,"250949":1,"250950":1,"250951":1,"250953":1,"250954":1,"250955":1,"250976":100,"250978":675,"250981":1425,"250984":700,"250987":1450,"250990":650,"250991":2500,"250993":1400,"250994":1375,"250995":1325,"250997":1225,"250998":1400,"250999":2500,"255723":400,"255725":1375,"255729":20000,"273085":375,"274273":5000,"274274":5000,"274275":5000,"274276":5000,"814":25,"1529":700,"2324":6,"2569":87,"2570":11,"2572":99,"2575":25,"2576":75,"2577":75,"2578":224,"2579":37,"2580":67,"2582":216,"2583":359,"2585":638,"2587":200,"2598":30,"2601":100,"3182":387,"3864":800,"4240":300,"4241":450,"4245":2000,"4292":200,"4307":29,"4308":45,"4309":226,"4310":180,"4311":475,"4312":237,"4313":416,"4315":425,"4316":743,"4317":1076,"4319":815,"4320":979,"4321":1120,"4322":1810,"4323":1999,"4324":1874,"4325":2272,"4326":2496,"4327":3788,"4328":1524,"4329":2120,"4330":250,"4331":526,"4332":500,"4333":1200,"4334":550,"4335":1500,"4336":1500,"4337":750,"4341":125,"4343":60,"4344":11,"4345":100,"4346":100,"4347":150,"4348":175,"4349":175,"4350":200,"4351":225,"4352":275,"4353":300,"4354":350,"4355":375,"4356":375,"4589":530,"5498":200,"5542":370,"5762":250,"5763":700,"5764":3000,"5765":4000,"5766":1338,"5770":1807,"5771":50,"5772":125,"5773":250,"5774":275,"5775":350,"6238":98,"6239":160,"6240":161,"6241":99,"6242":243,"6260":12,"6263":589,"6264":884,"6270":50,"6271":50,"6272":75,"6274":100,"6275":200,"6384":250,"6385":250,"6390":150,"6391":150,"6786":59,"6787":466,"6795":500,"7046":1494,"7047":824,"7048":745,"7049":914,"7050":999,"7052":1488,"7053":2240,"7055":1503,"7056":2314,"7057":2323,"7059":2781,"7060":2791,"7061":2017,"7062":2430,"7063":4741,"7064":2569,"7065":2398,"7072":150,"7077":400,"7079":400,"7084":350,"7085":350,"7086":375,"7090":250,"7091":250,"7092":250,"9999":4832,"10001":5257,"10002":5276,"10003":2859,"10004":5738,"10007":5799,"10008":3492,"10009":5284,"10010":5729,"10011":2875,"10018":3275,"10019":3944,"10021":7946,"10023":3334,"10024":5421,"10025":6790,"10026":5459,"10027":5479,"10028":5938,"10029":5391,"10030":6007,"10031":6030,"10032":6052,"10033":6075,"10034":2000,"10035":1735,"10036":1741,"10038":6620,"10039":7110,"10040":1767,"10041":8593,"10042":6644,"10044":6765,"10045":23,"10046":32,"10047":164,"10048":935,"10050":2500,"10051":2500,"10052":1500,"10053":4499,"10054":3000,"10055":3000,"10285":1000,"10290":625,"10300":1250,"10301":1250,"10302":1250,"10311":750,"10312":1500,"10314":1000,"10315":1750,"10316":200,"10317":1000,"10318":1750,"10320":1750,"10321":1125,"10323":1125,"10325":2500,"10326":1250,"10463":1750,"11040":1,"11134":1,"11174":1,"11287":110,"11289":450,"11291":1125,"12360":5000,"12364":10000,"12655":500,"12662":600,"12800":10000,"12808":1000,"12809":10000,"12810":500,"13856":5112,"13857":10878,"13858":10917,"13860":8741,"13863":6617,"13864":9553,"13865":13555,"13866":11358,"13867":12570,"13868":9665,"13869":9702,"13870":5471,"13871":13436,"14042":10561,"14043":5955,"14044":9503,"14045":13480,"14046":5000,"14100":12089,"14101":6066,"14103":9716,"14104":15484,"14106":18053,"14107":13140,"14108":11112,"14111":10775,"14112":13509,"14128":16093,"14130":12768,"14132":12441,"14134":11280,"14136":17025,"14137":18113,"14138":20042,"14139":15840,"14140":16693,"14141":12859,"14142":6087,"14143":5763,"14144":14374,"14146":14084,"14155":20000,"14156":40000,"14227":2500,"14466":3000,"14467":3000,"14468":3000,"14470":3000,"14471":3000,"14473":3000,"14474":3000,"14476":3500,"14477":3500,"14478":3500,"14479":3500,"14480":4000,"14482":4000,"14484":4000,"14485":4000,"14489":5000,"14490":5000,"14491":5000,"14492":5000,"14494":5500,"14495":5500,"14496":5500,"14497":5500,"14498":6250,"14499":7500,"14500":7500,"14501":7500,"14504":10000,"14505":10000,"14506":10000,"14507":10000,"14508":15000,"14509":15000,"14510":15000,"14511":15000,"16202":1,"16979":14902,"16980":21365,"17010":2000,"17011":2000,"17012":1000,"17034":50,"17035":100,"17723":750,"17724":375,"18263":16911,"18405":14744,"18407":11139,"18408":11178,"18409":11219,"18413":17070,"18486":21683,"19047":9232,"19050":18758,"19056":12941,"19059":17541,"19156":34911,"19165":45006,"19682":25035,"19683":25129,"19684":18915,"19726":500,"20520":2000,"20537":17736,"20538":23733,"20539":11908,"20744":100,"20745":500,"20746":1000,"20748":1000,"20749":1000,"20750":1000,"20752":750,"20753":1000,"20758":125,"21154":1,"21340":5000,"21341":20000,"21342":80000,"21358":3000,"21542":1,"22246":2500,"22248":10000,"22249":30000,"22251":10000,"22252":30000,"22307":1500,"22652":69171,"22654":34846,"22655":34973,"22658":53045,"22660":24601,"22682":20000,"22756":33164,"22757":24961,"22758":25051,"34085":7,"34087":7,"210781":744,"215366":864,"215369":175,"217287":600,"247789":5,"249144":1000,"249232":2000,"249234":1500,"249427":125,"249428":250,"249429":375,"253664":200,"253665":30,"253667":1250,"253668":50,"253973":200,"253999":2990,"254000":275,"254013":2351,"254014":295,"254015":2675,"254016":315,"254017":2095,"254018":355,"254019":2279,"254020":375,"254021":2754,"254022":375,"254033":3613,"254034":375,"254035":200,"254073":5359,"254074":3000,"254075":5398,"254076":3000,"254077":5437,"254078":3000,"254079":200,"254093":9030,"254094":3500,"254119":10205,"254120":5000,"254121":15262,"254122":6250,"254123":7688,"254125":14756,"254126":6250,"254131":8536,"254132":7500,"254133":200,"254137":12426,"254138":7500,"254139":200,"254140":7500,"254681":1375,"254684":1875,"254685":2000,"254686":2125,"275604":9017,"275605":9050,"275606":13626,"275607":9117,"275608":9149,"275609":13774};
    var VBUY = {"3371":4.0,"3372":40.0,"8925":500.0,"18256":6000.0,"2678":2.0,"2692":40.0,"3713":160.0,"2320":10.0,"2321":100.0,"4291":500.0,"8343":2000.0,"14341":5000.0,"4289":50.0,"2880":100.0,"3466":2000.0,"6217":124.0,"4470":38.0,"2604":50.0,"2605":100.0,"4340":350.0,"2325":1000.0,"6261":1000.0,"4342":2500,"6260":50.0,"2324":25.0,"4341":500.0,"10290":2500.0,"11291":4500.0,"17034":200.0,"17035":400.0};
    var CR = {"2454":{"r":[[2449,1],[765,1],[3371,1]],"y":1},"2458":{"r":[[2449,2],[2447,1],[3371,1]],"y":1},"3383":{"r":[[785,1],[2450,2],[3371,1]],"y":1},"3390":{"r":[[3355,1],[2452,1],[3372,1]],"y":1},"3382":{"r":[[2447,1],[2449,2],[3371,1]],"y":1},"2457":{"r":[[2452,1],[765,1],[3371,1]],"y":1},"3825":{"r":[[3355,1],[3821,1],[3372,1]],"y":1},"5997":{"r":[[765,1],[2447,1],[3371,1]],"y":1},"6373":{"r":[[6371,2],[3356,1],[3372,1]],"y":1},"8951":{"r":[[3355,1],[3821,1],[3372,1]],"y":1},"9264":{"r":[[8845,2],[8925,1]],"y":1},"13445":{"r":[[13423,2],[8838,1],[8925,1]],"y":1},"247754":{"r":[[2447,1],[3371,1]],"y":1},"247755":{"r":[[765,1],[3371,1]],"y":1},"2455":{"r":[[785,1],[2447,1],[3371,1]],"y":1},"2456":{"r":[[785,2],[2447,1],[3371,1]],"y":1},"3385":{"r":[[785,1],[3820,1],[3371,1]],"y":1},"3827":{"r":[[3820,1],[3356,1],[3372,1]],"y":1},"4596":{"r":[[3371,1],[2447,1],[730,1]],"y":1},"6149":{"r":[[3358,1],[3821,1],[3372,1]],"y":1},"13443":{"r":[[8838,1],[8839,1],[8925,1]],"y":1},"13444":{"r":[[13463,2],[13467,1],[8925,1]],"y":1},"247239":{"r":[[3371,1],[2450,1],[730,1]],"y":1},"2459":{"r":[[2452,1],[2450,1],[3371,1]],"y":1},"6052":{"r":[[3357,1],[3820,1],[3372,1]],"y":1},"250943":{"r":[[13466,2],[8839,2],[8925,1]],"y":1},"9154":{"r":[[8836,1],[8925,1]],"y":1},"6370":{"r":[[6358,2],[3371,1]],"y":1},"6371":{"r":[[6359,2],[3371,1]],"y":2},"13423":{"r":[[13422,1],[3372,1]],"y":2},"3577":{"r":[[3575,1]],"y":1},"6037":{"r":[[3860,1]],"y":1},"1251":{"r":[[2589,1]],"y":1},"2581":{"r":[[2589,2]],"y":1},"3530":{"r":[[2592,1]],"y":1},"3531":{"r":[[2592,2]],"y":1},"6450":{"r":[[4306,1]],"y":1},"6451":{"r":[[4306,2]],"y":1},"8544":{"r":[[4338,1]],"y":1},"8545":{"r":[[4338,2]],"y":1},"14529":{"r":[[14047,1]],"y":1},"14530":{"r":[[14047,2]],"y":1},"118":{"r":[[3371,1],[2678,1],[2447,1]],"y":1},"858":{"r":[[3371,1],[2678,2],[2450,1]],"y":1},"929":{"r":[[3372,1],[2692,1],[2453,1]],"y":1},"1710":{"r":[[3372,1],[2692,3],[3357,1]],"y":1},"3928":{"r":[[8925,1],[3713,1],[8838,1]],"y":1},"13446":{"r":[[8925,1],[3713,3],[13464,1]],"y":1},"3386":{"r":[[1288,1],[2453,1],[3372,1]],"y":1},"3388":{"r":[[2453,2],[2450,2],[3372,1]],"y":1},"3389":{"r":[[3355,1],[3820,1],[3372,1]],"y":1},"3391":{"r":[[2449,1],[3356,1],[3372,1]],"y":1},"3826":{"r":[[3357,1],[2453,1],[3372,1]],"y":1},"6662":{"r":[[6522,1],[2449,1],[3371,1]],"y":1},"8949":{"r":[[3820,1],[3821,1],[3372,1]],"y":1},"9155":{"r":[[8839,1],[3821,1],[8925,1]],"y":1},"9179":{"r":[[8839,1],[3358,1],[8925,1]],"y":1},"9088":{"r":[[8836,1],[8839,1],[8925,1]],"y":1},"9187":{"r":[[8838,1],[3821,1],[8925,1]],"y":1},"9206":{"r":[[8838,1],[8846,1],[8925,1]],"y":1},"9224":{"r":[[8846,1],[8845,1],[8925,1]],"y":1},"13447":{"r":[[13463,1],[13466,2],[8925,1]],"y":1},"13453":{"r":[[8846,2],[13466,2],[8925,1]],"y":1},"13452":{"r":[[13465,2],[13466,2],[8925,1]],"y":1},"13454":{"r":[[13463,2],[13465,1],[8925,1]],"y":1},"17708":{"r":[[3819,2],[3358,1],[3372,1]],"y":1},"20007":{"r":[[13463,1],[13466,2],[8925,1]],"y":1},"20004":{"r":[[8846,1],[13466,2],[8925,1]],"y":1},"21546":{"r":[[6371,3],[4625,3],[8925,1]],"y":1},"246948":{"r":[[3819,4],[8846,1],[3372,1]],"y":1},"250328":{"r":[[13463,3],[8846,1],[8925,1]],"y":1},"250329":{"r":[[13464,2],[8838,2],[8925,1]],"y":1},"250330":{"r":[[785,2],[2453,1],[3371,1]],"y":1},"250331":{"r":[[3356,2],[3357,2],[3372,1]],"y":1},"250332":{"r":[[3819,2],[4625,2],[3372,1]],"y":1},"250333":{"r":[[8836,2],[8831,1],[8925,1]],"y":1},"250334":{"r":[[3821,4],[3372,1]],"y":1},"250335":{"r":[[8838,3],[8925,1]],"y":1},"250336":{"r":[[13464,3],[13463,1],[8925,1]],"y":1},"250337":{"r":[[13463,3],[13465,2],[8925,1]],"y":1},"250338":{"r":[[13463,3],[13464,2],[8925,1]],"y":1},"250339":{"r":[[785,2],[3371,1]],"y":1},"250340":{"r":[[3356,3],[3371,1]],"y":1},"250341":{"r":[[8839,2],[8836,1],[8925,1]],"y":1},"250342":{"r":[[3356,4],[3372,1]],"y":1},"250343":{"r":[[13464,3],[8838,1],[8925,1]],"y":1},"250344":{"r":[[2449,2],[2447,1],[3371,1]],"y":1},"250345":{"r":[[3355,2],[785,1],[3371,1]],"y":1},"250346":{"r":[[3358,3],[3356,1],[3372,1]],"y":1},"250347":{"r":[[8836,2],[8831,2],[8925,1]],"y":1},"250348":{"r":[[13463,2],[8846,1],[8925,1]],"y":1},"250349":{"r":[[3355,3],[3821,1],[3372,1]],"y":1},"250350":{"r":[[8846,2],[8845,1],[8925,1]],"y":1},"250351":{"r":[[8846,2],[8839,1],[8925,1]],"y":1},"250353":{"r":[[3356,3],[3372,1]],"y":1},"250354":{"r":[[3358,3],[3372,1]],"y":1},"9144":{"r":[[8153,1],[8831,1],[8925,1]],"y":1},"12190":{"r":[[8831,3],[8925,1]],"y":1},"18253":{"r":[[10286,1],[13464,4],[13463,4],[18256,1]],"y":1},"20002":{"r":[[13463,2],[13464,1],[8925,1]],"y":1},"247240":{"r":[[3372,1],[2453,1],[730,1]],"y":1},"247241":{"r":[[3372,1],[3356,1],[730,1]],"y":1},"247242":{"r":[[8925,1],[8838,1],[730,1]],"y":1},"3384":{"r":[[785,3],[3355,1],[3371,1]],"y":1},"3823":{"r":[[3818,1],[3355,1],[3372,1]],"y":1},"4623":{"r":[[3858,1],[3821,1],[3372,1]],"y":1},"5634":{"r":[[6370,2],[3820,1],[3372,1]],"y":1},"5633":{"r":[[5637,1],[3356,1],[3372,1]],"y":1},"5631":{"r":[[5635,1],[2450,1],[3371,1]],"y":1},"6050":{"r":[[3819,1],[3821,1],[3372,1]],"y":1},"6051":{"r":[[2453,1],[2452,1],[3371,1]],"y":1},"6048":{"r":[[3369,1],[3356,1],[3372,1]],"y":1},"6372":{"r":[[2452,1],[6370,1],[3371,1]],"y":1},"8956":{"r":[[4625,1],[3821,1],[8925,1]],"y":1},"9030":{"r":[[7067,1],[3821,1],[8925,1]],"y":1},"9036":{"r":[[3358,1],[8831,1],[8925,1]],"y":1},"9172":{"r":[[8845,1],[8838,1],[8925,1]],"y":1},"13442":{"r":[[8846,2],[8925,1]],"y":1},"13462":{"r":[[13467,2],[13466,2],[8925,1]],"y":1},"13457":{"r":[[7068,1],[13463,1],[8925,1]],"y":1},"13456":{"r":[[7070,1],[13463,1],[8925,1]],"y":1},"13458":{"r":[[7067,1],[13463,1],[8925,1]],"y":1},"13461":{"r":[[11176,1],[13463,1],[8925,1]],"y":1},"13459":{"r":[[3824,1],[13463,1],[8925,1]],"y":1},"13460":{"r":[[7069,1],[13463,1],[8925,1]],"y":1},"3387":{"r":[[8839,2],[8845,1],[8925,1]],"y":1},"20008":{"r":[[13467,2],[13465,2],[10286,2],[8925,1]],"y":1},"250932":{"r":[[765,1],[2447,1],[3371,1]],"y":1},"250933":{"r":[[785,1],[765,2],[3371,1]],"y":1},"250934":{"r":[[3355,1],[3369,1],[3371,1]],"y":1},"250935":{"r":[[3356,2],[3818,1],[3372,1]],"y":1},"250936":{"r":[[3819,2],[3358,2],[3372,1]],"y":1},"250937":{"r":[[13463,2],[13465,1],[8925,1]],"y":1},"250938":{"r":[[2449,1],[765,1],[3371,1]],"y":1},"250939":{"r":[[2450,1],[2449,2],[3371,1]],"y":1},"250940":{"r":[[3818,2],[2450,2],[3372,1]],"y":1},"250941":{"r":[[4625,3],[3818,2],[3372,1]],"y":1},"250942":{"r":[[8839,3],[4625,2],[8925,1]],"y":1},"250944":{"r":[[785,2],[2453,1],[3371,1]],"y":1},"250945":{"r":[[3356,2],[3357,2],[3372,1]],"y":1},"250946":{"r":[[3819,2],[4625,2],[3372,1]],"y":1},"250947":{"r":[[8836,2],[8831,1],[8925,1]],"y":1},"250948":{"r":[[8838,2],[8836,1],[8925,1]],"y":1},"250949":{"r":[[13463,2],[8838,1],[8925,1]],"y":1},"250950":{"r":[[8846,3],[13466,2],[8925,1]],"y":1},"250951":{"r":[[8845,2],[3369,2],[8925,1]],"y":1},"250953":{"r":[[13465,2],[4625,2],[8925,1]],"y":1},"250954":{"r":[[4625,2],[3819,2],[8925,1]],"y":1},"250955":{"r":[[8846,2],[13466,2],[18256,1]],"y":1},"3828":{"r":[[3358,1],[3818,1],[3372,1]],"y":1},"5996":{"r":[[3820,1],[6370,2],[3371,1]],"y":1},"8827":{"r":[[6370,1],[3357,1],[3372,1]],"y":1},"9197":{"r":[[8831,3],[8925,1]],"y":1},"9233":{"r":[[8846,2],[8925,1]],"y":1},"10592":{"r":[[3821,1],[3818,1],[3372,1]],"y":1},"18294":{"r":[[7972,1],[8831,2],[8925,1]],"y":1},"250327":{"r":[[3818,2],[3821,2],[3372,1]],"y":1},"3824":{"r":[[3818,4],[3369,4],[3372,1]],"y":2},"3829":{"r":[[3358,4],[3819,2],[3372,1]],"y":2},"9210":{"r":[[8845,2],[4342,1],[8925,1]],"y":2},"249409":{"r":[[249399,2],[3371,1]],"y":1},"249430":{"r":[[249424,2],[3372,1]],"y":1},"249431":{"r":[[249274,2],[8925,1]],"y":1},"9149":{"r":[[3575,4],[9262,1],[8831,4],[4625,4]],"y":1},"13503":{"r":[[7078,8],[7076,8],[7082,8],[7080,8],[12803,8],[9262,2],[13468,4]],"y":1},"19931":{"r":[[12938,1],[19943,1],[12804,6],[13468,1]],"y":3},"13506":{"r":[[13423,30],[13465,10],[13468,1],[8925,1]],"y":1},"13510":{"r":[[8846,20],[13423,6],[13468,1],[8925,1]],"y":1},"13511":{"r":[[13463,20],[13467,6],[13468,1],[8925,1]],"y":1},"13512":{"r":[[13463,20],[13465,6],[13468,1],[8925,1]],"y":1},"13513":{"r":[[13467,20],[13465,6],[13468,1],[8925,1]],"y":1},"274273":{"r":[[248822,1],[248821,12],[13464,9],[18256,1]],"y":1},"274274":{"r":[[248822,1],[248821,18],[13465,6],[18256,1]],"y":1},"274275":{"r":[[248822,1],[248823,12],[13463,9],[18256,1]],"y":1},"274276":{"r":[[248822,1],[248823,18],[13467,6],[18256,1]],"y":1},"279956":{"r":[[2447,1],[3371,1]],"y":1},"279970":{"r":[[3372,1],[3356,1],[2452,1]],"y":1},"9061":{"r":[[4625,1],[9260,1],[3372,1]],"y":2},"2996":{"r":[[2589,2]],"y":1},"2997":{"r":[[2592,3]],"y":1},"4305":{"r":[[4306,4]],"y":1},"4339":{"r":[[4338,5]],"y":1},"14048":{"r":[[14047,5]],"y":1},"14342":{"r":[[14256,2]],"y":1},"2570":{"r":[[2996,1],[2320,1]],"y":1},"2580":{"r":[[2996,2],[2320,3]],"y":1},"2584":{"r":[[2997,1],[2321,1]],"y":1},"4311":{"r":[[2997,3],[2321,2],[5498,2]],"y":1},"4326":{"r":[[4305,4],[3827,1],[4291,1]],"y":1},"4327":{"r":[[4339,3],[4291,2],[3829,1],[4337,2]],"y":1},"5542":{"r":[[2997,3],[2321,2],[5498,1]],"y":1},"7053":{"r":[[4305,3],[6260,2],[2321,2]],"y":1},"7056":{"r":[[4305,5],[2604,2],[6371,2],[4291,1]],"y":1},"13860":{"r":[[14048,4],[14227,1],[14341,1]],"y":1},"14044":{"r":[[14048,5],[7078,1],[14341,1]],"y":1},"14103":{"r":[[14048,4],[3577,2],[14341,1]],"y":1},"14134":{"r":[[14048,6],[7078,4],[7077,4],[7068,4],[14341,1]],"y":1},"18413":{"r":[[14048,12],[12809,4],[12360,1],[14341,2]],"y":1},"22660":{"r":[[19726,1],[14342,2],[12803,4],[14227,4]],"y":1},"22658":{"r":[[22682,5],[14048,4],[7080,2],[14227,4]],"y":1},"2568":{"r":[[2996,1],[2320,1]],"y":1},"2572":{"r":[[2996,3],[2320,2],[2604,2]],"y":1},"2578":{"r":[[2996,4],[2318,1],[2321,1]],"y":1},"2582":{"r":[[2997,2],[2321,2],[2605,1]],"y":1},"2585":{"r":[[2997,4],[2321,3],[4340,1]],"y":1},"4324":{"r":[[4305,5],[6260,4]],"y":1},"5766":{"r":[[4305,2],[2321,2],[3182,2]],"y":1},"5770":{"r":[[4305,4],[2321,2],[3182,2]],"y":1},"6238":{"r":[[2996,3],[2320,1]],"y":1},"6241":{"r":[[2996,3],[2320,1],[2324,1]],"y":1},"6240":{"r":[[2996,3],[2320,1],[6260,1]],"y":1},"6239":{"r":[[2996,3],[2320,1],[2604,1]],"y":1},"6242":{"r":[[2996,4],[2320,2],[6260,2]],"y":1},"6263":{"r":[[2997,4],[2321,2],[6260,2]],"y":1},"6264":{"r":[[2997,5],[2321,3],[2604,3]],"y":1},"7051":{"r":[[4305,3],[7067,1],[2321,2]],"y":1},"7065":{"r":[[4305,5],[2605,2],[4291,1]],"y":1},"7058":{"r":[[4305,4],[2604,2],[2321,2]],"y":1},"7063":{"r":[[4305,8],[7068,4],[3827,2],[2604,4],[4291,1]],"y":1},"9998":{"r":[[4339,2],[4291,3]],"y":1},"10001":{"r":[[4339,3],[8343,1]],"y":1},"10004":{"r":[[4339,3],[10285,2],[8343,1]],"y":1},"10007":{"r":[[4339,3],[2604,2],[8343,1]],"y":1},"10042":{"r":[[4339,5],[7077,2],[8343,2]],"y":1},"10021":{"r":[[4339,6],[8153,6],[10286,2],[8343,2]],"y":1},"13869":{"r":[[14048,5],[7079,2],[14341,1]],"y":1},"13868":{"r":[[14048,5],[7079,2],[14341,1]],"y":1},"13858":{"r":[[14048,5],[14227,1],[14341,1]],"y":1},"13857":{"r":[[14048,5],[14227,1],[14341,1]],"y":1},"14042":{"r":[[14048,5],[7077,3],[14341,1]],"y":1},"14100":{"r":[[14048,5],[3577,2],[14341,1]],"y":1},"14141":{"r":[[14048,6],[9210,4],[14227,1],[14341,1]],"y":1},"14136":{"r":[[14048,10],[14256,12],[12808,4],[7080,4],[14341,1]],"y":1},"14128":{"r":[[14048,8],[11176,2],[14341,1]],"y":1},"14138":{"r":[[14048,6],[14342,4],[14341,1]],"y":1},"14106":{"r":[[14048,8],[14256,8],[12662,4],[14341,2]],"y":1},"18486":{"r":[[14048,6],[14342,4],[13926,2],[14341,2]],"y":1},"19156":{"r":[[14342,10],[17010,2],[17011,3],[7078,6],[14227,4]],"y":1},"19682":{"r":[[14342,3],[19726,5],[12804,4],[14048,4],[14227,2]],"y":1},"22652":{"r":[[22682,7],[14048,8],[7080,6],[14227,8]],"y":1},"22756":{"r":[[14048,4],[19726,2],[12803,2],[14227,2]],"y":1},"254121":{"r":[[14048,8],[7076,1],[14341,1]],"y":1},"277010":{"r":[[2996,5],[2320,2]],"y":1},"277034":{"r":[[2996,5],[2320,2]],"y":1},"34087":{"r":[[14048,4],[2997,1],[2605,2],[14341,1]],"y":1},"34085":{"r":[[14048,4],[2997,1],[2604,2],[14341,1]],"y":1},"2569":{"r":[[2996,3],[2320,1],[2318,1]],"y":1},"2583":{"r":[[2997,4],[2321,2],[2318,2]],"y":1},"4312":{"r":[[2996,5],[2318,2],[2321,1]],"y":1},"4313":{"r":[[2997,4],[2318,2],[2321,1],[2604,2]],"y":1},"4320":{"r":[[4305,2],[2319,4],[3182,4],[5500,1]],"y":1},"4321":{"r":[[4305,3],[3182,1],[2321,2]],"y":1},"4325":{"r":[[4305,4],[4291,1],[4337,2]],"y":1},"10046":{"r":[[2996,2],[2318,1],[2320,1]],"y":1},"10026":{"r":[[4339,3],[8343,2],[4304,2]],"y":1},"10031":{"r":[[4339,6],[10285,6],[8343,3],[4304,2]],"y":1},"10044":{"r":[[4339,5],[7077,1],[8343,3],[4304,2]],"y":1},"10039":{"r":[[4339,6],[7079,6],[8343,3],[4304,2]],"y":1},"13864":{"r":[[14048,4],[14227,2],[8170,4],[14341,1]],"y":1},"14108":{"r":[[14048,6],[14256,4],[8170,4],[14341,1]],"y":1},"15802":{"r":[[14048,6],[14342,4],[7971,2],[14341,1]],"y":1},"19056":{"r":[[14048,6],[12810,4],[13926,2],[12809,2],[14227,2]],"y":1},"19684":{"r":[[14342,3],[19726,3],[12810,4],[14048,4],[14227,4]],"y":1},"20537":{"r":[[14048,4],[20520,6],[14256,4],[12810,2],[14227,2]],"y":1},"254013":{"r":[[4305,4],[7067,1],[2321,2],[4234,2]],"y":1},"254093":{"r":[[14048,4],[7076,2],[8170,2],[14341,1]],"y":1},"275606":{"r":[[14048,5],[14343,1],[7082,3],[14341,6]],"y":1},"275609":{"r":[[14048,5],[14343,1],[7080,3],[14341,6]],"y":1},"277015":{"r":[[2996,4],[2320,3]],"y":1},"277039":{"r":[[2996,4],[2320,3]],"y":1},"2575":{"r":[[2996,2],[2320,1],[2604,1]],"y":1},"2576":{"r":[[2996,1],[2320,1],[2324,1]],"y":1},"2577":{"r":[[2996,2],[2320,1],[6260,1]],"y":1},"2579":{"r":[[2996,3],[2321,1],[2605,1]],"y":1},"2587":{"r":[[2997,2],[2321,1],[4340,1]],"y":1},"4330":{"r":[[2997,3],[2604,2],[2321,1]],"y":1},"4332":{"r":[[4305,1],[4341,1],[2321,1]],"y":1},"4333":{"r":[[4305,2],[4340,2],[2321,1]],"y":1},"4334":{"r":[[4305,3],[2324,2],[2321,1]],"y":1},"4335":{"r":[[4305,4],[4342,1],[4291,1]],"y":1},"4336":{"r":[[4305,5],[2325,1],[4291,1]],"y":1},"4344":{"r":[[2996,1],[2320,1]],"y":1},"6384":{"r":[[2997,4],[6260,2],[4340,1],[2321,1]],"y":1},"6385":{"r":[[2997,4],[2605,2],[4340,1],[2321,1]],"y":1},"6796":{"r":[[4305,3],[2604,2],[4291,1]],"y":1},"6795":{"r":[[4305,3],[2324,2],[4291,1]],"y":1},"10056":{"r":[[4339,1],[6261,1],[8343,1]],"y":1},"10052":{"r":[[4339,2],[6261,2],[8343,1]],"y":1},"10054":{"r":[[4339,2],[4342,2],[8343,2]],"y":1},"10055":{"r":[[4339,3],[10290,1],[8343,1]],"y":1},"17723":{"r":[[4305,5],[2605,4],[4291,1]],"y":1},"4307":{"r":[[2996,2],[2320,1]],"y":1},"4310":{"r":[[2997,3],[2321,1]],"y":1},"4318":{"r":[[2997,4],[2321,3],[3383,1]],"y":1},"4319":{"r":[[4305,3],[4234,2],[6260,2],[2321,2]],"y":1},"4331":{"r":[[2997,4],[5500,1],[2321,4],[2324,2]],"y":1},"7047":{"r":[[4305,3],[4234,2],[6048,2],[2321,2]],"y":1},"7049":{"r":[[4305,3],[4234,2],[929,4],[2321,1]],"y":1},"7064":{"r":[[4305,6],[7068,2],[6371,2],[4304,2],[2604,4],[4291,2]],"y":1},"10003":{"r":[[4339,2],[8343,2]],"y":1},"10011":{"r":[[4339,3],[7079,2],[8343,2]],"y":1},"10018":{"r":[[4339,3],[2604,2],[8343,2]],"y":1},"10019":{"r":[[4339,4],[8153,4],[10286,2],[8343,2]],"y":1},"10023":{"r":[[4339,5],[10285,5],[8343,2]],"y":1},"13870":{"r":[[14048,3],[7080,1],[14341,1]],"y":1},"14043":{"r":[[14048,4],[7077,3],[14341,1]],"y":1},"14101":{"r":[[14048,4],[3577,2],[14341,1]],"y":1},"14142":{"r":[[14048,4],[9210,2],[14227,1],[14341,1]],"y":1},"13863":{"r":[[14048,4],[8170,4],[14341,1]],"y":1},"14146":{"r":[[14048,10],[14342,8],[9210,8],[13926,4],[12364,4],[12810,6],[14341,2],[249431,10]],"y":1},"16979":{"r":[[14048,8],[17010,6],[7078,4],[12810,2],[14341,2]],"y":1},"18407":{"r":[[14048,12],[14256,20],[12662,6],[12808,8],[14341,2]],"y":1},"18408":{"r":[[14048,12],[7078,10],[7910,2],[14341,2]],"y":1},"18409":{"r":[[14048,12],[14342,6],[13926,2],[14341,2]],"y":1},"22654":{"r":[[22682,5],[14048,4],[7080,4],[14227,4]],"y":1},"254017":{"r":[[4305,5],[7067,2],[4291,2]],"y":1},"254021":{"r":[[4339,6],[8343,4],[249430,2],[249409,1],[3577,4]],"y":1},"254075":{"r":[[14048,6],[7076,1],[14341,1]],"y":1},"275604":{"r":[[14048,4],[14343,1],[7082,3],[14341,6]],"y":1},"275607":{"r":[[14048,4],[14343,1],[7080,3],[14341,6]],"y":1},"277012":{"r":[[2996,4],[2320,4]],"y":1},"277036":{"r":[[2996,4],[2320,4]],"y":1},"4308":{"r":[[2996,3],[2320,2],[2605,1]],"y":1},"18263":{"r":[[14342,6],[17010,8],[7078,2],[12810,6],[14341,4]],"y":1},"22655":{"r":[[22682,4],[14048,2],[7080,2],[14227,4]],"y":1},"210781":{"r":[[2997,6],[814,2],[2321,2]],"y":1},"254019":{"r":[[4305,4],[7067,1],[4291,1]],"y":1},"254123":{"r":[[14048,5],[14227,1],[14341,1]],"y":1},"254131":{"r":[[14048,5],[7076,1],[14341,1]],"y":1},"277011":{"r":[[2996,3],[2320,3]],"y":1},"277035":{"r":[[2996,3],[2320,3]],"y":1},"4309":{"r":[[2996,4],[2321,2]],"y":1},"4316":{"r":[[2997,5],[2321,4]],"y":1},"4317":{"r":[[2997,6],[5500,1],[2321,3]],"y":1},"4343":{"r":[[2996,2],[2320,1]],"y":1},"7046":{"r":[[4305,4],[6260,2],[2321,3]],"y":1},"7062":{"r":[[4305,4],[2604,2],[4291,2]],"y":1},"10045":{"r":[[2996,1],[2320,1]],"y":1},"10047":{"r":[[2996,4],[2321,1]],"y":1},"10048":{"r":[[2997,5],[2604,3],[2321,1]],"y":1},"9999":{"r":[[4339,2],[4291,3]],"y":1},"10002":{"r":[[4339,3],[10285,2],[8343,1]],"y":1},"10009":{"r":[[4339,3],[2604,2],[8343,1]],"y":1},"10010":{"r":[[4339,4],[7079,2],[8343,2]],"y":1},"14107":{"r":[[14048,5],[14256,4],[14341,1]],"y":1},"14132":{"r":[[14048,6],[11176,1],[14341,1]],"y":1},"13871":{"r":[[14048,6],[7080,1],[14341,1]],"y":1},"14045":{"r":[[14048,6],[7078,1],[14341,1]],"y":1},"13865":{"r":[[14048,6],[14227,2],[14341,1]],"y":1},"14104":{"r":[[14048,6],[3577,4],[14227,1],[14341,1]],"y":1},"14137":{"r":[[14048,6],[14342,4],[14341,1]],"y":1},"14144":{"r":[[14048,6],[9210,4],[14341,1]],"y":1},"19165":{"r":[[14342,8],[17010,5],[17011,3],[7078,10],[14227,4]],"y":1},"19683":{"r":[[14342,4],[19726,4],[12804,4],[14048,4],[14227,2]],"y":1},"20538":{"r":[[14048,6],[20520,8],[14256,6],[14227,2]],"y":1},"253999":{"r":[[4305,4],[7067,1],[2321,2]],"y":1},"254125":{"r":[[14048,6],[7076,2],[14341,1]],"y":1},"277014":{"r":[[2996,5],[2320,2]],"y":1},"277038":{"r":[[2996,5],[2320,2]],"y":1},"4314":{"r":[[2997,3],[2321,2]],"y":1},"4315":{"r":[[2997,6],[2319,2],[2321,2]],"y":1},"7057":{"r":[[4305,5],[4291,2]],"y":1},"7059":{"r":[[4305,5],[6371,2],[2604,2],[4291,2]],"y":1},"7060":{"r":[[4305,6],[7072,2],[6260,2],[4291,2]],"y":1},"10027":{"r":[[4339,3],[8343,2]],"y":1},"10028":{"r":[[4339,5],[10285,4],[8343,2]],"y":1},"10029":{"r":[[4339,4],[2604,2],[8343,3]],"y":1},"10038":{"r":[[4339,5],[7079,6],[8343,3]],"y":1},"14139":{"r":[[14048,5],[14342,5],[14341,1]],"y":1},"13867":{"r":[[14048,7],[14227,2],[8170,4],[14341,1]],"y":1},"14112":{"r":[[14048,7],[14256,6],[12662,4],[8170,4],[14341,2]],"y":1},"16980":{"r":[[14048,12],[17010,4],[17011,4],[12810,6],[14341,2]],"y":1},"19050":{"r":[[14342,5],[7076,5],[12803,5],[14227,2]],"y":1},"19059":{"r":[[14342,5],[12809,2],[14227,2]],"y":1},"22758":{"r":[[14048,2],[12803,4],[14227,2]],"y":1},"254033":{"r":[[4305,6],[7067,2],[4291,3]],"y":1},"254119":{"r":[[14048,6],[7076,1],[14341,1]],"y":1},"277047":{"r":[[4305,5],[11134,1],[8343,1],[2324,6]],"y":1},"277055":{"r":[[4305,5],[11134,1],[8343,1],[6260,3]],"y":1},"4322":{"r":[[4305,3],[2321,2],[4337,2]],"y":1},"4323":{"r":[[4305,4],[4291,1],[3824,1]],"y":1},"7048":{"r":[[4305,2],[6260,2],[2321,1]],"y":1},"7050":{"r":[[4305,3],[2321,2]],"y":1},"10008":{"r":[[4339,1],[2324,1],[8343,1]],"y":1},"10024":{"r":[[4339,3],[8343,2]],"y":1},"10030":{"r":[[4339,3],[4589,6],[8343,2]],"y":1},"10032":{"r":[[4339,4],[7079,4],[8343,2]],"y":1},"10033":{"r":[[4339,4],[2604,2],[8343,2]],"y":1},"10025":{"r":[[4339,2],[10285,8],[8343,2]],"y":1},"10041":{"r":[[4339,8],[8153,4],[10286,2],[8343,3],[6037,1],[1529,1]],"y":1},"14111":{"r":[[14048,5],[14256,4],[14341,1]],"y":1},"13866":{"r":[[14048,4],[14227,2],[14341,1]],"y":1},"14130":{"r":[[14048,6],[11176,4],[7910,1],[14341,1]],"y":1},"14140":{"r":[[14048,4],[14342,6],[12800,1],[12810,2],[14341,2]],"y":1},"22757":{"r":[[14048,4],[14342,2],[12803,2],[14227,2]],"y":1},"254015":{"r":[[4305,4],[7067,2],[2321,2]],"y":1},"254137":{"r":[[14048,6],[7076,3],[14341,1]],"y":1},"277046":{"r":[[4305,7],[11134,2],[8343,1],[2324,8]],"y":1},"277054":{"r":[[4305,7],[11134,2],[8343,1],[6260,4]],"y":1},"4328":{"r":[[4305,4],[4337,2],[7071,1]],"y":1},"4329":{"r":[[4339,4],[4234,4],[3864,1],[7071,1],[4291,1]],"y":1},"7026":{"r":[[2996,1],[2320,1]],"y":1},"7052":{"r":[[4305,4],[7070,1],[6260,2],[2321,2],[7071,1]],"y":1},"7055":{"r":[[4305,4],[7071,1],[2604,2],[4291,1]],"y":1},"7061":{"r":[[4305,5],[7067,4],[4234,4],[7071,1],[4291,2]],"y":1},"13856":{"r":[[14048,3],[14341,1]],"y":1},"14143":{"r":[[14048,3],[9210,2],[14227,1],[14341,1]],"y":1},"18405":{"r":[[14048,16],[9210,8],[14342,8],[7080,10],[7078,10],[14344,4],[14341,6],[249431,10]],"y":1},"19047":{"r":[[14048,8],[7076,3],[12803,3],[14227,2]],"y":1},"20539":{"r":[[14048,2],[20520,6],[14256,2],[12810,2],[14227,2]],"y":1},"215366":{"r":[[4305,3],[1210,1],[2321,1],[4340,1]],"y":1},"254073":{"r":[[14048,4],[9210,1],[14227,1],[14341,1]],"y":1},"254077":{"r":[[14048,4],[7076,2],[14341,1]],"y":1},"275605":{"r":[[14048,6],[14343,1],[7082,3],[14341,6]],"y":1},"275608":{"r":[[14048,6],[14343,1],[7080,3],[14341,6]],"y":1},"277013":{"r":[[2996,3],[2320,3]],"y":1},"277037":{"r":[[2996,3],[2320,3]],"y":1},"4241":{"r":[[2997,5],[2605,1],[2321,1]],"y":1},"4238":{"r":[[2996,3],[2320,3]],"y":1},"4240":{"r":[[2997,3],[2321,1]],"y":1},"4245":{"r":[[4305,3],[4234,2],[2321,3]],"y":1},"5762":{"r":[[2996,4],[2321,1],[2604,1]],"y":1},"5763":{"r":[[2997,5],[2604,1],[2321,1]],"y":1},"5764":{"r":[[4305,5],[4234,3],[2321,3],[2605,1]],"y":1},"5765":{"r":[[4305,6],[2325,1],[2321,4]],"y":1},"10050":{"r":[[4339,4],[4291,2]],"y":1},"10051":{"r":[[4339,5],[2604,2],[8343,2]],"y":1},"14046":{"r":[[14048,5],[8170,2],[14341,1]],"y":1},"14155":{"r":[[14048,4],[14342,1],[14341,1],[249431,10],[249430,2],[249409,4]],"y":1},"14156":{"r":[[14048,8],[14342,12],[14344,2],[249429,5],[249428,5],[249431,8],[14341,2]],"y":1},"6786":{"r":[[2996,2],[2320,1],[6260,1],[2324,1]],"y":1},"6787":{"r":[[2997,3],[2324,4],[2321,1]],"y":1},"10053":{"r":[[4339,3],[2325,1],[8343,1],[2324,1]],"y":1},"10034":{"r":[[4339,4],[8343,2]],"y":1},"10035":{"r":[[4339,4],[8343,3]],"y":1},"10040":{"r":[[4339,5],[8343,3]],"y":1},"10036":{"r":[[4339,5],[8343,3]],"y":1},"21154":{"r":[[14048,4],[4625,2],[2604,2],[14341,1]],"y":1},"21542":{"r":[[14048,4],[4625,2],[2604,2],[14341,1]],"y":1},"18258":{"r":[[14048,2],[8170,4],[18240,1],[14341,1]],"y":1},"21340":{"r":[[14048,6],[8170,4],[7972,2],[14341,1]],"y":1},"21341":{"r":[[14256,12],[12810,6],[20520,2],[14227,4]],"y":1},"21342":{"r":[[14256,20],[17012,16],[19726,8],[7078,4],[14227,4]],"y":1},"22246":{"r":[[4339,4],[11137,4],[8343,2]],"y":1},"22248":{"r":[[14048,5],[16203,2],[14341,2]],"y":1},"22249":{"r":[[14048,6],[14344,4],[12810,4],[14227,4]],"y":1},"22251":{"r":[[14048,5],[8831,10],[11040,8],[14341,2]],"y":1},"22252":{"r":[[14048,6],[14342,2],[13468,1],[14227,4]],"y":1},"253664":{"r":[[2996,6],[2320,6]],"y":1},"253667":{"r":[[2997,3],[2321,1],[249409,1]],"y":1},"253973":{"r":[[4305,3],[4234,2],[2321,3],[249409,3]],"y":1},"254035":{"r":[[4339,2],[8343,2],[249430,1],[249409,1]],"y":1},"254079":{"r":[[14048,4],[8170,2],[14341,1],[249431,1]],"y":1},"254133":{"r":[[14048,4],[14342,1],[14341,1],[249431,10],[249430,1],[249409,1]],"y":1},"254139":{"r":[[14048,8],[14342,4],[14344,2],[249427,5],[14341,2],[249428,5],[249429,5]],"y":1},"11287":{"r":[[4470,1],[10938,1]],"y":1},"11288":{"r":[[4470,1],[10938,2]],"y":1},"11289":{"r":[[11291,1],[11134,1]],"y":1},"249144":{"r":[[11174,1],[11176,1],[11291,1]],"y":1},"249234":{"r":[[11174,2],[11137,1],[11291,1]],"y":1},"249232":{"r":[[16202,1],[11176,1],[11291,1]],"y":1},"12810":{"r":[[8170,1],[16202,1]],"y":1},"12655":{"r":[[12359,1],[11176,3]],"y":1},"20744":{"r":[[10940,1],[17034,1],[3371,1]],"y":1},"20745":{"r":[[11083,1],[17034,2],[3372,1]],"y":1},"20746":{"r":[[11137,1],[17035,2],[3372,1]],"y":1},"20747":{"r":[[11176,1],[8831,1],[8925,1]],"y":1},"20750":{"r":[[16204,3],[4625,2],[8925,1]],"y":1},"20749":{"r":[[14344,2],[4625,3],[18256,1]],"y":1},"20748":{"r":[[14344,2],[8831,3],[18256,1]],"y":1},"247789":{"r":[[4470,1],[247786,1]],"y":1},"217287":{"r":[[11291,1],[11134,1],[11137,1]],"y":1}};
    var RI = {"1378":2454,"1382":2458,"1814":3383,"1817":3386,"1819":3388,"1820":3389,"1821":3390,"1822":3391,"1832":3382,"1833":2457,"1933":3825,"1934":3826,"4178":5997,"4396":6373,"4570":6662,"5997":8949,"5998":8951,"6009":9155,"6011":9179,"6012":9088,"6013":9187,"6015":9206,"6017":9264,"6018":9224,"9939":13445,"9940":13447,"9942":13453,"9952":13452,"9954":13454,"12137":17708,"12892":20007,"12895":20004,"13417":21546,"54190":246948,"54210":247754,"54211":247755,"54535":250328,"54536":250329,"54537":250330,"54538":250331,"54539":250332,"54540":250333,"54541":250334,"54542":250335,"54543":250336,"54544":250337,"54545":250338,"54546":250339,"54547":250340,"54548":250341,"54549":250342,"54550":250343,"54551":250344,"54552":250345,"54553":250346,"54554":250347,"54555":250348,"54556":250349,"54557":250350,"54558":250351,"54559":250353,"54560":250354,"1379":2455,"1380":2456,"1816":3385,"1935":3827,"2907":4596,"6000":6149,"6006":9144,"8596":12190,"9938":13443,"9961":13444,"12299":18253,"12893":20002,"52729":241650,"54197":247239,"54198":247240,"54199":247241,"54200":247242,"1383":2459,"1815":3384,"1931":3823,"2909":4623,"4004":5634,"4006":5633,"4007":5631,"4209":6049,"4210":6050,"4211":6051,"4212":6052,"4213":6048,"4395":6372,"5999":8956,"6001":9030,"6002":9036,"6010":9172,"9937":13442,"9951":13455,"9953":13462,"9955":13457,"9956":13456,"9957":13458,"9958":13461,"9959":13459,"9960":13460,"11316":3387,"12894":20008,"54655":250932,"54656":250933,"54657":250934,"54658":250935,"54659":250936,"54660":250937,"54661":250938,"54662":250939,"54663":250940,"54664":250941,"54665":250942,"54666":250943,"54667":250944,"54668":250945,"54669":250946,"54670":250947,"54671":250948,"54672":250949,"54673":250950,"54674":250951,"54676":250953,"54677":250954,"54678":250955,"1384":2460,"1936":3828,"4176":5996,"5996":8827,"6008":9154,"6014":9197,"6019":9233,"6848":10592,"12322":18294,"54533":250326,"54534":250327,"1932":3824,"1937":3829,"4393":6370,"4394":6371,"6004":9061,"6016":9210,"9936":13423,"12216":17967,"54453":249409,"54454":249430,"54455":249431,"54456":249410,"6007":9149,"9976":13503,"12876":19931,"6020":3577,"6021":6037,"9943":7078,"9944":7080,"9945":12803,"9946":7076,"9947":7080,"9948":7082,"9949":12808,"9950":7076,"13146":7068,"9840":12360,"59405":251290,"9977":13506,"9978":13510,"9979":13511,"9980":13512,"9981":13513,"58410":274273,"58411":274274,"58412":274275,"58413":274276,"49255":210708,"49863":213372,"49876":215162,"50023":217398,"50555":221024,"50600":221313,"51070":222952,"51674":233966,"51675":233965,"51676":233964,"51677":233962,"51678":233967,"51679":233968,"51680":233969,"51681":233977,"52646":279956,"57006":279970,"57031":279990,"1838":1251,"1839":2581,"1840":3530,"1841":3531,"4414":6450,"4415":6451,"5767":8544,"5768":8545,"10488":14529,"10489":14530,"14274":23684,"51728":232433,"4417":6452,"4418":6453,"12716":19440,"55741":255722,"55742":255721,"55743":255720,"55744":255719,"55745":255718,"55746":255717,"55747":255716,"55748":255715,"52641":279968,"57024":279940,"57036":279951,"54191":118,"54192":858,"54193":929,"54194":1710,"54195":3928,"54196":13446,"2359":2996,"2370":2997,"2376":4305,"2377":4339,"10396":14048,"10487":14342,"2360":2570,"2367":2580,"2371":2584,"2382":4311,"2397":4326,"2398":4327,"3973":5542,"4870":7053,"4871":7056,"10404":13860,"10413":14044,"10417":14103,"10419":14134,"12344":18413,"13909":22660,"13910":22658,"2361":2568,"2362":2572,"2368":2578,"2372":2582,"2374":2585,"2395":4324,"4021":5766,"4022":5770,"4302":6238,"4303":6241,"4304":6240,"4305":6239,"4306":6242,"4308":6263,"4311":6264,"4852":7051,"4869":7065,"4872":7058,"4877":7063,"6580":9998,"6582":10001,"6585":10004,"6586":10007,"6600":10042,"6601":10021,"10398":13869,"10399":13868,"10400":13858,"10402":13857,"10403":14042,"10410":14100,"10411":14141,"10423":14136,"10432":14128,"10433":14138,"10437":14106,"12349":18486,"12692":19156,"12818":19682,"13912":22652,"13952":22756,"55541":254121,"58751":277010,"58757":277034,"59524":34087,"59525":34085,"2363":2569,"2373":2583,"2383":4312,"2384":4313,"2391":4320,"2392":4321,"2396":4325,"6577":10046,"6604":10026,"6613":10031,"6619":10044,"6621":10039,"10420":13864,"10424":14108,"10957":15802,"12689":19056,"12816":19684,"13074":20537,"55487":254013,"55527":254093,"58571":275606,"58574":275609,"58756":277015,"58762":277039,"2364":2575,"2365":2576,"2366":2577,"2369":2579,"2375":2587,"2401":4330,"2403":4332,"2404":4333,"2405":4334,"2406":4335,"2407":4336,"2409":4344,"4408":6384,"4409":6385,"4714":6796,"4715":6795,"6589":10056,"6592":10052,"6606":10054,"6611":10055,"12141":17723,"2378":4307,"2381":4310,"2389":4318,"2390":4319,"2402":4331,"4867":7047,"4868":7049,"4878":7064,"6584":10003,"6591":10011,"6597":10018,"6598":10019,"6602":10023,"10406":13870,"10407":14043,"10408":14101,"10409":14142,"10412":13863,"10440":14146,"11857":16979,"12341":18407,"12342":18408,"12343":18409,"13911":22654,"55489":254017,"55491":254021,"55518":254075,"58569":275604,"58572":275607,"58753":277012,"58759":277036,"2379":4308,"12303":18263,"13913":22655,"49305":210781,"55490":254019,"55542":254123,"55546":254131,"58752":277011,"58758":277035,"2380":4309,"2387":4316,"2388":4317,"2408":4343,"4849":7046,"4876":7062,"6576":10045,"6578":10047,"6579":10048,"6581":9999,"6583":10002,"6588":10009,"6590":10010,"10416":14107,"10418":14132,"10421":13871,"10422":14045,"10425":13865,"10426":14104,"10427":14137,"10428":14144,"12693":19165,"12817":19683,"13075":20538,"55480":253999,"55543":254125,"58755":277014,"58761":277038,"2385":4314,"2386":4315,"4856":7057,"4873":7059,"4874":7060,"6605":10027,"6607":10028,"6609":10029,"6618":10038,"10434":14139,"10435":13867,"10439":14112,"11856":16980,"12690":19050,"12691":19059,"13951":22758,"55497":254033,"55540":254119,"58764":277047,"58766":277055,"2393":4322,"2394":4323,"4850":7048,"4851":7050,"6587":10008,"6603":10024,"6612":10030,"6614":10032,"6615":10033,"6617":10025,"6623":10041,"10429":14111,"10430":13866,"10436":14130,"10438":14140,"13950":22757,"55488":254015,"55549":254137,"58763":277046,"58765":277054,"2399":4328,"2400":4329,"4848":7026,"4853":7052,"4855":7055,"4875":7061,"10397":13856,"10405":14143,"12340":18405,"12688":19047,"13073":20539,"49819":215366,"55517":254073,"55519":254077,"58570":275605,"58573":275608,"58754":277013,"58760":277037,"4000":4241,"4001":4238,"4002":4240,"4003":4245,"4019":5762,"4020":5763,"4023":5764,"4024":5765,"6596":10050,"6610":10051,"10401":14046,"10431":14155,"10441":14156,"4708":6786,"4709":6787,"6608":10053,"6616":10034,"6620":10035,"6622":10040,"6624":10036,"13422":21154,"13423":21542,"12325":18258,"13397":21340,"13398":21341,"13399":21342,"13811":22246,"13812":22248,"13813":22249,"13814":22251,"13815":22252,"55366":253664,"55367":253667,"55467":253973,"55498":254035,"55520":254079,"55547":254133,"55550":254139,"7999":11287,"8000":11288,"8001":11289,"54413":249144,"54430":249234,"54433":249232,"9597":12810,"9598":12655,"13137":20744,"13138":20745,"13139":20746,"13140":20747,"13141":20750,"13142":20749,"13143":20748,"54214":247789,"8002":217287};
    var RCP = {"54210":["Minor Arcane Elixir",247754,1,[[2447,1],[3371,1]]],"54211":["Elixir of Minor Force",247755,1,[[765,1],[3371,1]]],"4178":["Elixir of Minor Defense",5997,1,[[765,1],[2447,1],[3371,1]]],"1379":["Minor Mana Potion",2455,1,[[785,1],[2447,1],[3371,1]]],"1382":["Elixir of Minor Fortitude",2458,1,[[2449,2],[2447,1],[3371,1]]],"1814":["Elixir of Wisdom",3383,1,[[785,1],[2450,2],[3371,1]]],"1816":["Lesser Mana Potion",3385,1,[[785,1],[3820,1],[3371,1]]],"4394":["Fire Oil",6371,2,[[6359,2],[3371,1]]],"4396":["Elixir of Fire Power",6373,1,[[6371,2],[3356,1],[3372,1]]],"1935":["Mana Potion",3827,1,[[3820,1],[3356,1],[3372,1]]],"1933":["Elixir of Lesser Fortitude",3825,1,[[3355,1],[3821,1],[3372,1]]],"5998":["Elixir of Defense",8951,1,[[3355,1],[3821,1],[3372,1]]],"4212":["Nature Protection Potion",6052,1,[[3357,1],[3820,1],[3372,1]]],"6000":["Greater Mana Potion",6149,1,[[3358,1],[3821,1],[3372,1]]],"6008":["Draught of Detect Undead",9154,1,[[8836,1],[8925,1]]],"9938":["Superior Mana Potion",13443,1,[[8838,1],[8839,1],[8925,1]]],"9939":["Elixir of Greater Defense",13445,1,[[13423,2],[8838,1],[8925,1]]],"6017":["Elixir of Shadow Power",9264,1,[[8845,2],[8925,1]]],"54666":["Major Frenzy Potion",250943,1,[[13466,2],[8839,2],[8925,1]]],"1838":["Linen Bandage",1251,1,[[2589,1]]],"54191":["Minor Healing Potion",118,1,[[3371,1],[2678,1],[2447,1]]],"1839":["Heavy Linen Bandage",2581,1,[[2589,2]]],"1840":["Wool Bandage",3530,1,[[2592,1]]],"1841":["Heavy Wool Bandage",3531,1,[[2592,2]]],"4414":["Silk Bandage",6450,1,[[4306,1]]],"4415":["Heavy Silk Bandage",6451,1,[[4306,2]]],"5767":["Mageweave Bandage",8544,1,[[4338,1]]],"54195":["Superior Healing Potion",3928,1,[[8925,1],[3713,1],[8838,1]]],"5768":["Heavy Mageweave Bandage",8545,1,[[4338,2]]],"10488":["Runecloth Bandage",14529,1,[[14047,1]]],"54196":["Major Healing Potion",13446,1,[[8925,1],[3713,3],[13464,1]]],"1537":["Roasted Boar Meat",2681,1,[[769,1]]],"1538":["Coyote Steak",2684,1,[[2673,1]]],"3931":["Dig Rat Stew",5478,2,[[5051,1]]],"3963":["Goblin Deviled Clams",5527,1,[[5504,1],[2692,1]]],"4392":["Rockscale Cod",4594,1,[[6362,1]]],"58469":["Plain Ol' Paletusk",274976,1,[[769,2],[2678,1]]],"11873":["Mithril Headed Trout",8364,1,[[8365,1]]],"10244":["Spotted Yellowtail",6887,1,[[4603,1]]],"10249":["Poached Sunscale Salmon",13932,1,[[13760,1]]],"12304":["Runn Tum Tuber Surprise",18254,1,[[18255,1],[3713,1]]],"1631":["Rough Sharpening Stone",2862,1,[[2835,1]]],"1856":["Rough Grinding Stone",3470,1,[[2835,2]]],"1861":["Coarse Grinding Stone",3478,1,[[2836,2]]],"1858":["Runed Copper Gauntlets",3472,1,[[2840,8],[3470,2]]],"1637":["Runed Copper Belt",2857,1,[[2840,10]]],"4390":["Silver Rod",6338,1,[[2842,1],[3470,2]]],"1639":["Rough Bronze Leggings",2865,1,[[2841,6]]],"1642":["Patterned Bronze Bracers",2868,1,[[2841,5],[3478,2]]],"5339":["Bronze Warhammer",7956,1,[[2841,8],[3466,1],[2319,1]]],"1993":["Green Iron Bracers",3835,1,[[3575,6],[2605,1]]],"4206":["Golden Scale Bracers",6040,1,[[3859,5],[3486,2]]],"5316":["Heavy Mithril Gauntlet",7919,1,[[3860,6],[4338,4]]],"5315":["Heavy Mithril Shoulder",7918,1,[[3860,8],[4234,6]]],"5319":["Steel Plate Helm",7922,1,[[3859,14],[7966,1]]],"5330":["Mithril Spurs",7969,1,[[3860,4],[7966,3]]],"5325":["Ornate Mithril Shoulders",7928,1,[[3860,12],[6037,1],[4304,6]]],"5329":["Mithril Coif",7931,1,[[3860,10],[4338,6]]],"54755":["Shining Mithril Helm",250543,1,[[3860,8],[6037,9],[3486,2],[7075,1]]],"5350":["Blight",7959,1,[[3860,28],[7972,10],[6037,10],[7966,6],[4304,6]]],"9166":["Imperial Plate Bracers",12425,1,[[12359,20],[7910,1]]],"54825":["Thorium Greatmace",250613,1,[[12359,18],[251291,4],[7076,4],[249726,10],[12644,2]]],"9441":["Huge Thorium Battleaxe",12775,1,[[12359,40],[12644,6],[8170,6]]],"1708":["Light Leather",2318,1,[[2934,3]]],"2195":["Cured Light Hide",4231,1,[[783,1],[4289,1]]],"2164":["Embossed Leather Gloves",4239,1,[[2318,3],[2320,2]]],"11756":["Medium Leather",2319,1,[[2318,4]]],"2196":["Cured Medium Hide",4233,1,[[4232,1],[4289,1]]],"2172":["Fine Leather Belt",4246,1,[[2318,6],[2320,2]]],"4993":["Light Leather Pants",7282,1,[[2318,10],[4231,1],[2321,1]]],"2175":["Dark Leather Belt",4249,1,[[4246,1],[4233,1],[2321,2],[4340,1]]],"11757":["Heavy Leather",4234,1,[[2319,5]]],"2173":["Hillman's Leather Gloves",4247,1,[[2319,14],[2321,4]]],"4161":["Barbaric Leggings",5963,1,[[4234,10],[2321,2],[1206,1]]],"4010":["Barbaric Harness",5739,1,[[4234,14],[2321,2],[7071,1]]],"4165":["Guardian Gloves",5966,1,[[4234,4],[4236,1],[4291,1]]],"5670":["Nightscape Headband",8176,1,[[4304,5],[4291,2]]],"5685":["Nightscape Pants",8193,1,[[4304,14],[4291,4]]],"10757":["Rugged Armor Kit",15564,1,[[8170,5]]],"10759":["Wicked Leather Gauntlets",15083,1,[[8170,8],[2325,1],[14341,1]]],"5691":["Nightscape Boots",8197,1,[[4304,16],[8343,2]]],"55088":["Tooled Leather Gauntlets",252553,1,[[8170,10],[14341,1],[6261,1]]],"2359":["Bolt of Linen Cloth",2996,1,[[2589,2]]],"2361":["Brown Linen Vest",2568,1,[[2996,1],[2320,1]]],"4848":["Linen Belt",7026,1,[[2996,1],[2320,1]]],"2371":["Woolen Cape",2584,1,[[2997,1],[2321,1]]],"2385":["Double-stitched Woolen Shoulders",4314,1,[[2997,3],[2321,2]]],"2389":["Gloves of Meditation",4318,1,[[2997,4],[2321,3],[3383,1]]],"2377":["Bolt of Mageweave",4339,1,[[4338,5]]],"4714":["Red Swashbuckler's Shirt",6796,1,[[4305,3],[2604,2],[4291,1]]],"4852":["Earthen Vest",7051,1,[[4305,3],[7067,1],[2321,2]]],"4872":["Crimson Silk Vest",7058,1,[[4305,4],[2604,2],[2321,2]]],"6589":["Orange Mageweave Shirt",10056,1,[[4339,1],[6261,1],[8343,1]]],"10396":["Bolt of Runecloth",14048,1,[[14047,5]]],"6580":["Black Mageweave Vest",9998,1,[[4339,2],[4291,3]]],"10487":["Mooncloth",14342,1,[[14256,2]]],"12325":["Gordok Ogre Suit",18258,1,[[14048,2],[8170,4],[18240,1],[14341,1]]],"10957":["Mooncloth Boots",15802,1,[[14048,6],[14342,4],[7971,2],[14341,1]]],"2413":["Rough Blasting Powder",4357,1,[[2835,1]]],"2417":["Handful of Copper Bolts",4359,1,[[2840,1]]],"4294":["Arclight Spanner",6219,1,[[2840,6]]],"2418":["Rough Copper Bomb",4360,2,[[2840,1],[4359,1],[4357,2],[2589,1]]],"2425":["Coarse Blasting Powder",4364,1,[[2836,1]]],"2427":["Coarse Dynamite",4365,1,[[4364,3],[2589,1]]],"2422":["Silver Contact",4404,5,[[2842,1]]],"2430":["Flying Tiger Goggles",4368,1,[[2318,6],[818,2]]],"2433":["Bronze Tube",4371,1,[[2841,2],[2880,1]]],"2435":["Standard Scope",4406,1,[[4371,1],[1206,1]]],"2441":["Heavy Blasting Powder",4377,1,[[2838,1]]],"2439":["Whirring Bronze Gizmo",4375,1,[[2841,2],[2592,1]]],"2447":["Bronze Framework",4382,1,[[2841,2],[2319,1],[2592,1]]],"2449":["Explosive Sheep",4384,1,[[4382,1],[4375,1],[4377,2],[2592,2]]],"6858":["Solid Blasting Powder",10505,1,[[7912,2]]],"6861":["Gyromatic Micro-Adjustor",10498,1,[[3859,4]]],"6862":["Mithril Tube",10559,1,[[3860,3]]],"6863":["Unstable Trigger",10560,1,[[3860,1],[4338,1],[10505,1]]],"6868":["Mithril Casing",10561,1,[[3860,3]]],"6876":["Hi-Explosive Bomb",10562,4,[[10561,2],[10560,1],[10505,2]]],"11228":["Dense Blasting Powder",15992,1,[[12365,2]]],"11231":["Thorium Widget",15994,1,[[12359,3],[14047,1]]],"11236":["Thorium Tube",16000,1,[[12359,6]]],"4291":["Runed Copper Rod",6218,1,[[6217,1],[247786,1]]],"4289":["Enchant Bracer - Inferior Stamina",0,1,[[247786,1]]],"4290":["Enchant Chest - Inferior Stamina",0,1,[[10940,1]]],"8000":["Greater Magic Wand",11288,1,[[4470,1],[10938,2]]],"4370":["Runed Silver Rod",6339,1,[[6338,1],[10940,3],[10938,4],[1210,1]]],"7425":["Enchant Bracer - Lesser Stamina",0,1,[[11083,1]]],"7502":["Runed Golden Rod",11130,1,[[11128,1],[5500,1],[11082,1],[11083,1]]],"7456":["Enchant Bracer - Lesser Strength",0,1,[[11083,1]]],"7505":["Enchant Boots - Lesser Agility",0,1,[[11083,1]]],"7522":["Enchant Bracer - Strength",0,1,[[11137,1]]],"7533":["Runed Truesilver Rod",11145,1,[[11144,1],[7971,1],[11135,1],[11137,1]]],"7657":["Enchant Cloak - Greater Defense",0,1,[[11137,1]]],"7659":["Enchant Gloves - Agility",0,1,[[11137,1]]],"7662":["Enchant Boots - Stamina",0,1,[[11137,2]]],"7665":["Enchant Chest - Superior Stamina",0,1,[[11137,3]]],"13140":["Lesser Mana Oil",20747,1,[[11176,1],[8831,1],[8925,1]]],"11376":["Enchant Shield - Greater Stamina",0,1,[[11176,6]]],"11385":["Runed Arcanite Rod",16207,1,[[16206,1],[13926,1],[16204,10],[16203,4],[14343,4],[14344,2]]],"11383":["Enchant Cloak - Superior Defense",0,1,[[16204,8]]]};
    var ROUTES = {"alch":{"n":"Alchemy","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-alchemy/","s":[[1,10,[[54210,9],[54211,9]],0,""],[10,55,[[4178,45]],0,""],[55,65,[[1379,10]],0,""],["T","Journeyman",75,50,10,"any Alchemy trainer, such as the one in Orgrimmar"],[65,90,[[1382,27]],1,""],[90,120,[[1814,30]],0,""],[120,130,[[1816,10]],0,""],[130,150,[[4394,20],[1816,20]],0,""],["T","Expert",150,125,20,"Doctor Herbert Halsey in Undercity if you’re Horde; Alliance players need an Expert Alchemy trainer"],[150,165,[[4396,15],[1816,22]],0,""],[165,180,[[1935,15]],0,""],[180,195,[[1935,21]],1,"Mana Potions here, because Elixir of Lesser Fortitude’s recipe is a rare world drop. If you have it, 15 of those do the same job."],[195,215,[[5998,20],[4212,20]],0,""],[215,225,[[6000,11]],0,""],["T","Artisan",225,200,35,"Rogvar in Stonard, Swamp of Sorrows"],[225,230,[[6000,6]],0,""],[230,265,[[6008,45]],1,""],[265,275,[[9938,10]],0,""],[275,290,[[9938,20],[9939,17],[6017,27]],0,""],[290,300,[[54666,17]],1,"Its recipe costs 240 Merchant’s Favor at the camp."]]},"fa":{"n":"First Aid","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-first-aid/","s":[[1,40,[[1838,50],[54191,43]],0,""],[40,75,[[1839,40],[54191,38]],0,""],["T","Journeyman",75,50,10,"any First Aid trainer"],[75,80,[[1839,12]],0,""],[80,115,[[1840,50]],0,""],[115,150,[[1841,50]],0,""],["T","Expert",150,125,0,"the book Expert First Aid - Under Wraps, from Balai Lok’Wein in Dustwallow Marsh, who also sells the Heavy Silk and Mageweave manuals"],[150,180,[[4414,42]],0,""],[180,210,[[4415,46]],0,""],[210,225,[[5767,17],[4415,42]],0,""],["T","Artisan",225,225,35,"the Triage quest from Doctor Gregory Victor at Hammerfall, Arathi Highlands"],[225,240,[[5767,29]],0,"Mageweave Bandages here, because Manual: Superior Healing Potion has no known source yet. If you find it, 16 Superior Healing Potions do the same job."],[240,260,[[5768,30]],0,""],[260,275,[[10488,20]],0,""],[275,300,[[54196,30]],0,"Needs Manual: Major Healing Potion, sold for 8g by Pexmit, a level 60 rare in Mount Hyjal. Without it, make Runecloth Bandages to 290, then Heavy Runecloth Bandages."]]},"cook":{"n":"Cooking","src":"MetaBot","url":"https://metabot.gg/en/wow-forever/professions/cooking","s":[[1,71,[[1537,86]],0,""],["T","Journeyman",75,50,10,"any Cooking trainer"],[71,90,[[1538,19]],0,""],["T","Expert",150,125,0,"the Expert Cookbook"],[90,170,[[3931,212]],0,"Its recipe is an item, not a trainer recipe."],[170,184,[[3963,21]],0,""],[184,185,[[4392,1]],0,""],[185,215,[[58469,36]],0,""],[215,225,[[11873,12]],0,""],["T","Artisan",225,225,35,"the Clamlette Surprise quest"],[225,290,[[10244,79]],0,""],[290,294,[[10249,5]],0,""],[294,300,[[12304,6]],0,""]]},"bs":{"n":"Blacksmithing","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-blacksmithing/","s":[[1,25,[[1631,30]],0,""],[25,50,[[1856,30]],0,""],[50,70,[[1861,60]],0,""],["T","Journeyman",75,50,10,"Snarl in Orgrimmar"],[70,75,[[1858,5]],0,""],[75,80,[[1637,5],[4390,5]],0,""],[80,95,[[1639,15]],0,""],[95,125,[[1642,30]],0,""],[125,150,[[5339,25]],0,""],["T","Expert",150,125,20,"Saru Steelfury in Orgrimmar"],[150,165,[[1993,15]],0,""],[165,185,[[4206,20]],0,""],[185,200,[[5316,15],[5315,15]],0,""],[200,210,[[5319,10]],0,""],[210,225,[[5330,15],[5319,20]],0,"The Mithril Spurs plan is a world drop."],["T","Artisan",225,200,35,"Brikk Keencraft in Booty Bay"],[225,230,[[5325,6]],0,"Its plan comes from the quest The Art of the Imbue."],[230,235,[[5329,6]],0,""],[235,250,[[54755,20]],1,""],[250,265,[[5350,20]],1,""],[265,280,[[9166,20],[54825,20]],1,""],[280,300,[[9441,25]],1,"Its plan is sold by Magnus Frostwake in Western Plaguelands."]]},"lw":{"n":"Leatherworking","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-leatherworking/","s":[[1,30,[[1708,33]],0,""],[30,55,[[2195,27]],0,""],["T","Journeyman",75,50,10,"any Leatherworking trainer"],[55,75,[[2164,21]],0,""],[75,80,[[11756,8]],0,""],[80,90,[[2196,10]],0,""],[90,100,[[2172,19]],0,""],[100,115,[[4993,24]],0,""],[115,125,[[2175,10]],0,""],[125,130,[[11757,7]],0,""],["T","Expert",150,125,20,"an Expert Leatherworking trainer"],[130,150,[[2173,21]],0,""],[150,165,[[4161,15]],0,"Its pattern is sold in Thousand Needles, Arathi Highlands and Ashenvale."],[165,175,[[4010,10]],0,""],[175,195,[[4165,26]],0,""],[195,210,[[5670,21]],0,""],["T","Artisan",225,200,35,"an Artisan Leatherworking trainer"],[210,225,[[5685,15]],0,""],[225,235,[[10757,12]],1,""],[235,255,[[10759,25],[5691,20]],1,"The Wicked Leather Gauntlets pattern is in limited supply."],[255,260,[[10759,6]],1,""],[260,280,[[55088,25]],1,"The guide hasn’t confirmed where its pattern comes from."],[280,300,[[55088,30]],1,"The guide’s pick for 280 to 300 isn’t in Forever’s recipe data yet, so this keeps to Tooled Leather Gauntlets."]]},"tail":{"n":"Tailoring","src":"MetaBot","url":"https://metabot.gg/en/wow-forever/professions/tailoring","s":[[1,34,[[2359,35]],0,""],[34,46,[[2361,12]],0,""],[46,74,[[4848,44]],0,""],["T","Journeyman",75,50,10,"any Tailoring trainer"],[74,103,[[2371,43]],0,""],[103,124,[[2385,25]],0,""],[124,142,[[2389,26]],0,""],[142,147,[[2377,6]],0,""],["T","Expert",150,125,20,"an Expert Tailoring trainer"],[147,152,[[4714,6]],0,""],[152,158,[[4852,7]],0,""],[158,170,[[4872,12]],0,""],[170,187,[[6589,18]],0,""],[187,195,[[4852,9]],0,""],[195,212,[[10396,18]],0,""],["T","Artisan",225,200,35,"an Artisan Tailoring trainer"],[212,243,[[6580,51]],0,""],[243,270,[[10487,27]],0,"Its pattern is an item, not a trainer recipe."],[270,294,[[12325,35]],0,""],[294,300,[[10957,10]],0,""]]},"eng":{"n":"Engineering","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-engineering/","s":[[1,30,[[2413,60]],0,""],[30,50,[[2417,30]],0,""],[50,51,[[4294,1]],0,""],["T","Journeyman",75,50,10,"any Engineering trainer"],[51,75,[[2418,30]],0,""],[75,90,[[2425,60]],0,""],[90,100,[[2427,20]],0,""],[100,105,[[2422,5],[2430,5]],0,""],[105,125,[[2433,25]],0,""],[125,135,[[2435,10]],0,""],[135,143,[[2441,30]],0,""],[143,150,[[2439,15]],0,""],["T","Expert",150,125,20,"an Expert Engineering trainer"],[150,160,[[2447,15]],0,""],[160,175,[[2449,15]],0,""],[175,194,[[6858,60]],0,""],[194,195,[[6861,1]],0,""],[195,200,[[6862,6]],0,""],["T","Artisan",225,200,35,"Buzzek Bracketswing in Gadgetzan, Tanaris"],[200,215,[[6863,20]],0,""],[215,238,[[6868,40]],0,""],[238,250,[[6876,20]],0,""],[250,260,[[11228,30]],0,""],[260,285,[[11231,35]],0,"Its schematic is sold by Sovik in Orgrimmar."],[285,300,[[11236,20]],0,"Its schematic is sold by Xizzer Fizzbolt in Everlook, Winterspring."]]},"ench":{"n":"Enchanting","src":"Conquest Capped","url":"https://conquestcapped.com/guides/wow-forever/wow-forever-enchanting/","s":[[1,2,[[4291,1]],0,""],[2,20,[[4289,18]],0,""],[20,70,[[4290,50]],0,""],["T","Journeyman",75,50,10,"any Enchanting trainer"],[70,130,[[8000,67]],0,"Sell the wands to a vendor."],[130,131,[[4370,1]],0,""],[131,150,[[7425,19]],0,""],["T","Expert",150,125,20,"an Expert Enchanting trainer"],[150,151,[[7502,1]],0,""],[151,165,[[7456,14]],0,"Buy its formula from Kulwia in Stonetalon Mountains before 150."],[165,185,[[7505,22]],0,""],[185,200,[[7522,15]],0,""],["T","Artisan",225,200,35,"Annora in Uldaman, once the enemies in her room are cleared"],[200,201,[[7533,1]],0,""],[201,220,[[7522,35]],1,""],[220,225,[[7657,5]],0,""],[225,230,[[7659,5]],0,""],[230,235,[[7662,5]],0,""],[235,250,[[7665,20]],1,""],[250,265,[[13140,20]],0,"Its formula is sold by Kania in Silithus."],[265,294,[[11376,32]],1,"Its formula is sold by Daniel Bartlett in Undercity."],[294,295,[[11385,1]],0,""],[295,300,[[11383,5]],0,""]]}};
    var HZ = [[17,"The Barrens",10,25,"H",68463330,{"785":261,"2449":163,"2453":123,"2450":121,"765":118,"2447":99,"3820":55,"3355":34,"3356":33,"3369":4}],[33,"Stranglethorn Vale",30,45,"C",27146896,{"3821":205,"3358":192,"3820":83,"3356":65,"3357":63,"3355":53,"3818":41,"8831":25}],[16,"Azshara",50,55,"C",17145753,{"13463":132,"8831":128,"8838":98,"13464":95,"13465":57,"3820":14,"3358":9,"3821":3}],[45,"Arathi Highlands",30,40,"C",8640000,{"3355":139,"3821":132,"3358":79,"3818":58,"3357":53,"3356":30,"2453":26,"3369":8,"3820":2}],[139,"Eastern Plaguelands",55,60,"C",9991588,{"13466":191,"13463":96,"13464":52,"8838":46,"8836":37,"13465":22,"13468":16,"3369":3}],[331,"Ashenvale",20,30,"C",22165623,{"2453":105,"3820":76,"785":70,"2450":70,"3356":35,"3355":23,"8831":15,"3357":12,"8846":8}],[11,"Wetlands",20,30,"A",11398242,{"2453":107,"3820":79,"3357":62,"3355":49,"2450":39,"3356":35,"785":23,"3369":18}],[8,"Swamp of Sorrows",35,45,"C",3507527,{"8839":161,"3821":98,"3358":62,"3818":49,"3357":20,"3356":10,"3820":6}],[47,"The Hinterlands",45,50,"C",9881666,{"8838":90,"3821":59,"8831":47,"13464":32,"3818":30,"3358":29,"8845":22,"3357":13,"3820":9}],[148,"Darkshore",10,20,"A",28601665,{"765":66,"785":64,"3820":58,"2450":56,"2453":43,"2449":22,"2447":20}],[40,"Westfall",10,20,"A",8166665,{"2453":91,"2450":59,"785":55,"765":32,"2449":32,"3820":29,"2447":19}],[10,"Duskwood",20,30,"A",4860000,{"2450":106,"2453":96,"3369":41,"3356":31,"785":24,"3355":18}],[36,"Alterac Mountains",30,40,"C",5226666,{"3821":82,"3357":50,"3818":45,"3358":36,"3819":34,"2453":24,"3355":17,"3356":16,"3369":7,"3820":5}],[618,"Winterspring",55,60,"C",33606665,{"13467":182,"13465":101,"13468":18}],[490,"Un’Goro Crater",50,55,"C",9126666,{"13464":99,"13463":87,"13465":71,"8838":26,"8839":16}],[14,"Durotar",1,10,"H",18638436,{"765":167,"2447":67,"2449":43,"785":17}],[406,"Stonetalon Mountains",20,30,"C",15901353,{"2453":138,"3355":96,"3356":27,"2450":22,"785":11}],[267,"Hillsbrad Foothills",25,30,"C",6826666,{"2453":109,"3820":48,"2450":37,"3356":33,"3357":20,"3355":19,"785":13,"3358":2}],[361,"Felwood",50,55,"C",22041664,{"13466":71,"8846":63,"13463":61,"13464":34,"8836":27,"8838":18,"13465":6}],[357,"Feralas",45,50,"C",32201663,{"8838":53,"3821":47,"8831":32,"3357":31,"3358":31,"3820":28,"13464":20}],[130,"Silverpine Forest",10,20,"H",11759999,{"765":54,"2453":50,"785":38,"2447":32,"2450":32,"2449":15,"3820":14}],[38,"Loch Modan",10,20,"A",5074183,{"765":83,"2453":63,"785":26,"2447":20,"2450":18,"2449":10}],[44,"Redridge Mountains",15,25,"A",3143184,{"2453":104,"2450":35,"2449":33,"785":31,"2447":8,"3357":6}],[28,"Western Plaguelands",50,60,"C",12326666,{"8836":65,"13466":45,"13463":40,"8838":19,"13465":12}],[215,"Mulgore",1,10,"H",17595936,{"765":85,"2447":62,"2449":32}],[85,"Tirisfal Glades",1,10,"H",13612733,{"765":73,"2447":62,"2449":40}],[405,"Desolace",30,40,"C",13478132,{"2453":53,"3369":23,"3820":22,"3356":19,"8846":15,"3355":13,"3357":13,"8845":13}],[12,"Elwynn Forest",1,10,"A",8033532,{"765":82,"2447":47,"2449":37}],[3,"Badlands",40,45,"C",4125105,{"3821":39,"3818":26,"3358":26,"3355":24,"3356":22,"4625":21,"8831":7}],[1,"Dun Morogh",1,10,"A",16170415,{"765":64,"2447":54,"2449":39}],[46,"Burning Steppes",55,60,"C",5717978,{"13463":57,"13464":30,"13465":28,"8838":21,"13468":19}],[141,"Teldrassil",1,10,"A",17279844,{"765":51,"2447":46,"2449":30,"785":13}],[440,"Tanaris",45,50,"C",31739998,{"4625":72,"8831":44,"3820":9}],[400,"Thousand Needles",30,40,"C",12906664,{"2453":64,"3355":42,"3356":18}],[4,"Blasted Lands",50,55,"C",7481669,{"4625":45,"8838":38,"8846":27}],[15,"Dustwallow Marsh",40,45,"C",18374999,{"3357":27,"3358":20,"3821":19,"3818":12,"3356":11,"3820":10}],[1377,"Silithus",55,60,"C",8091492,{"13464":27,"13463":26,"8838":7,"13468":7,"13465":6}],[51,"Searing Gorge",45,50,"C",3318983,{"4625":62}]];
    var RX = {"1378":["Elixir of Minor Strength","alch",2454,1,[[2449,1],[765,1],[3371,1]],40,0,"trainer",0,0,0,[],"",0],"1382":["Elixir of Minor Fortitude","alch",2458,1,[[2449,2],[2447,1],[3371,1]],50,0,"trainer",0,0,0,[],"",0],"1814":["Elixir of Wisdom","alch",3383,1,[[785,1],[2450,2],[3371,1]],90,0,"trainer",0,0,0,[],"",0],"1817":["Potion of Poison Cleansing","alch",3386,1,[[1288,1],[2453,1],[3372,1]],120,0,"item",3394,0,1,[],"A world drop from monsters; best odds from Dal Bloodclaw in Ashenvale (0.14%), and found in treasure chests",0],"1819":["Lesser Troll's Blood Elixir","alch",3388,1,[[2453,2],[2450,2],[3372,1]],125,0,"trainer",0,0,0,[],"",0],"1820":["Elixir of Lesser Defense","alch",3389,1,[[3355,1],[3820,1],[3372,1]],130,0,"trainer",0,0,0,[],"",0],"1821":["Elixir of Lesser Agility","alch",3390,1,[[3355,1],[2452,1],[3372,1]],140,0,"item",3396,0,1,[],"A world drop from monsters; best odds from Rok'Alim the Pounder in Thousand Needles (0.12%), and found in treasure chests",0],"1822":["Elixir of Ogre Strength","alch",3391,1,[[2449,1],[3356,1],[3372,1]],150,0,"item",6211,0,1,[],"Drops from Splinter Fist Firemongers in Duskwood and Mudsnout Shamans in Hillsbrad Foothills (3.9% each), and found in treasure chests",0],"1832":["Minor Troll's Blood Elixir","alch",3382,1,[[2447,1],[2449,2],[3371,1]],15,0,"trainer",0,0,0,[],"",0],"1833":["Elixir of Minor Agility","alch",2457,1,[[2452,1],[765,1],[3371,1]],50,0,"item",2553,0,1,[],"A world drop from monsters of level 5 to 25",0],"1933":["Elixir of Lesser Fortitude","alch",3825,1,[[3355,1],[3821,1],[3372,1]],175,0,"item",3830,0,1,[],"A world drop from monsters; best odds from Whirlwind Shredders in Desolace (0.08%), and found in treasure chests",0],"1934":["Troll's Blood Elixir","alch",3826,1,[[3357,1],[2453,1],[3372,1]],180,0,"item",3831,0,1,[],"Drops from Stromgarde Cavalrymen (0.16%) and Prince Galen Trollbane (0.12%) in Arathi Highlands, and found in treasure chests",0],"4178":["Elixir of Minor Defense","alch",5997,1,[[765,1],[2447,1],[3371,1]],1,0,"auto",0,0,0,[],"",0],"4396":["Elixir of Fire Power","alch",6373,1,[[6371,2],[3356,1],[3372,1]],140,0,"trainer",0,0,0,[],"",0],"4570":["Elixir of Giant Growth","alch",6662,1,[[6522,1],[2449,1],[3371,1]],90,0,"item",6663,0,1,[],"Drops from Captain Gerogg Hammertoe (1.2%) and Silithid Harvesters (0.54%) in The Barrens",0],"5997":["Elixir of Agility","alch",8949,1,[[3820,1],[3821,1],[3372,1]],185,0,"trainer",0,0,0,[],"",0],"5998":["Elixir of Defense","alch",8951,1,[[3355,1],[3821,1],[3372,1]],195,0,"trainer",0,0,0,[],"",0],"6009":["Arcane Elixir","alch",9155,1,[[8839,1],[3821,1],[8925,1]],235,0,"trainer",0,0,0,[],"",0],"6011":["Elixir of Greater Intellect","alch",9179,1,[[8839,1],[3358,1],[8925,1]],235,0,"trainer",0,0,0,[],"",0],"6012":["Gift of Arthas","alch",9088,1,[[8836,1],[8839,1],[8925,1]],240,0,"item",9296,0,1,[],"Drops from Slavering Ghouls and Skeletal Flayers in Western Plaguelands (0.9%)",0],"6013":["Elixir of Greater Agility","alch",9187,1,[[8838,1],[3821,1],[8925,1]],240,0,"trainer",0,0,0,[],"",0],"6015":["Elixir of Greater Strength","alch",9206,1,[[8838,1],[8846,1],[8925,1]],245,0,"item",9298,0,1,[],"Drops from Wave Striders in Feralas (0.16%) and Hitah'ya the Keeper in Arathi Highlands (0.1%)",0],"6017":["Elixir of Shadow Power","alch",9264,1,[[8845,2],[8925,1]],250,0,"item",9301,10000,1,[["Maria Lumere","Stormwind City","A",1],["Algernon","Undercity","H",1]],"",0],"6018":["Potion of Demon Slaying","alch",9224,1,[[8846,1],[8845,1],[8925,1]],250,0,"item",9300,10000,0,[["Rartar","Swamp of Sorrows","H",1],["Nina Lightbrew","Blasted Lands","A",1]],"",0],"9939":["Elixir of Greater Defense","alch",13445,1,[[13423,2],[8838,1],[8925,1]],265,0,"item",13478,13000,1,[["Kor'geld","Orgrimmar","H",1],["Soolie Berryfizz","Ironforge","A",1]],"",0],"9940":["Elixir of the Sages","alch",13447,1,[[13463,1],[13466,2],[8925,1]],270,0,"item",13479,0,1,[],"Drops from Scarlet Curates (2.4%) and Scarlet Enchanters (2.1%) in Eastern Plaguelands",0],"9942":["Elixir of Brute Force","alch",13453,1,[[8846,2],[13466,2],[8925,1]],275,0,"item",13481,0,1,[],"Drops from Small Brown-wrapped Packages",0],"9952":["Elixir of the Mongoose","alch",13452,1,[[13465,2],[13466,2],[8925,1]],280,0,"item",13491,0,1,[],"Drops from Jadefire Rogues in Felwood (4%) and Legashi Rogues in Azshara (3.6%)",0],"9954":["Greater Arcane Elixir","alch",13454,1,[[13463,2],[13465,1],[8925,1]],285,0,"item",13493,0,1,[],"A world drop from monsters in Felwood and Eastern Plaguelands (0.02%)",0],"12137":["Elixir of Frost Power","alch",17708,1,[[3819,2],[3358,1],[3372,1]],190,0,"item",17709,0,1,[],"Drops from Frenzied Plaguehounds in Eastern Plaguelands (0.02%)",0],"12892":["Mageblood Elixir","alch",20007,1,[[13463,1],[13466,2],[8925,1]],275,0,"item",20011,50000,0,[["Rin'wosho the Trader","Stranglethorn Vale","",0]],"You need to be Revered with the Zandalar Tribe",0],"12895":["Major Troll's Blood Elixir","alch",20004,1,[[8846,1],[13466,2],[8925,1]],290,0,"item",20014,50000,0,[["Rin'wosho the Trader","Stranglethorn Vale","",0]],"You need to be Honored with the Zandalar Tribe",0],"13417":["Elixir of Holy Power","alch",21546,1,[[6371,3],[4625,3],[8925,1]],250,0,"item",21547,0,1,[],"Drops from Dark Iron Watchmen and Slavers in Searing Gorge (1.1%)",0],"54190":["Distilled Firewater","alch",246948,1,[[3819,4],[8846,1],[3372,1]],250,0,"item",236754,0,0,[],"",0],"54210":["Minor Arcane Elixir","alch",247754,1,[[2447,1],[3371,1]],1,0,"auto",0,0,0,[],"",0],"54211":["Elixir of Minor Force","alch",247755,1,[[765,1],[3371,1]],1,0,"auto",0,0,0,[],"",0],"54535":["Elixir of Cunning","alch",250328,1,[[13463,3],[8846,1],[8925,1]],275,0,"item",250364,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54536":["Elixir of the Phalanx","alch",250329,1,[[13464,2],[8838,2],[8925,1]],250,0,"item",250365,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54537":["Minor Cleric's Elixir","alch",250330,1,[[785,2],[2453,1],[3371,1]],45,0,"item",250366,0,1,[],"Drops from Vile Fin Attacker in Tirisfal Glades (0.62%) and Murloc Forager in Elwynn Forest (0.03%)",0],"54538":["Lesser Cleric's Elixir","alch",250331,1,[[3356,2],[3357,2],[3372,1]],95,0,"item",250367,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54539":["Cleric's Elixir","alch",250332,1,[[3819,2],[4625,2],[3372,1]],145,0,"item",250368,0,1,[],"",0],"54540":["Greater Cleric's Elixir","alch",250333,1,[[8836,2],[8831,1],[8925,1]],195,0,"item",250369,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[120,"Friendly"]],"54541":["Elixir of Fortitude","alch",250334,1,[[3821,4],[3372,1]],150,0,"item",250370,0,1,[],"",0],"54542":["Elixir of Greater Fortitude","alch",250335,1,[[8838,3],[8925,1]],200,0,"item",250371,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[120,"Friendly"]],"54543":["Elixir of Wicked Regeneration","alch",250336,1,[[13464,3],[13463,1],[8925,1]],285,0,"item",250372,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54544":["Elixir of the Owl","alch",250337,1,[[13463,3],[13465,2],[8925,1]],280,0,"item",250373,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54545":["Elixir of Sages","alch",250338,1,[[13463,3],[13464,2],[8925,1]],275,0,"item",250374,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54546":["Minor Mageblood Elixir","alch",250339,1,[[785,2],[3371,1]],25,0,"item",250375,0,1,[],"Drops from Young Wendigo in Dun Morogh",0],"54547":["Lesser Mageblood Elixir","alch",250340,1,[[3356,3],[3371,1]],75,0,"item",250376,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54548":["Greater Mageblood Elixir","alch",250341,1,[[8839,2],[8836,1],[8925,1]],175,0,"item",250377,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[120,"Friendly"]],"54549":["Lesser Arcane Elixir","alch",250342,1,[[3356,4],[3372,1]],120,0,"item",250378,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54550":["Elixir of Nature Power","alch",250343,1,[[13464,3],[8838,1],[8925,1]],285,0,"item",250379,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54551":["Elixir of Minor Spirit","alch",250344,1,[[2449,2],[2447,1],[3371,1]],15,0,"item",250380,0,1,[],"Drops from Gnarlpine Gardener in Teldrassil (0.1%) and Kul Tiras Sailor in Durotar (0.02%)",0],"54552":["Elixir of Lesser Spirit","alch",250345,1,[[3355,2],[785,1],[3371,1]],65,0,"item",250381,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54553":["Elixir of Spirit","alch",250346,1,[[3358,3],[3356,1],[3372,1]],115,0,"item",250382,0,1,[],"",0],"54554":["Elixir of Greater Spirit","alch",250347,1,[[8836,2],[8831,2],[8925,1]],165,0,"item",250383,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[120,"Friendly"]],"54555":["Elixir of the Whale","alch",250348,1,[[13463,2],[8846,1],[8925,1]],275,0,"item",250384,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54556":["Elixir of Strength","alch",250349,1,[[3355,3],[3821,1],[3372,1]],150,0,"item",250385,0,1,[],"",0],"54557":["Elixir of Ferocity","alch",250350,1,[[8846,2],[8845,1],[8925,1]],275,0,"item",250386,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54558":["Elixir of the Grizzly","alch",250351,1,[[8846,2],[8839,1],[8925,1]],300,0,"item",250387,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[240,"Honored"]],"54559":["Elixir of Lesser Intellect","alch",250353,1,[[3356,3],[3372,1]],95,0,"item",250388,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54560":["Elixir of Intellect","alch",250354,1,[[3358,3],[3372,1]],135,0,"item",250389,0,1,[],"",0],"1379":["Minor Mana Potion","alch",2455,1,[[785,1],[2447,1],[3371,1]],25,0,"trainer",0,0,0,[],"",0],"1380":["Minor Rejuvenation Potion","alch",2456,1,[[785,2],[2447,1],[3371,1]],40,0,"trainer",0,0,0,[],"",0],"1816":["Lesser Mana Potion","alch",3385,1,[[785,1],[3820,1],[3371,1]],120,0,"trainer",0,0,0,[],"",0],"1935":["Mana Potion","alch",3827,1,[[3820,1],[3356,1],[3372,1]],160,0,"trainer",0,0,0,[],"",0],"2907":["Minor Discolored Healing Potion","alch",4596,1,[[3371,1],[2447,1],[730,1]],50,0,"item",4597,0,0,[],"A reward from Wild Hearts, a Horde quest in Silverpine Forest",0],"6000":["Greater Mana Potion","alch",6149,1,[[3358,1],[3821,1],[3372,1]],205,0,"trainer",0,0,0,[],"",0],"6006":["Wildvine Potion","alch",9144,1,[[8153,1],[8831,1],[8925,1]],225,0,"item",9294,0,1,[],"Drops from Zalas Witherbark in Arathi Highlands (2%) and Mith'rethis the Enchanter in The Hinterlands (1.2%)",0],"8596":["Dreamless Sleep Potion","alch",12190,1,[[8831,3],[8925,1]],230,0,"trainer",0,0,0,[],"",0],"9938":["Superior Mana Potion","alch",13443,1,[[8838,1],[8839,1],[8925,1]],260,0,"item",13477,12000,1,[["Ulthir","Darnassus","A",1],["Algernon","Undercity","H",1]],"",0],"9961":["Major Mana Potion","alch",13444,1,[[13463,2],[13467,1],[8925,1]],295,0,"item",13501,30000,0,[["Magnus Frostwake","Western Plaguelands","",0]],"",0],"12299":["Major Rejuvenation Potion","alch",18253,1,[[10286,1],[13464,4],[13463,4],[18256,1]],300,0,"item",18257,0,1,[],"Drops from Molten Core",0],"12893":["Greater Dreamless Sleep Potion","alch",20002,1,[[13463,2],[13464,1],[8925,1]],275,0,"item",20012,50000,0,[["Rin'wosho the Trader","Stranglethorn Vale","",0]],"You need to be Friendly with the Zandalar Tribe",0],"54197":["Lesser Discolored Healing Potion","alch",247239,1,[[3371,1],[2450,1],[730,1]],85,0,"trainer",0,0,0,[],"",0],"54198":["Discolored Healing Potion","alch",247240,1,[[3372,1],[2453,1],[730,1]],135,0,"trainer",0,0,0,[],"",0],"54199":["Greater Discolored Healing Potion","alch",247241,1,[[3372,1],[3356,1],[730,1]],175,0,"trainer",0,0,0,[],"",0],"54200":["Superior Discolored Healing Potion","alch",247242,1,[[8925,1],[8838,1],[730,1]],230,0,"trainer",0,0,0,[],"",0],"1383":["Swiftness Potion","alch",2459,1,[[2452,1],[2450,1],[3371,1]],60,0,"item",2555,0,1,[],"A world drop from monsters of level 5 to 25, and found in treasure chests",0],"1815":["Minor Magic Resistance Potion","alch",3384,1,[[785,3],[3355,1],[3371,1]],110,0,"item",3393,0,1,[],"A world drop from monsters; best odds from Hannah Bladeleaf in The Barrens (0.22%)",0],"1931":["Lesser Invisibility Potion","alch",3823,1,[[3818,1],[3355,1],[3372,1]],165,0,"trainer",0,0,0,[],"",0],"2909":["Lesser Stoneshield Potion","alch",4623,1,[[3858,1],[3821,1],[3372,1]],215,0,"item",4624,0,1,[],"A reward from the quest Liquid Stone",0],"4004":["Free Action Potion","alch",5634,1,[[6370,2],[3820,1],[3372,1]],150,0,"item",5642,1800,1,[["Kor'geld","Orgrimmar","H",1],["Ulthir","Darnassus","A",1],["Soolie Berryfizz","Ironforge","A",1]],"",0],"4006":["Great Rage Potion","alch",5633,1,[[5637,1],[3356,1],[3372,1]],175,0,"item",5643,2000,1,[["Hagrus","Orgrimmar","H",1],["Ulthir","Darnassus","A",1]],"",0],"4007":["Rage Potion","alch",5631,1,[[5635,1],[2450,1],[3371,1]],60,0,"item",5640,100,1,[["Defias Profiteer","Westfall","",1],["Xandar Goodbeard","Loch Modan","A",1],["Hagrus","Orgrimmar","H",1],["Ranik","The Barrens","",1]],"",0],"4210":["Frost Protection Potion","alch",6050,1,[[3819,1],[3821,1],[3372,1]],190,0,"item",6056,2000,0,[["Drovnar Strongbrew","Arathi Highlands","A",1],["Glyx Brewright","Stranglethorn Vale","",1]],"",0],"4211":["Holy Protection Potion","alch",6051,1,[[2453,1],[2452,1],[3371,1]],100,0,"item",6053,800,0,[["Xandar Goodbeard","Loch Modan","A",1],["Kzixx","Duskwood","",1],["Hula'mahi","The Barrens","H",1]],"",0],"4212":["Nature Protection Potion","alch",6052,1,[[3357,1],[3820,1],[3372,1]],190,0,"item",6057,2000,0,[["Glyx Brewright","Stranglethorn Vale","",1],["Alchemist Pestlezugg","Tanaris","",1],["Logannas","Feralas","A",1],["Bronk","Feralas","H",1]],"",0],"4213":["Shadow Protection Potion","alch",6048,1,[[3369,1],[3356,1],[3372,1]],135,0,"item",6054,900,0,[["Christoph Jeffcoat","Hillsbrad Foothills","H",1],["Harklan Moongrove","Ashenvale","A",1]],"",0],"4395":["Swim Speed Potion","alch",6372,1,[[2452,1],[6370,1],[3371,1]],100,0,"trainer",0,0,0,[],"",0],"5999":["Oil of Immolation","alch",8956,1,[[4625,1],[3821,1],[8925,1]],205,0,"trainer",0,0,0,[],"",0],"6001":["Restorative Potion","alch",9030,1,[[7067,1],[3821,1],[8925,1]],210,0,"trainer",0,0,0,[],"",0],"6002":["Magic Resistance Potion","alch",9036,1,[[3358,1],[8831,1],[8925,1]],210,0,"item",9293,0,1,[],"Drops from Brutus in Stranglethorn Vale (0.2%) and Anathemus in Badlands (0.18%), and found in treasure chests",0],"6010":["Invisibility Potion","alch",9172,1,[[8845,1],[8838,1],[8925,1]],235,0,"item",9295,0,1,[],"Drops from Lord Sakrasis in Stranglethorn Vale (0.38%) and Magister Hawkhelm in Azshara (0.36%), and found in treasure chests",0],"9937":["Mighty Rage Potion","alch",13442,1,[[8846,2],[8925,1]],255,0,"item",13476,0,1,[],"Drops from Blackrock Slayers in Burning Steppes (3.8%)",0],"9953":["Purification Potion","alch",13462,1,[[13467,2],[13466,2],[8925,1]],285,0,"item",13492,0,1,[],"Drops from Lethlas in Feralas (0.62%) and Rak'shiri in Winterspring (0.24%), and found in treasure chests",0],"9955":["Greater Fire Protection Potion","alch",13457,1,[[7068,1],[13463,1],[8925,1]],290,0,"item",13494,0,1,[],"Drops from Firebrand Invokers and Pyromancers in Blackrock Spire (4.2%)",0],"9956":["Greater Frost Protection Potion","alch",13456,1,[[7070,1],[13463,1],[8925,1]],290,0,"item",13495,0,1,[],"Drops from Frostmaul Giants in Winterspring (4%)",0],"9957":["Greater Nature Protection Potion","alch",13458,1,[[7067,1],[13463,1],[8925,1]],290,0,"item",13496,0,1,[],"Drops from Rotting Behemoths (1.9%) and Decaying Horrors (0.98%) in Western Plaguelands",0],"9958":["Greater Arcane Protection Potion","alch",13461,1,[[11176,1],[13463,1],[8925,1]],290,0,"item",13497,0,1,[],"Drops from Cobalt Mageweavers in Winterspring (3.5%)",0],"9959":["Greater Shadow Protection Potion","alch",13459,1,[[3824,1],[13463,1],[8925,1]],290,0,"item",13499,0,1,[],"Drops from monsters in Eastern Plaguelands",0],"9960":["Greater Holy Protection Potion","alch",13460,1,[[7069,1],[13463,1],[8925,1]],290,0,"item",13500,0,1,[],"Drops from the Scarlet Alchemist in the Scarlet Enclave",0],"11316":["Limited Invulnerability Potion","alch",3387,1,[[8839,2],[8845,1],[8925,1]],250,0,"item",3395,0,1,[],"Drops from Witherheart the Stalker in The Hinterlands (0.46%) and Ravasaur Matriarchs in Un'Goro Crater (0.28%), and found in treasure chests",0],"12894":["Living Action Potion","alch",20008,1,[[13467,2],[13465,2],[10286,2],[8925,1]],285,0,"item",20013,50000,0,[["Rin'wosho the Trader","Stranglethorn Vale","",0]],"You need to be Exalted with the Zandalar Tribe",0],"54655":["Minor Spellblasting Potion","alch",250932,1,[[765,1],[2447,1],[3371,1]],35,0,"item",250976,0,1,[],"Drops from Kobold Geomancer in Elwynn Forest",0],"54656":["Lesser Spellblasting Potion","alch",250933,1,[[785,1],[765,2],[3371,1]],85,0,"item",250977,0,1,[],"Drops from Witchwing Windcaller in The Barrens",0],"54657":["Spellblasting Potion","alch",250934,1,[[3355,1],[3369,1],[3371,1]],135,0,"item",250978,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54658":["Greater Spellblasting Potion","alch",250935,1,[[3356,2],[3818,1],[3372,1]],185,0,"item",250979,0,0,[["Gorhak","Desolace","H",0]],"",0],"54659":["Superior Spellblasting Potion","alch",250936,1,[[3819,2],[3358,2],[3372,1]],235,0,"item",250980,0,1,[],"",0],"54660":["Major Spellblasting Potion","alch",250937,1,[[13463,2],[13465,1],[8925,1]],285,0,"item",250981,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54661":["Minor Frenzy Potion","alch",250938,1,[[2449,1],[765,1],[3371,1]],40,0,"item",250982,0,1,[],"Drops from Windfury Wind Witch in Mulgore (0.07%) and Bloodfeather Harpy in Teldrassil (0.03%)",0],"54662":["Lesser Frenzy Potion","alch",250939,1,[[2450,1],[2449,2],[3371,1]],90,0,"item",250983,0,1,[],"Drops from Raging Rot Hide in Silverpine Forest",0],"54663":["Frenzy Potion","alch",250940,1,[[3818,2],[2450,2],[3372,1]],140,0,"item",250984,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54664":["Greater Frenzy Potion","alch",250941,1,[[4625,3],[3818,2],[3372,1]],190,0,"item",250985,0,0,[["Gorhak","Desolace","H",0]],"",0],"54665":["Superior Frenzy Potion","alch",250942,1,[[8839,3],[4625,2],[8925,1]],240,0,"item",250986,0,1,[],"",0],"54666":["Major Frenzy Potion","alch",250943,1,[[13466,2],[8839,2],[8925,1]],290,0,"item",250987,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[240,"Honored"]],"54667":["Minor Mender's Potion","alch",250944,1,[[785,2],[2453,1],[3371,1]],30,0,"item",250988,0,1,[],"Drops from Gnarlpine Mystic in Teldrassil",0],"54668":["Lesser Mender's Potion","alch",250945,1,[[3356,2],[3357,2],[3372,1]],80,0,"item",250989,0,1,[],"Drops from Theramore Preserver in The Barrens (0.02%) and Stormscale Siren in Darkshore (0.01%)",0],"54669":["Mender's Potion","alch",250946,1,[[3819,2],[4625,2],[3372,1]],130,0,"item",250990,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[45,""]],"54670":["Greater Mender's Potion","alch",250947,1,[[8836,2],[8831,1],[8925,1]],180,0,"item",250991,0,0,[],"",0],"54671":["Superior Mender's Potion","alch",250948,1,[[8838,2],[8836,1],[8925,1]],230,0,"item",250992,0,1,[],"",0],"54672":["Major Mender's Potion","alch",250949,1,[[13463,2],[8838,1],[8925,1]],280,0,"item",250993,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54673":["Potion of Venomous Blood","alch",250950,1,[[8846,3],[13466,2],[8925,1]],275,0,"item",250994,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54674":["Caustic Smog Potion","alch",250951,1,[[8845,2],[3369,2],[8925,1]],265,0,"item",250995,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54676":["Dragonfire Potion","alch",250953,1,[[13465,2],[4625,2],[8925,1]],245,0,"item",250997,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[120,"Friendly"]],"54677":["Potion of Elemental Purging","alch",250954,1,[[4625,2],[3819,2],[8925,1]],280,0,"item",250998,0,0,[["Apothecary Durelle","The Barrens","H",0],["Nina Surefire","Redridge Mountains","A",0]],"",[180,"Honored"]],"54678":["Potion of Beast Slaying","alch",250955,1,[[8846,2],[13466,2],[18256,1]],280,0,"item",250999,0,0,[],"",0],"1936":["Draught of Detect Lesser Invisibility","alch",3828,1,[[3358,1],[3818,1],[3372,1]],195,0,"item",3832,0,1,[],"Drops from Witherbark Berserkers in Arathi Highlands (0.14%) and Silithid Ravagers in Thousand Needles (0.11%), and found in treasure chests",0],"4176":["Draught of Water Breathing","alch",5996,1,[[3820,1],[6370,2],[3371,1]],90,0,"trainer",0,0,0,[],"",0],"5996":["Draught of Water Walking","alch",8827,1,[[6370,1],[3357,1],[3372,1]],175,0,"trainer",0,0,0,[],"",0],"6008":["Draught of Detect Undead","alch",9154,1,[[8836,1],[8925,1]],230,0,"trainer",0,0,0,[],"",0],"6014":["Draught of Dream Vision","alch",9197,1,[[8831,3],[8925,1]],240,0,"item",9297,0,1,[],"Drops from Makrinni Snapclaws and Blood Elf Reclaimers in Azshara (0.03%), and found in treasure chests",0],"6019":["Draught of Detect Demon","alch",9233,1,[[8846,2],[8925,1]],250,0,"trainer",0,0,0,[],"",0],"6848":["Catseye Draught","alch",10592,1,[[3821,1],[3818,1],[3372,1]],200,0,"trainer",0,0,0,[],"",0],"12322":["Draught of Greater Water Breathing","alch",18294,1,[[7972,1],[8831,2],[8925,1]],215,0,"trainer",0,0,0,[],"",0],"54534":["Potion of Predatory Senses","alch",250327,1,[[3818,2],[3821,2],[3372,1]],195,0,"item",250363,0,1,[],"",0],"1932":["Shadow Oil","alch",3824,2,[[3818,4],[3369,4],[3372,1]],165,0,"item",6068,1500,0,[["Bliztik","Duskwood","",1],["Montarr","Thousand Needles","H",1]],"",0],"1937":["Frost Oil","alch",3829,2,[[3358,4],[3819,2],[3372,1]],200,0,"item",14634,2500,0,[["Bro'kin","Alterac Mountains","",1]],"",0],"6016":["Ghost Dye","alch",9210,2,[[8845,2],[4342,1],[8925,1]],245,0,"item",9302,9000,0,[["Logannas","Feralas","A",1],["Bronk","Feralas","H",1]],"",0],"54453":["Cerulean Dye","alch",249409,1,[[249399,2],[3371,1]],50,0,"trainer",0,0,0,[],"",0],"54454":["Magenta Dye","alch",249430,1,[[249424,2],[3372,1]],130,0,"trainer",0,0,0,[],"",0],"54455":["Viridian Dye","alch",249431,1,[[249274,2],[8925,1]],230,0,"trainer",0,0,0,[],"",0],"9977":["Flask of Petrification","alch",13506,1,[[13423,30],[13465,10],[13468,1],[8925,1]],300,0,"item",13518,0,1,[],"Drops from Frostmaul Giants in Winterspring (0.1%), and found in treasure chests",0],"9978":["Flask of the Titans","alch",13510,1,[[8846,20],[13423,6],[13468,1],[8925,1]],300,0,"item",13519,0,1,[],"Drops from General Drakkisath in Blackrock Spire (3%)",0],"9979":["Flask of Distilled Wisdom","alch",13511,1,[[13463,20],[13467,6],[13468,1],[8925,1]],300,0,"item",13520,40000,1,[["Pix Xizzix","Stranglethorn Vale","",0]],"",0],"9980":["Flask of Supreme Power","alch",13512,1,[[13463,20],[13465,6],[13468,1],[8925,1]],300,0,"item",13521,0,1,[],"Drops from Ras Frostwhisper in Scholomance (4%)",0],"9981":["Flask of Chromatic Resistance","alch",13513,1,[[13467,20],[13465,6],[13468,1],[8925,1]],300,0,"item",13522,40000,1,[["Pix Xizzix","Stranglethorn Vale","",0]],"",0],"58410":["Flask of Natural Accuracy","alch",274273,1,[[248822,1],[248821,12],[13464,9],[18256,1]],300,0,"item",274277,0,0,[],"",0],"58411":["Flask of Natural Aggression","alch",274274,1,[[248822,1],[248821,18],[13465,6],[18256,1]],300,0,"item",274278,0,0,[],"",0],"58412":["Flask of Natural Precision","alch",274275,1,[[248822,1],[248823,12],[13463,9],[18256,1]],300,0,"item",274279,0,0,[],"",0],"58413":["Flask of Natural Swiftness","alch",274276,1,[[248822,1],[248823,18],[13467,6],[18256,1]],300,0,"item",274280,0,0,[],"",0],"52646":["Mana Well","alch",279956,1,[[2447,1],[3371,1]],20,0,"trainer",0,0,0,[],"",0],"57006":["Fermenter","alch",279970,1,[[3372,1],[3356,1],[2452,1]],140,0,"item",273085,1500,1,[["Happy Camper","Dun Morogh","",0]],"",0],"54191":["Minor Healing Potion","fa",118,1,[[3371,1],[2678,1],[2447,1]],1,0,"trainer",0,0,0,[],"",0],"54192":["Lesser Healing Potion","fa",858,1,[[3371,1],[2678,2],[2450,1]],55,0,"trainer",0,0,0,[],"",0],"54193":["Healing Potion","fa",929,1,[[3372,1],[2692,1],[2453,1]],110,0,"trainer",0,0,0,[],"",0],"54194":["Greater Healing Potion","fa",1710,1,[[3372,1],[2692,3],[3357,1]],155,0,"item",255723,0,1,[],"",0],"54195":["Superior Healing Potion","fa",3928,1,[[8925,1],[3713,1],[8838,1]],215,0,"item",255725,0,1,[],"",0],"54196":["Major Healing Potion","fa",13446,1,[[8925,1],[3713,3],[13464,1]],275,0,"item",255729,80000,1,[["Pexmit","Mount Hyjal","",0]],"",0],"6004":["Goblin Rocket Fuel","alch",9061,2,[[4625,1],[9260,1],[3372,1]],210,0,"item",10644,0,1,[],"Engineers craft this recipe, so look for it on the Auction House",0],"2359":["Bolt of Linen Cloth","tail",2996,1,[[2589,2]],1,0,"trainer",0,0,0,[],"",0],"2370":["Bolt of Woolen Cloth","tail",2997,1,[[2592,3]],75,0,"trainer",0,0,0,[],"",0],"2376":["Bolt of Silk Cloth","tail",4305,1,[[4306,4]],125,0,"trainer",0,0,0,[],"",0],"2377":["Bolt of Mageweave","tail",4339,1,[[4338,5]],175,0,"trainer",0,0,0,[],"",0],"10396":["Bolt of Runecloth","tail",14048,1,[[14047,5]],250,0,"trainer",0,0,0,[],"",0],"10487":["Mooncloth","tail",14342,1,[[14256,2]],230,0,"item",14526,20000,0,[["Qia","Winterspring","",0]],"",0],"2360":["Linen Cloak","tail",2570,1,[[2996,1],[2320,1]],1,0,"trainer",0,0,0,[],"",0],"2367":["Reinforced Linen Cape","tail",2580,1,[[2996,2],[2320,3]],60,0,"trainer",0,0,0,[],"",0],"2371":["Woolen Cape","tail",2584,1,[[2997,1],[2321,1]],75,0,"trainer",0,0,0,[],"",0],"2382":["Heavy Woolen Cloak","tail",4311,1,[[2997,3],[2321,2],[5498,2]],80,0,"item",4346,0,1,[],"it can drop from enemies anywhere",0],"2397":["Long Silken Cloak","tail",4326,1,[[4305,4],[3827,1],[4291,1]],185,0,"trainer",0,0,0,[],"",0],"2398":["Icy Cloak","tail",4327,1,[[4339,3],[4291,2],[3829,1],[4337,2]],165,0,"item",4355,1500,1,[["Ghok'kah","Dustwallow Marsh","H",1],["Micha Yance","Hillsbrad Foothills","A",1]],"",0],"3973":["Pearl-clasped Cloak","tail",5542,1,[[2997,3],[2321,2],[5498,1]],90,0,"trainer",0,0,0,[],"",0],"4870":["Azure Silk Cloak","tail",7053,1,[[4305,3],[6260,2],[2321,2]],140,0,"item",7089,1500,0,[["Brienna Starglow","Feralas","A",1],["Jun'ha","Arathi Highlands","H",1]],"",0],"4871":["Crimson Silk Cloak","tail",7056,1,[[4305,5],[2604,2],[6371,2],[4291,1]],145,0,"item",7087,1200,0,[["Super-Seller 680","Desolace","",1],["Xizk Goodstitch","Stranglethorn Vale","",1]],"",0],"10404":["Runecloth Cloak","tail",13860,1,[[14048,4],[14227,1],[14341,1]],220,0,"item",14472,12000,0,[["Darnall","Moonglade","",1]],"",0],"10413":["Cindercloth Cloak","tail",14044,1,[[14048,5],[7078,1],[14341,1]],230,0,"item",14482,0,1,[],"it drops from Thaurissan Firewalker in Burning Steppes",0],"10417":["Brightcloth Cloak","tail",14103,1,[[14048,4],[3577,2],[14341,1]],230,0,"item",14484,0,1,[],"it can drop from enemies anywhere",0],"10419":["Cloak of Fire","tail",14134,1,[[14048,6],[7078,4],[7077,4],[7068,4],[14341,1]],235,0,"item",14486,0,0,[],"it drops from Overmaster Pyron in Blackrock Mountain",0],"12344":["Cloak of Warding","tail",18413,1,[[14048,12],[12809,4],[12360,1],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"13909":["Gaea's Embrace","tail",22660,1,[[19726,1],[14342,2],[12803,4],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"13910":["Glacial Cloak","tail",22658,1,[[22682,5],[14048,4],[7080,2],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"2361":["Brown Linen Vest","tail",2568,1,[[2996,1],[2320,1]],10,0,"trainer",0,0,0,[],"",0],"2362":["Red Linen Robe","tail",2572,1,[[2996,3],[2320,2],[2604,2]],25,0,"item",2598,0,1,[],"it can drop from enemies anywhere",0],"2368":["Barbaric Linen Vest","tail",2578,1,[[2996,4],[2318,1],[2321,1]],70,0,"trainer",0,0,0,[],"",0],"2372":["Green Woolen Vest","tail",2582,1,[[2997,2],[2321,2],[2605,1]],85,0,"trainer",0,0,0,[],"",0],"2374":["Gray Woolen Robe","tail",2585,1,[[2997,4],[2321,3],[4340,1]],80,0,"item",2601,0,1,[],"it can drop from enemies anywhere",0],"2395":["Azure Silk Vest","tail",4324,1,[[4305,5],[6260,4]],150,0,"trainer",0,0,0,[],"",0],"4021":["Lesser Wizard's Robe","tail",5766,1,[[4305,2],[2321,2],[3182,2]],135,0,"trainer",0,0,0,[],"",0],"4022":["Robes of Arcana","tail",5770,1,[[4305,4],[2321,2],[3182,2]],125,0,"item",5773,0,1,[],"it drops from Dark Strand Voidcaller in Darkshore; from Defias Enchanter in Duskwood",0],"4302":["Brown Linen Robe","tail",6238,1,[[2996,3],[2320,1]],30,0,"trainer",0,0,0,[],"",0],"4303":["White Linen Robe","tail",6241,1,[[2996,3],[2320,1],[2324,1]],30,0,"trainer",0,0,0,[],"",0],"4304":["Blue Linen Vest","tail",6240,1,[[2996,3],[2320,1],[6260,1]],35,0,"item",6270,200,1,[["Borya","Orgrimmar","H",1],["Valdaron","Darkshore","A",0],["Wrahk","The Barrens","H",1],["Tharynn Bouden","Elwynn Forest","A",1],["Constance Brisboise","Tirisfal Glades","H",1]],"",0],"4305":["Red Linen Vest","tail",6239,1,[[2996,3],[2320,1],[2604,1]],35,0,"item",6271,0,1,[],"it can drop from enemies anywhere",0],"4306":["Blue Linen Robe","tail",6242,1,[[2996,4],[2320,2],[6260,2]],45,0,"item",6272,300,1,[["Elynna","Darnassus","A",1],["Ranik","The Barrens","",1],["Wrahk","The Barrens","H",1],["Drake Lindgren","Elwynn Forest","A",1],["Andrew Hilbert","Silverpine Forest","H",1]],"",0],"4308":["Blue Overalls","tail",6263,1,[[2997,4],[2321,2],[6260,2]],75,0,"item",6274,400,1,[["Borya","Orgrimmar","H",1],["Yonada","The Barrens","H",1],["Alexandra Bolero","Stormwind","A",1],["Mallen Swain","Hillsbrad Foothills","H",1],["Gina MacGregor","Westfall","A",1]],"",0],"4311":["Greater Adept's Robe","tail",6264,1,[[2997,5],[2321,3],[2604,3]],90,0,"item",6275,800,1,[["Elynna","Darnassus","A",1],["Ranik","The Barrens","",1],["Millie Gregorian","Undercity","H",1],["Sheri Zipstitch","Duskwood","A",1],["Rann Flamespinner","Loch Modan","A",1],["Jennabink Powerseam","Wetlands","A",1]],"",0],"4852":["Earthen Vest","tail",7051,1,[[4305,3],[7067,1],[2321,2]],170,0,"trainer",0,0,0,[],"",0],"4869":["Green Silk Armor","tail",7065,1,[[4305,5],[2605,2],[4291,1]],130,0,"item",7090,0,1,[],"it can drop from enemies anywhere",0],"4872":["Crimson Silk Vest","tail",7058,1,[[4305,4],[2604,2],[2321,2]],185,0,"trainer",0,0,0,[],"",0],"4877":["Crimson Silk Robe","tail",7063,1,[[4305,8],[7068,4],[3827,2],[2604,4],[4291,1]],170,0,"item",7088,5000,0,[["Vizzklick","Tanaris","",1],["Vizzklick","Gadgetzan","",0]],"",0],"6580":["Black Mageweave Vest","tail",9998,1,[[4339,2],[4291,3]],205,0,"trainer",0,0,0,[],"",0],"6582":["Black Mageweave Robe","tail",10001,1,[[4339,3],[8343,1]],210,0,"trainer",0,0,0,[],"",0],"6585":["Shadoweave Robe","tail",10004,1,[[4339,3],[10285,2],[8343,1]],215,0,"trainer",0,0,0,[],"",0],"6586":["Red Mageweave Vest","tail",10007,1,[[4339,3],[2604,2],[8343,1]],180,0,"item",10300,0,1,[],"it can drop from enemies anywhere",0],"6600":["Cindercloth Robe","tail",10042,1,[[4339,5],[7077,2],[8343,2]],225,0,"trainer",0,0,0,[],"",0],"6601":["Dreamweave Vest","tail",10021,1,[[4339,6],[8153,6],[10286,2],[8343,2]],225,0,"trainer",0,0,0,[],"",0],"10398":["Frostweave Tunic","tail",13869,1,[[14048,5],[7079,2],[14341,1]],210,0,"item",14466,0,1,[],"it can drop from enemies anywhere",0],"10399":["Frostweave Robe","tail",13868,1,[[14048,5],[7079,2],[14341,1]],210,0,"item",14467,0,1,[],"it can drop from enemies anywhere",0],"10400":["Runecloth Robe","tail",13858,1,[[14048,5],[14227,1],[14341,1]],215,0,"item",14469,12000,0,[["Darnall","Moonglade","",1]],"",0],"10402":["Runecloth Tunic","tail",13857,1,[[14048,5],[14227,1],[14341,1]],215,0,"item",14470,0,1,[],"it can drop from enemies anywhere",0],"10403":["Cindercloth Vest","tail",14042,1,[[14048,5],[7077,3],[14341,1]],215,0,"item",14471,0,1,[],"it drops from Twilight Fire Guard in Searing Gorge",0],"10410":["Brightcloth Robe","tail",14100,1,[[14048,5],[3577,2],[14341,1]],225,0,"item",14478,0,1,[],"it can drop from enemies anywhere",0],"10411":["Ghostweave Vest","tail",14141,1,[[14048,6],[9210,4],[14227,1],[14341,1]],225,0,"item",14480,0,1,[],"it drops from Unseen Servant in Eastern Plaguelands",0],"10423":["Robe of Winter Night","tail",14136,1,[[14048,10],[14256,12],[12808,4],[7080,4],[14341,1]],245,0,"item",14493,0,0,[],"it drops from Cobalt Mageweaver in Winterspring",0],"10432":["Wizardweave Robe","tail",14128,1,[[14048,8],[11176,2],[14341,1]],255,0,"item",14500,0,1,[],"it drops from Dark Caster in Eastern Plaguelands",0],"10433":["Mooncloth Vest","tail",14138,1,[[14048,6],[14342,4],[14341,1]],270,0,"item",14501,0,1,[],"it can drop from enemies anywhere",0],"10437":["Felcloth Robe","tail",14106,1,[[14048,8],[14256,8],[12662,4],[14341,2]],260,0,"item",14506,0,1,[],"it can drop from enemies anywhere",0],"12349":["Mooncloth Robe","tail",18486,1,[[14048,6],[14342,4],[13926,2],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"12692":["Flarecore Robe","tail",19156,1,[[14342,10],[17010,2],[17011,3],[7078,6],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"12818":["Bloodvine Vest","tail",19682,1,[[14342,3],[19726,5],[12804,4],[14048,4],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"13912":["Glacial Vest","tail",22652,1,[[22682,7],[14048,8],[7080,6],[14227,8]],300,0,"trainer",0,0,0,[],"",0],"13952":["Sylvan Vest","tail",22756,1,[[14048,4],[19726,2],[12803,2],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"55541":["Earthenweave Vest","tail",254121,1,[[14048,8],[7076,1],[14341,1]],250,0,"item",254122,0,1,[],"it drops from Suffering Highborne in Winterspring",0],"58751":["Cloudy Stormsewn Vest","tail",277010,1,[[2996,5],[2320,2]],60,0,"item",276946,0,0,[],"",0],"58757":["Azure Stormsewn Vest","tail",277034,1,[[2996,5],[2320,2]],60,0,"item",276970,0,0,[],"",0],"59524":["Green Winter Clothes","tail",34087,1,[[14048,4],[2997,1],[2605,2],[14341,1]],250,0,"item",34261,0,0,[],"",0],"59525":["Red Winter Clothes","tail",34085,1,[[14048,4],[2997,1],[2604,2],[14341,1]],250,0,"item",34319,0,0,[],"",0],"2363":["Linen Boots","tail",2569,1,[[2996,3],[2320,1],[2318,1]],65,0,"trainer",0,0,0,[],"",0],"2373":["Woolen Boots","tail",2583,1,[[2997,4],[2321,2],[2318,2]],95,0,"trainer",0,0,0,[],"",0],"2383":["Soft-soled Linen Boots","tail",4312,1,[[2996,5],[2318,2],[2321,1]],80,0,"trainer",0,0,0,[],"",0],"2384":["Red Woolen Boots","tail",4313,1,[[2997,4],[2318,2],[2321,1],[2604,2]],75,0,"item",4345,0,1,[],"it can drop from enemies anywhere",0],"2391":["Spidersilk Boots","tail",4320,1,[[4305,2],[2319,4],[3182,4],[5500,1]],125,0,"trainer",0,0,0,[],"",0],"2392":["Spider Silk Slippers","tail",4321,1,[[4305,3],[3182,1],[2321,2]],115,0,"item",4350,0,1,[],"it can drop from enemies anywhere",0],"2396":["Boots of the Enchanter","tail",4325,1,[[4305,4],[4291,1],[4337,2]],140,0,"item",4352,0,1,[],"it can drop from enemies anywhere",0],"6577":["Simple Linen Boots","tail",10046,1,[[2996,2],[2318,1],[2320,1]],20,0,"trainer",0,0,0,[],"",0],"6604":["Black Mageweave Boots","tail",10026,1,[[4339,3],[8343,2],[4304,2]],230,0,"trainer",0,0,0,[],"",0],"6613":["Shadoweave Boots","tail",10031,1,[[4339,6],[10285,6],[8343,3],[4304,2]],240,0,"trainer",0,0,0,[],"",0],"6619":["Cindercloth Boots","tail",10044,1,[[4339,5],[7077,1],[8343,3],[4304,2]],245,0,"trainer",0,0,0,[],"",0],"6621":["Stormcloth Boots","tail",10039,1,[[4339,6],[7079,6],[8343,3],[4304,2]],205,0,"item",254686,0,1,[],"it drops from Hatecrest Serpent Guard in Feralas",0],"10420":["Runecloth Boots","tail",13864,1,[[14048,4],[14227,2],[8170,4],[14341,1]],235,0,"item",14488,20000,0,[["Darnall","Moonglade","",1]],"",0],"10424":["Felcloth Boots","tail",14108,1,[[14048,6],[14256,4],[8170,4],[14341,1]],240,0,"item",14492,0,1,[],"it can drop from enemies anywhere",0],"10957":["Mooncloth Boots","tail",15802,1,[[14048,6],[14342,4],[7971,2],[14341,1]],290,0,"trainer",0,0,0,[],"",0],"12689":["Argent Boots","tail",19056,1,[[14048,6],[12810,4],[13926,2],[12809,2],[14227,2]],290,0,"trainer",0,0,0,[],"",0],"12816":["Bloodvine Boots","tail",19684,1,[[14342,3],[19726,3],[12810,4],[14048,4],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"13074":["Runed Stygian Boots","tail",20537,1,[[14048,4],[20520,6],[14256,4],[12810,2],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"55487":["Earthen Silk Slippers","tail",254013,1,[[4305,4],[7067,1],[2321,2],[4234,2]],145,0,"item",254014,0,1,[],"it drops from Witherbark Troll in Arathi Highlands",0],"55527":["Earthenweave Boots","tail",254093,1,[[14048,4],[7076,2],[8170,2],[14341,1]],225,0,"item",254094,0,1,[],"it drops from Elder Rage Scar in Feralas",0],"58571":["Venomspew Footpads","tail",275606,1,[[14048,5],[14343,1],[7082,3],[14341,6]],295,0,"item",275582,75000,0,[["Mishta","Silithus","",0]],"",0],"58574":["Swarmtender's Footpads","tail",275609,1,[[14048,5],[14343,1],[7080,3],[14341,6]],295,0,"item",275585,75000,0,[["Mishta","Silithus","",0]],"",0],"58756":["Cloudy Stormsewn Shoes","tail",277015,1,[[2996,4],[2320,3]],55,0,"item",276951,0,0,[],"",0],"58762":["Azure Stormsewn Shoes","tail",277039,1,[[2996,4],[2320,3]],55,0,"item",276975,0,0,[],"",0],"2364":["Red Linen Shirt","tail",2575,1,[[2996,2],[2320,1],[2604,1]],40,0,"trainer",0,0,0,[],"",0],"2365":["White Linen Shirt","tail",2576,1,[[2996,1],[2320,1],[2324,1]],1,0,"trainer",0,0,0,[],"",0],"2366":["Blue Linen Shirt","tail",2577,1,[[2996,2],[2320,1],[6260,1]],40,0,"trainer",0,0,0,[],"",0],"2369":["Green Linen Shirt","tail",2579,1,[[2996,3],[2321,1],[2605,1]],70,0,"trainer",0,0,0,[],"",0],"2375":["Gray Woolen Shirt","tail",2587,1,[[2997,2],[2321,1],[4340,1]],100,0,"trainer",0,0,0,[],"",0],"2401":["Stylish Red Shirt","tail",4330,1,[[2997,3],[2604,2],[2321,1]],110,0,"trainer",0,0,0,[],"",0],"2403":["Bright Yellow Shirt","tail",4332,1,[[4305,1],[4341,1],[2321,1]],110,0,"item",14627,720,0,[["Danielle Zipstitch","Duskwood","A",1]],"",0],"2404":["Dark Silk Shirt","tail",4333,1,[[4305,2],[4340,2],[2321,1]],120,0,"item",6401,1100,0,[["Sheri Zipstitch","Duskwood","A",1],["Mallen Swain","Hillsbrad Foothills","H",1]],"",0],"2405":["Formal White Shirt","tail",4334,1,[[4305,3],[2324,2],[2321,1]],170,0,"trainer",0,0,0,[],"",0],"2406":["Rich Purple Silk Shirt","tail",4335,1,[[4305,4],[4342,1],[4291,1]],150,0,"item",4354,0,1,[],"it can drop from enemies anywhere",0],"2407":["Black Swashbuckler's Shirt","tail",4336,1,[[4305,5],[2325,1],[4291,1]],165,0,"item",10728,1500,0,[["Narkk","Stranglethorn Vale","",1]],"",0],"2409":["Brown Linen Shirt","tail",4344,1,[[2996,1],[2320,1]],1,0,"trainer",0,0,0,[],"",0],"4408":["Stylish Blue Shirt","tail",6384,1,[[2997,4],[6260,2],[4340,1],[2321,1]],95,0,"item",6390,0,1,[],"it can drop from enemies anywhere",0],"4409":["Stylish Green Shirt","tail",6385,1,[[2997,4],[2605,2],[4340,1],[2321,1]],95,0,"item",6391,0,1,[],"it can drop from enemies anywhere",0],"4714":["Red Swashbuckler's Shirt","tail",6796,1,[[4305,3],[2604,2],[4291,1]],175,0,"trainer",0,0,0,[],"",0],"4715":["White Swashbuckler's Shirt","tail",6795,1,[[4305,3],[2324,2],[4291,1]],160,0,"trainer",0,0,0,[],"",0],"6589":["Orange Mageweave Shirt","tail",10056,1,[[4339,1],[6261,1],[8343,1]],215,0,"trainer",0,0,0,[],"",0],"6592":["Orange Martial Shirt","tail",10052,1,[[4339,2],[6261,2],[8343,1]],185,0,"item",10311,3000,1,[["Elynna","Darnassus","A",1],["Mahu","Thunder Bluff","H",1]],"",0],"6606":["Lavender Mageweave Shirt","tail",10054,1,[[4339,2],[4342,2],[8343,2]],190,0,"item",10314,4000,1,[["Borya","Orgrimmar","H",1],["Outfitter Eric","Ironforge","A",1]],"",0],"6611":["Pink Mageweave Shirt","tail",10055,1,[[4339,3],[10290,1],[8343,1]],195,0,"item",10317,4000,1,[["Borya","Orgrimmar","H",1],["Outfitter Eric","Ironforge","A",1]],"",0],"12141":["Green Holiday Shirt","tail",17723,1,[[4305,5],[2605,4],[4291,1]],155,0,"item",17724,0,1,[],"a quest gives it",0],"2378":["Heavy Linen Gloves","tail",4307,1,[[2996,2],[2320,1]],35,0,"trainer",0,0,0,[],"",0],"2381":["Heavy Woolen Gloves","tail",4310,1,[[2997,3],[2321,1]],85,0,"trainer",0,0,0,[],"",0],"2389":["Gloves of Meditation","tail",4318,1,[[2997,4],[2321,3],[3383,1]],130,0,"trainer",0,0,0,[],"",0],"2390":["Azure Silk Gloves","tail",4319,1,[[4305,3],[4234,2],[6260,2],[2321,2]],120,0,"item",7114,1000,0,[["Kireena","Desolace","H",1],["Wenna Silkbeard","Wetlands","A",1]],"",0],"2402":["Phoenix Gloves","tail",4331,1,[[2997,4],[5500,1],[2321,4],[2324,2]],100,0,"item",4348,0,1,[],"it can drop from enemies anywhere",0],"4867":["Hands of Darkness","tail",7047,1,[[4305,3],[4234,2],[6048,2],[2321,2]],120,0,"item",7092,0,1,[],"it can drop from enemies anywhere",0],"4868":["Truefaith Gloves","tail",7049,1,[[4305,3],[4234,2],[929,4],[2321,1]],125,0,"item",7091,0,1,[],"it drops from Seeker Aqualon in Redridge Mountains, and it can also drop anywhere",0],"4878":["Crimson Silk Gloves","tail",7064,1,[[4305,6],[7068,2],[6371,2],[4304,2],[2604,4],[4291,2]],210,0,"trainer",0,0,0,[],"",0],"6584":["Black Mageweave Gloves","tail",10003,1,[[4339,2],[8343,2]],215,0,"trainer",0,0,0,[],"",0],"6591":["Stormcloth Gloves","tail",10011,1,[[4339,3],[7079,2],[8343,2]],185,0,"item",254682,0,0,[],"a quest gives it",0],"6597":["Red Mageweave Gloves","tail",10018,1,[[4339,3],[2604,2],[8343,2]],190,0,"item",10312,0,1,[],"it can drop from enemies anywhere",0],"6598":["Dreamweave Gloves","tail",10019,1,[[4339,4],[8153,4],[10286,2],[8343,2]],225,0,"trainer",0,0,0,[],"",0],"6602":["Shadoweave Gloves","tail",10023,1,[[4339,5],[10285,5],[8343,2]],225,0,"trainer",0,0,0,[],"",0],"10406":["Frostweave Gloves","tail",13870,1,[[14048,3],[7080,1],[14341,1]],215,0,"item",14474,0,1,[],"it can drop from enemies anywhere",0],"10407":["Cindercloth Gloves","tail",14043,1,[[14048,4],[7077,3],[14341,1]],225,0,"item",14476,0,1,[],"it drops from Twilight Fire Guard in Searing Gorge",0],"10408":["Brightcloth Gloves","tail",14101,1,[[14048,4],[3577,2],[14341,1]],225,0,"item",14479,0,1,[],"it can drop from enemies anywhere",0],"10409":["Ghostweave Gloves","tail",14142,1,[[14048,4],[9210,2],[14227,1],[14341,1]],225,0,"item",14477,0,1,[],"it drops from Lingering Highborne in Azshara; from Unseen Servant in Eastern Plaguelands",0],"10412":["Runecloth Gloves","tail",13863,1,[[14048,4],[8170,4],[14341,1]],230,0,"item",14481,16000,0,[["Qia","Winterspring","",1]],"",0],"10440":["Gloves of Spell Mastery","tail",14146,1,[[14048,10],[14342,8],[9210,8],[13926,4],[12364,4],[12810,6],[14341,2],[249431,10]],295,0,"item",14511,0,1,[],"it can drop from enemies anywhere",0],"11857":["Flarecore Gloves","tail",16979,1,[[14048,8],[17010,6],[7078,4],[12810,2],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"12341":["Felcloth Gloves","tail",18407,1,[[14048,12],[14256,20],[12662,6],[12808,8],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"12342":["Inferno Gloves","tail",18408,1,[[14048,12],[7078,10],[7910,2],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"12343":["Mooncloth Gloves","tail",18409,1,[[14048,12],[14342,6],[13926,2],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"13911":["Glacial Gloves","tail",22654,1,[[22682,5],[14048,4],[7080,4],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"55489":["Earthen Silk Gloves","tail",254017,1,[[4305,5],[7067,2],[4291,2]],160,0,"item",254018,0,1,[],"it drops from Bloodscalp Mystic in Stranglethorn Vale",0],"55491":["Gilded Handwraps","tail",254021,1,[[4339,6],[8343,4],[249430,2],[249409,1],[3577,4]],165,0,"item",254022,0,1,[],"it drops from Saltscale Oracle in Stranglethorn Vale",0],"55518":["Earthenweave Gloves","tail",254075,1,[[14048,6],[7076,1],[14341,1]],215,0,"item",254076,0,1,[],"it drops from Inferno Elemental in Searing Gorge",0],"58569":["Venomspew Gloves","tail",275604,1,[[14048,4],[14343,1],[7082,3],[14341,6]],285,0,"item",275580,75000,0,[["Mishta","Silithus","",0]],"",0],"58572":["Swarmtender's Gloves","tail",275607,1,[[14048,4],[14343,1],[7080,3],[14341,6]],285,0,"item",275583,75000,0,[["Mishta","Silithus","",0]],"",0],"58753":["Cloudy Stormsewn Handwraps","tail",277012,1,[[2996,4],[2320,4]],55,0,"item",276948,0,0,[],"",0],"58759":["Azure Stormsewn Handwraps","tail",277036,1,[[2996,4],[2320,4]],55,0,"item",276972,0,0,[],"",0],"2379":["Green Linen Bracers","tail",4308,1,[[2996,3],[2320,2],[2605,1]],60,0,"trainer",0,0,0,[],"",0],"12303":["Flarecore Wraps","tail",18263,1,[[14342,6],[17010,8],[7078,2],[12810,6],[14341,4]],300,0,"trainer",0,0,0,[],"",0],"13913":["Glacial Wrists","tail",22655,1,[[22682,4],[14048,2],[7080,2],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"49305":["Phoenix Bindings","tail",210781,1,[[2997,6],[814,2],[2321,2]],125,0,"item",211247,0,0,[],"it drops from Burning Blade Augur in Desolace",0],"55490":["Earthen Silk Cuffs","tail",254019,1,[[4305,4],[7067,1],[4291,1]],165,0,"item",254020,0,1,[],"it drops from Mirefin Murloc in Dustwallow Marsh",0],"55542":["Runecloth Cuffs","tail",254123,1,[[14048,5],[14227,1],[14341,1]],250,0,"item",254124,0,0,[],"a quest gives it",0],"55546":["Earthenweave Cuffs","tail",254131,1,[[14048,5],[7076,1],[14341,1]],255,0,"item",254132,0,1,[],"it drops from Tortured Druid in Silithus",0],"58752":["Cloudy Stormsewn Cuffs","tail",277011,1,[[2996,3],[2320,3]],50,0,"item",276947,0,0,[],"",0],"58758":["Azure Stormsewn Cuffs","tail",277035,1,[[2996,3],[2320,3]],50,0,"item",276971,0,0,[],"",0],"2380":["Handstitched Linen Britches","tail",4309,1,[[2996,4],[2321,2]],70,0,"trainer",0,0,0,[],"",0],"2387":["Heavy Woolen Pants","tail",4316,1,[[2997,5],[2321,4]],110,0,"trainer",0,0,0,[],"",0],"2388":["Phoenix Pants","tail",4317,1,[[2997,6],[5500,1],[2321,3]],100,0,"item",4349,0,1,[],"it can drop from enemies anywhere",0],"2408":["Brown Linen Pants","tail",4343,1,[[2996,2],[2320,1]],30,0,"trainer",0,0,0,[],"",0],"4849":["Azure Silk Pants","tail",7046,1,[[4305,4],[6260,2],[2321,3]],140,0,"trainer",0,0,0,[],"",0],"4876":["Crimson Silk Pantaloons","tail",7062,1,[[4305,4],[2604,2],[4291,2]],195,0,"trainer",0,0,0,[],"",0],"6576":["Simple Linen Pants","tail",10045,1,[[2996,1],[2320,1]],1,0,"trainer",0,0,0,[],"",0],"6578":["Simple Kilt","tail",10047,1,[[2996,4],[2321,1]],75,0,"trainer",0,0,0,[],"",0],"6579":["Colorful Kilt","tail",10048,1,[[2997,5],[2604,3],[2321,1]],70,0,"item",10316,0,1,[],"it can drop from enemies anywhere",0],"6581":["Black Mageweave Leggings","tail",9999,1,[[4339,2],[4291,3]],205,0,"trainer",0,0,0,[],"",0],"6583":["Shadoweave Pants","tail",10002,1,[[4339,3],[10285,2],[8343,1]],210,0,"trainer",0,0,0,[],"",0],"6588":["Red Mageweave Pants","tail",10009,1,[[4339,3],[2604,2],[8343,1]],180,0,"item",10302,0,1,[],"it can drop from enemies anywhere",0],"6590":["Stormcloth Pants","tail",10010,1,[[4339,4],[7079,2],[8343,2]],185,0,"item",254681,0,1,[],"it drops from Maraudine Stormer in Desolace",0],"10416":["Felcloth Pants","tail",14107,1,[[14048,5],[14256,4],[14341,1]],230,0,"item",14483,15200,0,[["Lorelae Wintersong","Moonglade","",1]],"",0],"10418":["Wizardweave Leggings","tail",14132,1,[[14048,6],[11176,1],[14341,1]],230,0,"item",14485,0,1,[],"it drops from Dark Summoner in Eastern Plaguelands",0],"10421":["Frostweave Pants","tail",13871,1,[[14048,6],[7080,1],[14341,1]],235,0,"item",14489,0,1,[],"it can drop from enemies anywhere",0],"10422":["Cindercloth Pants","tail",14045,1,[[14048,6],[7078,1],[14341,1]],235,0,"item",14490,0,1,[],"it drops from Thaurissan Firewalker in Burning Steppes",0],"10425":["Runecloth Pants","tail",13865,1,[[14048,6],[14227,2],[14341,1]],240,0,"item",14491,0,1,[],"it can drop from enemies anywhere",0],"10426":["Brightcloth Pants","tail",14104,1,[[14048,6],[3577,4],[14227,1],[14341,1]],245,0,"item",14494,0,1,[],"it can drop from enemies anywhere",0],"10427":["Mooncloth Leggings","tail",14137,1,[[14048,6],[14342,4],[14341,1]],245,0,"item",14497,0,1,[],"it can drop from enemies anywhere",0],"10428":["Ghostweave Pants","tail",14144,1,[[14048,6],[9210,4],[14341,1]],245,0,"item",14495,0,1,[],"it drops from Spectral Citizen in Eastern Plaguelands",0],"12693":["Flarecore Leggings","tail",19165,1,[[14342,8],[17010,5],[17011,3],[7078,10],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"12817":["Bloodvine Leggings","tail",19683,1,[[14342,4],[19726,4],[12804,4],[14048,4],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"13075":["Runed Stygian Leggings","tail",20538,1,[[14048,6],[20520,8],[14256,6],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"55480":["Earthen Leggings","tail",253999,1,[[4305,4],[7067,1],[2321,2]],140,0,"item",254000,0,1,[],"it drops from Gravelsnout Surveyor in Thousand Needles",0],"55543":["Earthenweave Leggings","tail",254125,1,[[14048,6],[7076,2],[14341,1]],245,0,"item",254126,0,1,[],"it drops from Irontree Stomper in Felwood",0],"58755":["Cloudy Stormsewn Leggings","tail",277014,1,[[2996,5],[2320,2]],60,0,"item",276950,0,0,[],"",0],"58761":["Azure Stormsewn Leggings","tail",277038,1,[[2996,5],[2320,2]],60,0,"item",276974,0,0,[],"",0],"2385":["Double-stitched Woolen Shoulders","tail",4314,1,[[2997,3],[2321,2]],110,0,"trainer",0,0,0,[],"",0],"2386":["Reinforced Woolen Shoulders","tail",4315,1,[[2997,6],[2319,2],[2321,2]],95,0,"item",4347,0,1,[],"it can drop from enemies anywhere",0],"4856":["Green Silken Shoulders","tail",7057,1,[[4305,5],[4291,2]],180,0,"trainer",0,0,0,[],"",0],"4873":["Crimson Silk Shoulders","tail",7059,1,[[4305,5],[6371,2],[2604,2],[4291,2]],155,0,"item",7084,0,1,[],"it can drop from enemies anywhere",0],"4874":["Azure Shoulders","tail",7060,1,[[4305,6],[7072,2],[6260,2],[4291,2]],155,0,"item",7085,0,1,[],"it can drop from enemies anywhere",0],"6605":["Black Mageweave Shoulders","tail",10027,1,[[4339,3],[8343,2]],230,0,"trainer",0,0,0,[],"",0],"6607":["Shadoweave Shoulders","tail",10028,1,[[4339,5],[10285,4],[8343,2]],235,0,"trainer",0,0,0,[],"",0],"6609":["Red Mageweave Shoulders","tail",10029,1,[[4339,4],[2604,2],[8343,3]],195,0,"item",10315,0,1,[],"it can drop from enemies anywhere",0],"6618":["Stormcloth Shoulders","tail",10038,1,[[4339,5],[7079,6],[8343,3]],200,0,"item",254685,0,1,[],"it drops from Glassweb Spider in Searing Gorge",0],"10434":["Mooncloth Shoulders","tail",14139,1,[[14048,5],[14342,5],[14341,1]],275,0,"item",14507,0,1,[],"it can drop from enemies anywhere",0],"10435":["Runecloth Shoulders","tail",13867,1,[[14048,7],[14227,2],[8170,4],[14341,1]],260,0,"item",14504,0,1,[],"it can drop from enemies anywhere",0],"10439":["Felcloth Shoulders","tail",14112,1,[[14048,7],[14256,6],[12662,4],[8170,4],[14341,2]],265,0,"item",14508,0,1,[],"it can drop from enemies anywhere",0],"11856":["Flarecore Mantle","tail",16980,1,[[14048,12],[17010,4],[17011,4],[12810,6],[14341,2]],300,0,"trainer",0,0,0,[],"",0],"12690":["Mantle of the Timbermaw","tail",19050,1,[[14342,5],[7076,5],[12803,5],[14227,2]],290,0,"item",19218,38000,0,[["Meilosh","Felwood","",0]],"",0],"12691":["Argent Shoulders","tail",19059,1,[[14342,5],[12809,2],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"13951":["Sylvan Shoulders","tail",22758,1,[[14048,2],[12803,4],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"55497":["Earthen Silk Shoulders","tail",254033,1,[[4305,6],[7067,2],[4291,3]],170,0,"item",254034,0,1,[],"it drops from Dustbelcher Mystic in Badlands",0],"55540":["Earthenweave Mantle","tail",254119,1,[[14048,6],[7076,1],[14341,1]],240,0,"item",254120,0,1,[],"it drops from Skeletal Terror in Western Plaguelands",0],"58764":["Cloudy Stormsewn Epaulets","tail",277047,1,[[4305,5],[11134,1],[8343,1],[2324,6]],175,0,"item",276983,0,0,[],"",0],"58766":["Azure Stormsewn Epaulets","tail",277055,1,[[4305,5],[11134,1],[8343,1],[6260,3]],175,0,"item",276991,0,0,[],"",0],"2393":["Enchanter's Cowl","tail",4322,1,[[4305,3],[2321,2],[4337,2]],130,0,"item",14630,1000,0,[["Xizk Goodstitch","Stranglethorn Vale","",1]],"",0],"2394":["Shadow Hood","tail",4323,1,[[4305,4],[4291,1],[3824,1]],135,0,"item",4351,0,1,[],"it can drop from enemies anywhere",0],"4850":["Azure Silk Hood","tail",7048,1,[[4305,2],[6260,2],[2321,1]],145,0,"trainer",0,0,0,[],"",0],"4851":["Silk Headband","tail",7050,1,[[4305,3],[2321,2]],160,0,"trainer",0,0,0,[],"",0],"6587":["White Bandit Mask","tail",10008,1,[[4339,1],[2324,1],[8343,1]],180,0,"item",10301,0,1,[],"it can drop from enemies anywhere",0],"6603":["Black Mageweave Headband","tail",10024,1,[[4339,3],[8343,2]],230,0,"trainer",0,0,0,[],"",0],"6612":["Admiral's Hat","tail",10030,1,[[4339,3],[4589,6],[8343,2]],200,0,"item",10318,7000,1,[["Cowardly Crosby","Stranglethorn Vale","",1]],"",0],"6614":["Stormcloth Headband","tail",10032,1,[[4339,4],[7079,4],[8343,2]],200,0,"item",254684,0,1,[],"it drops from Firemane Flamecaller in Dustwallow Marsh",0],"6615":["Red Mageweave Headband","tail",10033,1,[[4339,4],[2604,2],[8343,2]],200,0,"item",10320,0,1,[],"it can drop from enemies anywhere",0],"6617":["Shadoweave Mask","tail",10025,1,[[4339,2],[10285,8],[8343,2]],200,0,"item",10463,0,1,[],"a quest gives it",0],"6623":["Dreamweave Circlet","tail",10041,1,[[4339,8],[8153,4],[10286,2],[8343,3],[6037,1],[1529,1]],250,0,"trainer",0,0,0,[],"",0],"10429":["Felcloth Hood","tail",14111,1,[[14048,5],[14256,4],[14341,1]],245,0,"item",14496,0,1,[],"it can drop from enemies anywhere",0],"10430":["Runecloth Headband","tail",13866,1,[[14048,4],[14227,2],[14341,1]],250,0,"item",14498,0,1,[],"it can drop from enemies anywhere",0],"10436":["Wizardweave Turban","tail",14130,1,[[14048,6],[11176,4],[7910,1],[14341,1]],260,0,"item",14505,0,1,[],"it drops from Dark Caster in Eastern Plaguelands",0],"10438":["Mooncloth Circlet","tail",14140,1,[[14048,4],[14342,6],[12800,1],[12810,2],[14341,2]],280,0,"item",14509,0,1,[],"it can drop from enemies anywhere",0],"13950":["Sylvan Crown","tail",22757,1,[[14048,4],[14342,2],[12803,2],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"55488":["Earthen Silk Hood","tail",254015,1,[[4305,4],[7067,2],[2321,2]],150,0,"item",254016,0,1,[],"it drops from Slitherblade Sea Witch in Desolace",0],"55549":["Earthenweave Crown","tail",254137,1,[[14048,6],[7076,3],[14341,1]],260,0,"item",254138,0,1,[],"it drops from Searing Ghoul in Western Plaguelands",0],"58763":["Cloudy Stormsewn Cowl","tail",277046,1,[[4305,7],[11134,2],[8343,1],[2324,8]],175,0,"item",276982,0,0,[],"",0],"58765":["Azure Stormsewn Cowl","tail",277054,1,[[4305,7],[11134,2],[8343,1],[6260,4]],175,0,"item",276990,0,0,[],"",0],"2399":["Spider Belt","tail",4328,1,[[4305,4],[4337,2],[7071,1]],145,0,"item",4353,0,1,[],"it can drop from enemies anywhere",0],"2400":["Star Belt","tail",4329,1,[[4339,4],[4234,4],[3864,1],[7071,1],[4291,1]],165,0,"item",4356,0,1,[],"it can drop from enemies anywhere",0],"4848":["Linen Belt","tail",7026,1,[[2996,1],[2320,1]],15,0,"trainer",0,0,0,[],"",0],"4853":["Azure Silk Belt","tail",7052,1,[[4305,4],[7070,1],[6260,2],[2321,2],[7071,1]],175,0,"trainer",0,0,0,[],"",0],"4855":["Crimson Silk Belt","tail",7055,1,[[4305,4],[7071,1],[2604,2],[4291,1]],175,0,"trainer",0,0,0,[],"",0],"4875":["Earthen Silk Belt","tail",7061,1,[[4305,5],[7067,4],[4234,4],[7071,1],[4291,2]],160,0,"item",7086,0,1,[],"it can drop from enemies anywhere",0],"10397":["Runecloth Belt","tail",13856,1,[[14048,3],[14341,1]],255,0,"trainer",0,0,0,[],"",0],"10405":["Ghostweave Belt","tail",14143,1,[[14048,3],[9210,2],[14227,1],[14341,1]],220,0,"item",14473,0,1,[],"it drops from Lingering Highborne in Azshara",0],"12340":["Belt of the Archmage","tail",18405,1,[[14048,16],[9210,8],[14342,8],[7080,10],[7078,10],[14344,4],[14341,6],[249431,10]],300,0,"trainer",0,0,0,[],"",0],"12688":["Wisdom of the Timbermaw","tail",19047,1,[[14048,8],[7076,3],[12803,3],[14227,2]],255,0,"item",19215,20900,0,[["Meilosh","Felwood","",0]],"",0],"13073":["Runed Stygian Belt","tail",20539,1,[[14048,2],[20520,6],[14256,2],[12810,2],[14227,2]],300,0,"trainer",0,0,0,[],"",0],"49819":["Invoker's Cord","tail",215366,1,[[4305,3],[1210,1],[2321,1],[4340,1]],150,0,"item",215369,0,1,[],"it drops from Skeletal Fiend in Duskwood",0],"55517":["Ghostweave Cord","tail",254073,1,[[14048,4],[9210,1],[14227,1],[14341,1]],215,0,"item",254074,0,1,[],"it drops from Haldarr Trickster in Azshara",0],"55519":["Earthenweave Cord","tail",254077,1,[[14048,4],[7076,2],[14341,1]],215,0,"item",254078,0,1,[],"it drops from Vilebranch Soothsayer in The Hinterlands",0],"58570":["Venomspew Cord","tail",275605,1,[[14048,6],[14343,1],[7082,3],[14341,6]],290,0,"item",275581,75000,0,[["Mishta","Silithus","",0]],"",0],"58573":["Swarmtender's Cord","tail",275608,1,[[14048,6],[14343,1],[7080,3],[14341,6]],290,0,"item",275584,75000,0,[["Mishta","Silithus","",0]],"",0],"58754":["Cloudy Stormsewn Cord","tail",277013,1,[[2996,3],[2320,3]],50,0,"item",276949,0,0,[],"",0],"58760":["Azure Stormsewn Cord","tail",277037,1,[[2996,3],[2320,3]],50,0,"item",276973,0,0,[],"",0],"4000":["Green Woolen Bag","tail",4241,1,[[2997,5],[2605,1],[2321,1]],75,0,"item",4292,0,1,[],"it can drop from enemies anywhere",0],"4001":["Linen Bag","tail",4238,1,[[2996,3],[2320,3]],45,0,"trainer",0,0,0,[],"",0],"4002":["Woolen Bag","tail",4240,1,[[2997,3],[2321,1]],80,0,"trainer",0,0,0,[],"",0],"4003":["Small Silk Pack","tail",4245,1,[[4305,3],[4234,2],[2321,3]],150,0,"trainer",0,0,0,[],"",0],"4019":["Red Linen Bag","tail",5762,1,[[2996,4],[2321,1],[2604,1]],50,0,"item",5771,200,1,[["Mahu","Thunder Bluff","H",1],["Valdaron","Darkshore","A",0],["Andrew Hilbert","Silverpine Forest","H",1],["Gina MacGregor","Westfall","A",1]],"it drops from Pyrewood Tailor and Moonrage Tailor in Silverpine Forest; from Defias Looter in Westfall",0],"4020":["Red Woolen Bag","tail",5763,1,[[2997,5],[2604,1],[2321,1]],90,0,"item",5772,500,1,[["Borya","Orgrimmar","H",1],["Mahu","Thunder Bluff","H",1],["Valdaron","Darkshore","A",0],["Kiknikle","The Barrens","H",1],["Wrahk","The Barrens","H",1],["Yonada","The Barrens","H",1],["Millie Gregorian","Undercity","H",1],["Zixil","Hillsbrad Foothills","",1],["Rann Flamespinner","Loch Modan","A",1],["Amy Davenport","Redridge Mountains","A",1],["Jennabink Powerseam","Wetlands","A",1]],"it drops from Hillsbrad Tailor in Hillsbrad Foothills; from Defias Renegade Mage in Westfall",0],"4023":["Green Silk Pack","tail",5764,1,[[4305,5],[4234,3],[2321,3],[2605,1]],140,0,"item",5774,0,1,[],"it can drop from enemies anywhere",0],"4024":["Black Silk Pack","tail",5765,1,[[4305,6],[2325,1],[2321,4]],150,0,"item",5775,0,1,[],"it drops from Theramore Infiltrator in Dustwallow Marsh; from Shadowy Assassin in Alterac Mountains",0],"6596":["Mageweave Bag","tail",10050,1,[[4339,4],[4291,2]],225,0,"trainer",0,0,0,[],"",0],"6610":["Red Mageweave Bag","tail",10051,1,[[4339,5],[2604,2],[8343,2]],235,0,"trainer",0,0,0,[],"",0],"10401":["Runecloth Bag","tail",14046,1,[[14048,5],[8170,2],[14341,1]],215,0,"item",14468,10800,1,[["Qia","Winterspring","",1]],"it drops from Ice Thistle Yeti in Winterspring",0],"10431":["Mooncloth Bag","tail",14155,1,[[14048,4],[14342,1],[14341,1],[249431,10],[249430,2],[249409,4]],255,0,"item",14499,0,1,[],"it can drop from enemies anywhere",0],"10441":["Bottomless Bag","tail",14156,1,[[14048,8],[14342,12],[14344,2],[249429,5],[249428,5],[249431,8],[14341,2]],300,0,"item",14510,0,1,[],"it can drop from enemies anywhere",0],"4708":["Simple Dress","tail",6786,1,[[2996,2],[2320,1],[6260,1],[2324,1]],40,0,"trainer",0,0,0,[],"",0],"4709":["White Woolen Dress","tail",6787,1,[[2997,3],[2324,4],[2321,1]],110,0,"trainer",0,0,0,[],"",0],"6608":["Simple Black Dress","tail",10053,1,[[4339,3],[2325,1],[8343,1],[2324,1]],235,0,"trainer",0,0,0,[],"",0],"6616":["Tuxedo Shirt","tail",10034,1,[[4339,4],[8343,2]],200,0,"item",10321,4500,1,[["Outfitter Eric","Ironforge","A",1],["Millie Gregorian","Undercity","H",1]],"",0],"6620":["Tuxedo Pants","tail",10035,1,[[4339,4],[8343,3]],140,0,"item",10323,4500,1,[["Outfitter Eric","Ironforge","A",1],["Millie Gregorian","Undercity","H",1]],"",0],"6622":["White Wedding Dress","tail",10040,1,[[4339,5],[8343,3]],140,0,"item",10325,10000,1,[["Mahu","Thunder Bluff","H",1],["Alexandra Bolero","Stormwind","A",1]],"",0],"6624":["Tuxedo Jacket","tail",10036,1,[[4339,5],[8343,3]],140,0,"item",10326,5000,1,[["Outfitter Eric","Ironforge","A",1],["Millie Gregorian","Undercity","H",1]],"",0],"13422":["Festival Dress","tail",21154,1,[[14048,4],[4625,2],[2604,2],[14341,1]],205,0,"item",21722,0,0,[],"a quest gives it",0],"13423":["Festival Suit","tail",21542,1,[[14048,4],[4625,2],[2604,2],[14341,1]],205,0,"item",21723,0,0,[],"a quest gives it",0],"12325":["Gordok Ogre Suit","tail",18258,1,[[14048,2],[8170,4],[18240,1],[14341,1]],285,0,"trainer",0,0,0,[],"",0],"13397":["Soul Pouch","tail",21340,1,[[14048,6],[8170,4],[7972,2],[14341,1]],215,0,"item",21358,12000,1,[["Vizzklick","Tanaris","",0],["Vizzklick","Gadgetzan","",0]],"",0],"13398":["Felcloth Bag","tail",21341,1,[[14256,12],[12810,6],[20520,2],[14227,4]],285,0,"trainer",0,0,0,[],"",0],"13399":["Core Felcloth Bag","tail",21342,1,[[14256,20],[17012,16],[19726,8],[7078,4],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"13811":["Enchanted Mageweave Pouch","tail",22246,1,[[4339,4],[11137,4],[8343,2]],190,0,"item",22307,0,1,[],"it can drop from enemies anywhere",0],"13812":["Enchanted Runecloth Bag","tail",22248,1,[[14048,5],[16203,2],[14341,2]],275,0,"trainer",0,0,0,[],"",0],"13813":["Big Bag of Enchantment","tail",22249,1,[[14048,6],[14344,4],[12810,4],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"13814":["Cenarion Herb Bag","tail",22251,1,[[14048,5],[8831,10],[11040,8],[14341,2]],275,0,"trainer",0,0,0,[],"",0],"13815":["Satchel of Cenarius","tail",22252,1,[[14048,6],[14342,2],[13468,1],[14227,4]],300,0,"trainer",0,0,0,[],"",0],"55366":["Linen Reagent Bag","tail",253664,1,[[2996,6],[2320,6]],5,0,"item",253665,150,1,[["Lohgan Eva","Duskwood","A",1],["Franklin Hamar","Redridge Mountains","A",0],["Vizzklick","Gadgetzan","",0]],"",0],"55367":["Woolen Reagent Bag","tail",253667,1,[[2997,3],[2321,1],[249409,1]],70,0,"item",253668,250,1,[["Lohgan Eva","Duskwood","A",1],["Franklin Hamar","Redridge Mountains","A",0],["Vizzklick","Gadgetzan","",0]],"",0],"55467":["Silk Reagent Bag","tail",253973,1,[[4305,3],[4234,2],[2321,3],[249409,3]],125,0,"item",253974,0,0,[],"a quest gives it",0],"55498":["Mageweave Reagent Bag","tail",254035,1,[[4339,2],[8343,2],[249430,1],[249409,1]],190,0,"item",254036,0,0,[],"",[60,"Friendly"]],"55520":["Runecloth Reagent Bag","tail",254079,1,[[14048,4],[8170,2],[14341,1],[249431,1]],215,0,"item",254080,0,0,[],"",[60,"Friendly"]],"55547":["Mooncloth Reagent Bag","tail",254133,1,[[14048,4],[14342,1],[14341,1],[249431,10],[249430,1],[249409,1]],255,0,"item",254134,0,0,[],"",0],"55550":["Bottomless Reagent Bag","tail",254139,1,[[14048,8],[14342,4],[14344,2],[249427,5],[14341,2],[249428,5],[249429,5]],300,0,"item",254140,0,1,[],"it drops from Venom Belcher in Stratholme and Stratholme",0],"7999":["Lesser Magic Wand","ench",11287,1,[[4470,1],[10938,1]],10,0,"trainer",0,0,0,[],"",0],"8000":["Greater Magic Wand","ench",11288,1,[[4470,1],[10938,2]],70,0,"trainer",0,0,0,[],"",0],"8001":["Lesser Mystic Wand","ench",11289,1,[[11291,1],[11134,1]],155,0,"trainer",0,0,0,[],"",0],"54413":["Twisted Nether Wand","ench",249144,1,[[11174,1],[11176,1],[11291,1]],185,0,"item",249487,0,0,[],"it drops from Boulderfist Magus in Arathi Highlands",0],"54430":["Dreambough Wand","ench",249234,1,[[11174,2],[11137,1],[11291,1]],215,0,"item",249512,0,0,[],"it drops from Dustbelcher Ogre Mage in Badlands",0],"54433":["Lesser Eternal Wand","ench",249232,1,[[16202,1],[11176,1],[11291,1]],245,0,"item",249515,0,0,[],"it drops from Muculent Ooze in Un'Goro Crater",0],"9597":["Enchanted Leather","ench",12810,1,[[8170,1],[16202,1]],250,0,"trainer",0,0,0,[],"",0],"9598":["Enchanted Thorium","ench",12655,1,[[12359,1],[11176,3]],250,0,"trainer",0,0,0,[],"",0],"13137":["Minor Wizard Oil","ench",20744,1,[[10940,1],[17034,1],[3371,1]],5,0,"item",20758,0,1,[],"it can drop from enemies anywhere",0],"13138":["Minor Mana Oil","ench",20745,1,[[11083,1],[17034,2],[3372,1]],150,0,"item",20752,0,1,[],"it can drop from enemies anywhere",0],"13139":["Lesser Wizard Oil","ench",20746,1,[[11137,1],[17035,2],[3372,1]],200,0,"item",20753,0,1,[],"it can drop from enemies anywhere",0],"13140":["Lesser Mana Oil","ench",20747,1,[[11176,1],[8831,1],[8925,1]],250,0,"trainer",0,0,0,[],"",0],"13141":["Wizard Oil","ench",20750,1,[[16204,3],[4625,2],[8925,1]],275,0,"trainer",0,0,0,[],"",0],"13142":["Brilliant Wizard Oil","ench",20749,1,[[14344,2],[4625,3],[18256,1]],300,0,"trainer",0,0,0,[],"",0],"13143":["Brilliant Mana Oil","ench",20748,1,[[14344,2],[8831,3],[18256,1]],300,0,"trainer",0,0,0,[],"",0],"54214":["Novice's Practice Wand","ench",247789,1,[[4470,1],[247786,1]],10,0,"trainer",0,0,0,[],"",0],"8002":["Greater Mystic Wand","ench",217287,1,[[11291,1],[11134,1],[11137,1]],175,1,"trainer",0,0,0,[],"",0]};

  /* Hand-written recipes for the other professions' price lists, plus every route recipe, so costs can fall back to crafting. */
  [[2840, [[2770, 1]]], [3576, [[2771, 1]]], [2841, [[2840, 1], [3576, 1]], 2], [2842, [[2775, 1]]], [3575, [[2772, 1]]], [2862, [[2835, 1]]],
    [2304, [[2318, 1]]], [2313, [[2319, 4], [2320, 1]]], [4231, [[783, 1], [4289, 1]]], [2997, [[2592, 3]]], [4238, [[2996, 3], [2320, 3]]],
    [4357, [[2835, 1]]], [4359, [[2840, 1]]], [4361, [[2840, 2], [2880, 1]]], [4364, [[2836, 1]]], [4371, [[2841, 2], [2880, 1]]],
    [10939, [[10938, 3]]], [11082, [[10998, 3]]]].forEach(function (c) { if (!CR[c[0]]) CR[c[0]] = { r: c[1], y: c[2] || 1 }; });
  Object.keys(RCP).forEach(function (rid) { var r = RCP[rid]; if (r[1] && !CR[r[1]]) CR[r[1]] = { r: r[3], y: r[2] || 1 }; });
  if (!CR[2318]) CR[2318] = { r: [[2934, 3]], y: 1 };
  var PROFS = [
    { k: 'alch', name: 'Herbalism and Alchemy',
      mats: ['Herbs, by the skill to pick them', 2447, 765, 2449, 785, 2450, 2452, 3820, 2453, 3355, 3369, 3356, 3357, 3818, 3821, 3358, 3819, 4625, 8831, 8836, 8838,
        8839, 8845, 8846, 13464, 13463, 13465, 13466, 13467, 13468,
        'Bonus finds while picking herbs', 249399, 249424, 249274, 268415, 268416, 268417, 268418,
        'Forever’s new endgame herbs', 248823, 248821, 248822,
        'Other materials', 8153, 730, 6359, 6371, 6370, 3371, 3372, 8925, 18256],
      crafts: [247754, 247755, 5997, 2454, 3382, 2455, 2456, 2458, 2457, 4596, 2459, 3383, 3385, 247239, 3390, 6371, 6373, 3827, 3825, 8951, 6052, 6149] },
    { k: 'fa', name: 'First Aid',
      mats: [2589, 2592, 4306, 4338, 14047, 2447, 2450, 2453, 3357, 2678, 2692, 3713, 3371, 3372, 8925],
      crafts: [1251, 2581, 3530, 3531, 6450, 6451, 8544, 8545, 14529, 14530, 118, 858, 929, 1710] },
    { k: 'mine', name: 'Mining and Blacksmithing', mats: [2770, 2771, 2775, 2772, 2835, 2836], crafts: [2840, 3576, 2841, 2842, 3575, 2862] },
    { k: 'lw', name: 'Skinning and Leatherworking', mats: [2934, 2318, 783, 2319, 4232, 4289, 2320], crafts: [2318, 2304, 2313, 4231] },
    { k: 'tail', name: 'Tailoring', mats: [2589, 2592, 4306, 2320], crafts: [2996, 2997, 4238] },
    { k: 'eng', name: 'Engineering', mats: [2835, 2836, 2840, 2841, 2880], crafts: [4357, 4359, 4361, 4364, 4371] },
    { k: 'ench', name: 'Enchanting', mats: [10940, 10938, 10978, 10998, 247786, 11083], crafts: [10939, 11082] }
  ];
  /* Herbalism skill each herb needs. Swiftthistle comes as a bonus from Mageroyal and Briarthorn. */
  var HERB = { 2447: 1, 765: 1, 2449: 15, 785: 50, 2450: 70, 2452: 50, 3820: 85, 2453: 100, 3355: 115, 3369: 120, 3356: 125, 3357: 150,
    3818: 160, 3821: 170, 3358: 185, 3819: 195, 4625: 205, 8831: 210, 8836: 220, 8838: 230, 8839: 235, 8845: 245, 8846: 250,
    13464: 260, 13463: 270, 13465: 280, 13466: 285, 13467: 290, 13468: 300 };
  var RANKS = [[75, 'Journeyman', 50, 10], [150, 'Expert', 125, 20], [225, 'Artisan', 200, 35]];
  var RANKS2 = [[75, 'Journeyman', 50, 10], [150, 'Expert', 125, 0], [225, 'Artisan', 225, 35]];  /* First Aid and Cooking */
  var SKORDER = ['alch', 'fa', 'cook', 'bs', 'lw', 'tail', 'eng', 'ench'];

  /* ---------- Whose guide: the character picked in the masthead, and the professions the Gold tab works out ---------- */
  var ME = (function () {  /* this character's line in the roster, as the last data load listed it */
    var r = store.get('wowf-roster', null), l = r && Array.isArray(r.chars) ? r.chars : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].slug === WHO) return l[i];
    return null;
  })();
  var RXK = { Alchemy: 'alch', 'First Aid': 'fa', Tailoring: 'tail', Enchanting: 'ench' };
  function profNames() {
    if (CH && Array.isArray(CH.profs) && CH.profs.length) return CH.profs.map(function (p) { return p[0]; });
    return ME && Array.isArray(ME.profs) && ME.profs.length ? ME.profs : WHO ? [] : ['Herbalism', 'Alchemy', 'First Aid'];
  }
  function hasProf(n) { return profNames().indexOf(n) >= 0; }
  /* Crafting professions with recipes in RX, in the character's own order; then without First Aid, for the wording. */
  function myProfs() { var out = []; profNames().forEach(function (n) { var k = RXK[n]; if (k && out.indexOf(k) < 0) out.push(k); }); return out; }
  function mainProfs() { var m = myProfs().filter(function (k) { return k !== 'fa'; }); return m.length ? m : myProfs(); }
  function herbalist() { return hasProf('Herbalism'); }
  function matWord() { return herbalist() && !hasProf('Tailoring') && !hasProf('Enchanting') ? 'herbs' : 'materials'; }
  function makeWord(one) { var m = mainProfs(); return m.length === 1 && m[0] === 'alch' ? (one ? 'potion' : 'potions') : (one ? 'craft' : 'crafts'); }
  /* Cloth, by the level you start meeting the humanoids that drop it. */
  var CLOTH = [[2589, 1], [2592, 12], [4306, 22], [4338, 32], [14047, 46], [14256, 50]];
  /* What disenchanting your own green and blue drops gives: [item, from item level, to item level, Enchanting skill to
     disenchant it]. Classic's table, which Forever kept; Mote of Magic, new in Forever, comes from Strange Dust (Dust to Motes). */
  var DE = [[10940, 5, 25, 1], [10938, 5, 15, 1], [10939, 16, 20, 1], [10978, 16, 25, 1], [10998, 21, 25, 25], [11083, 26, 35, 50],
    [11082, 26, 30, 50], [11084, 26, 30, 50], [11134, 31, 35, 75], [11138, 31, 35, 75], [11137, 36, 45, 100], [11135, 36, 40, 100],
    [11139, 36, 40, 100], [11174, 41, 45, 125], [11177, 41, 45, 125], [11176, 46, 55, 150], [11175, 46, 50, 150], [11178, 46, 50, 150],
    [16202, 51, 55, 175], [14343, 51, 55, 175], [16204, 56, 65, 200], [16203, 56, 65, 200], [14344, 56, 65, 200]];
  /* Your own materials: the herbs you can pick, the cloth you loot at your level, and what disenchanting your drops gives. */
  function myMats() {
    var out = {}, L = charLevel();
    if (herbalist()) {
      var sk = herbSkill();
      Object.keys(HERB).forEach(function (k) { if (HERB[k] <= sk && NAMES[k]) out[k] = 'pick'; });
      BONUS.forEach(function (b) { if (b[2] && sk >= b[2] && NAMES[b[0]] && !out[b[0]]) out[b[0]] = 'pick'; });
    }
    if (hasProf('Tailoring')) CLOTH.forEach(function (c) { if (c[1] <= L + 2 && NAMES[c[0]]) out[c[0]] = 'loot'; });
    if (hasProf('Enchanting')) {
      var es = profSkill('Enchanting'), ek = es ? es.sk : 1;
      DE.forEach(function (d) { if (d[1] <= L + 2 && d[2] >= L - 10 && d[3] <= ek && NAMES[d[0]] && !out[d[0]]) out[d[0]] = 'de'; });
    }
    return out;
  }
  /* Materials that count at what they'd sell for in a recipe's sums (you'd sell them otherwise), not what they cost. */
  var GATHER = {};
  function setGather() {
    GATHER = {};
    if (herbalist()) {
      Object.keys(HERB).forEach(function (k) { GATHER[k] = 1; });
      [249399, 249424, 249274, 248821, 248822, 248823, 8153].forEach(function (k) { GATHER[k] = 1; });
    }
    if (hasProf('Tailoring')) CLOTH.forEach(function (c) { GATHER[c[0]] = 1; });
    if (hasProf('Enchanting')) { DE.forEach(function (d) { GATHER[d[0]] = 1; }); GATHER[247786] = 1; }
  }
  /* Each profession's Merchant's Favor vendor: [Horde, Alliance]. */
  var FAVORV = { alch: ['Apothecary Durelle', 'Nina Surefire'], tail: ['Jim’bek', 'Mivin Shadowweave'], ench: ['Beneris', 'Alynsia'] };

  /* ---------- State ---------- */
  var statusEl = $('#mk-status'), alertList = $('#mk-alert-list'), profSel = $('#mk-prof');
  var chartEl = $('#mk-chart'), tipEl = $('#mk-tip'), titleEl = $('#mk-chart-title'), matsEl = $('#mk-mats'), craftsEl = $('#mk-crafts');
  var days = [], loaded = false, DBH = null, CH = null, readOnly = false, LIVE = false;
  var KNOWN = {}, KNOWNR = {};
  /* Herbalism, Alchemy and First Aid have What to craft and What to sell; the picker covers the other professions. */
  var OWN0 = myProfs();
  var OTHER = PROFS.filter(function (p) { return OWN0.indexOf(p.k) < 0 && !(p.k === 'fa' && OWN0.indexOf('alch') >= 0); });
  var prof = store.get('wowf-mkprof', OTHER[0].k);
  if (!OTHER.some(function (p) { return p.k === prof; })) prof = OTHER[0].k;
  /* Items on the price chart, in the order they were added. Each keeps its colour slot while it stays on, so colours follow items. */
  var MAXS = 6, chartIds = [], chartSlot = {};
  function freeSlot() {
    var used = chartIds.map(function (id) { return chartSlot[id]; }), first = -1, CLASH = { '1-3': 1, '1-4': 1, '1-5': 1, '2-4': 1, '2-5': 1, '3-5': 1 }; for (var s = 0; s < MAXS; s++) { if (used.indexOf(s) >= 0) continue; if (first < 0) first = s; if (!used.some(function (u) { return CLASH[Math.min(u, s) + '-' + Math.max(u, s)]; })) return s; } if (first >= 0) return first;
    return 0;
  }
  (function () {
    var v = store.get('wowf-mkchart', null);
    if (v && Array.isArray(v.ids)) v.ids.forEach(function (id) {
      id = +id;
      if (!NAMES[id] || chartIds.indexOf(id) >= 0 || chartIds.length >= MAXS) return;
      var s = v.slots ? +v.slots[id] : NaN;
      chartIds.push(id);
      chartSlot[id] = s >= 0 && s < MAXS && !chartIds.some(function (o) { return o !== id && chartSlot[o] === s; }) ? s : freeSlot();
    });
    if (!chartIds.length) { var old = +store.get('wowf-mksel', 2447); old = NAMES[old] ? old : 2447; chartIds.push(old); chartSlot[old] = 0; }
  })();
  function onChart(id) { return chartIds.indexOf(id) >= 0; }
  function saveChart() { store.set('wowf-mkchart', { ids: chartIds, slots: chartSlot }); }
  function addToChart(id) {
    if (onChart(id)) return;
    if (chartIds.length >= MAXS) { var gone = chartIds.shift(); delete chartSlot[gone]; }
    chartIds.push(id); chartSlot[id] = freeSlot(); saveChart();
  }
  function dropFromChart(id) {
    if (!onChart(id) || chartIds.length < 2) return false;
    chartIds.splice(chartIds.indexOf(id), 1); delete chartSlot[id]; saveChart();
    return true;
  }
  var SKDEF = mainProfs().filter(function (k) { return ROUTES[k]; })[0] || 'alch';
  var skprof = store.get('wowf-skprof', SKDEF);
  if (!ROUTES[skprof]) skprof = SKDEF;
  var dayFmt, stampFmt;
  try { dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  catch (e) { dayFmt = { format: function (d) { return d.toDateString(); } }; }
  try { stampFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }); }
  catch (e) { stampFmt = { format: function (d) { return d.toLocaleString(); } }; }
  var clockFmt, wdayFmt;
  try { clockFmt = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }); wdayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }); }
  catch (e) { clockFmt = { format: function (d) { return d.toLocaleTimeString(); } }; wdayFmt = { format: function (d) { return d.toDateString().slice(0, 3); } }; }

  function P() { for (var i = 0; i < PROFS.length; i++) if (PROFS[i].k === prof) return PROFS[i]; return PROFS[0]; }
  function nm(id) { return NAMES[id] || ('Item ' + id); }
  function money(c) {
    if (c == null || !isFinite(c)) return '—';
    c = Math.round(c);
    var neg = c < 0; c = Math.abs(c);
    var g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cp = c % 100, out = [];
    if (g) out.push(g.toLocaleString('en-GB') + 'g');
    if (s) out.push(s + 's');
    if (cp || !out.length) out.push(cp + 'c');
    return (neg ? '−' : '') + out.slice(0, 2).join(' ');
  }
  /* "1g 2s 3c", "2s50c", "2.5s", "75c"; a bare number is read as silver. */
  function parseMoney(t) {
    t = String(t || '').trim().toLowerCase().replace(/,/g, '');
    if (!t) return 0;
    if (/^[0-9]+(\.[0-9]+)?$/.test(t)) return Math.round(parseFloat(t) * 100);
    var re = /([0-9]+(?:\.[0-9]+)?)\s*([gsc])/g, m, tot = 0, used = '';
    while ((m = re.exec(t))) { tot += parseFloat(m[1]) * (m[2] === 'g' ? 10000 : m[2] === 's' ? 100 : 1); used += m[0]; }
    if (!used || t.replace(/\s+/g, '') !== used.replace(/\s+/g, '')) return null;
    return Math.round(tot);
  }
  function pct(v) { var r = Math.round(Math.abs(v) * 100); return r ? (v >= 0 ? '+' : '−') + r + '%' : '0%'; }
  function dayLabel(d) { return dayFmt.format(new Date(d + 'T12:00:00Z')); }
  function num(v) { if (v === null || v === undefined || v === '' || typeof v === 'boolean') return null; v = Number(v); return isFinite(v) && v >= 0 ? v : null; }
  function stamp(v) { var t = typeof v === 'number' ? v : Date.parse(v); return isFinite(t) ? stampFmt.format(new Date(t)) : ''; }
  function point(day, id) {
    var v = day && day.m ? day.m[id] : null;
    if (!Array.isArray(v) || num(v[1]) == null) return null;
    var p = { min: num(v[0]), med: num(v[1]), qty: num(v[2]), p20: v.length > 3 ? num(v[3]) : null, nmin: v.length > 4 ? num(v[4]) : null };
    /* The price is what the cheapest 20 cost each: about what a small stack costs, and the price you'd match to sell.
       Not the median of everything listed, which big stacks posted far above the market drag up without selling. */
    p.price = p.p20 != null && !(p.med != null && p.p20 > p.med * 3) ? p.p20 : (p.min != null ? p.min : p.med);
    return p;
  }
  var DAYX = null;  /* set for a moment to price an earlier day, for the trend lines */
  function latest() { return DAYX || (days.length ? days[days.length - 1] : null); }
  function now(id) { return point(latest(), id); }
  function median(a) {
    a = a.slice().sort(function (x, y) { return x - y; });
    var n = a.length;
    return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null;
  }
  function usual(id) {
    var src = latest() ? latest().src : '';
    var prev = days.slice(0, days.length - 1).filter(function (d) { return d.src === src; }).slice(-7)
      .map(function (d) { var p = point(d, id); return p ? p.price : null; })
      .filter(function (v) { return v != null; });
    return prev.length >= 3 ? median(prev) : null;
  }
  function change(id) {
    var n = now(id), u = usual(id);
    if (!n || u == null || u <= 0) return null;
    return { pct: (n.price - u) / u, diff: n.price - u, base: u };
  }
  /* What a small stack costs, and roughly what you'd match to sell: the average of the cheapest 20 listed. */
  function floorP(id) {
    var n = now(id);
    if (!n) return null;
    return n.price;
  }
  function sellNet(id) { var f = floorP(id); return f == null ? null : f * 0.95; }
  /* Fewer than 20 listed: too thin to price a shopping list on. */
  function thin(id) { var n = now(id); return !n || (n.qty || 0) < 20; }
  var STRICT = false;
  function buyCost(id) {
    var v = VBUY[id], f = floorP(id);
    if (STRICT && thin(id)) f = null;
    if (v != null) return f != null ? Math.min(v, f) : v;
    return f;
  }
  /* What the refresh worked out from the hourly reads: for each item, a price its cheapest listing reached on most of the
     last seven days (target), and a usual day's high and low; what the cheapest 100 and 500 cost; and today's prices for
     wearable items. Empty until the page's data has them. */
  var RANGE = {}, BOOK = {}, GEARP = null;
  function range(id) { var v = RANGE[id]; return Array.isArray(v) && num(v[0]) != null ? { target: num(v[0]), high: num(v[1]), low: num(v[2]) } : null; }
  /* What you can count on getting for something you make: today's price, or the price it reaches on most days if that's
     lower. A price that has just jumped has usually come back down by the time a craft sells. */
  function safeNet(id) { var s = sellNet(id), r = range(id); return s == null ? null : r && r.target * 0.95 < s ? r.target * 0.95 : s; }
  function safeOut(id) { var s = safeNet(id), v = SELL[id] || 0; return s == null ? (v || null) : Math.max(s, v); }
  /* The better of the Auction House (after its 5% cut) and a vendor, for something you made. */
  function bestOut(id) { var s = sellNet(id), v = SELL[id] || 0; return s == null ? (v || null) : Math.max(s, v); }
  function craftCost(id, depth) {
    var c = CR[id];
    if (!c || depth > 2) return null;
    var tot = 0, miss = false;
    c.r.forEach(function (r) { var u = unitCost(r[0], depth + 1); if (u == null) miss = true; else tot += u * r[1]; });
    return miss ? null : tot / (c.y || 1);
  }
  function unitCost(id, depth) {
    var b = buyCost(id), m = depth ? craftCost(id, depth || 0) : null;
    if (m != null && (b == null || m < b)) return m;
    return b;
  }
  function craftEval(id) {
    var c = CR[id], out = bestOut(id);
    if (!c) return null;
    var cost = 0, miss = false;
    c.r.forEach(function (r) { var u = GATHER[r[0]] ? (now(r[0]) ? bestOut(r[0]) : null) : unitCost(r[0], 1); if (u == null) miss = true; else cost += Math.round(u * r[1]); });
    if (out == null || miss) return null;
    var value = Math.round(out * c.y);
    return { value: value, cost: cost, diff: value - cost, vendor: (SELL[id] || 0) > (sellNet(id) || 0) };
  }
  function knows(id) { return !!KNOWN[id]; }
  function profOf(id) {
    for (var i = 0; i < PROFS.length; i++) if (PROFS[i].crafts.indexOf(id) >= 0) return PROFS[i];
    return null;
  }
  /* Best use of one unit of a material, among the crafts in the chosen profession. */
  /* Candidate crafts for a material: the profession's price list, plus every recipe in the Gold tab's craft list. */
  var RXOUT = { alch: [], fa: [], tail: [], ench: [] };
  Object.keys(RX).forEach(function (rid) { var r = RX[rid]; if (RXOUT[r[1]] && RXOUT[r[1]].indexOf(r[2]) < 0) RXOUT[r[1]].push(r[2]); });
  function craftCands() {
    var c = P().crafts.slice();
    (RXOUT[prof] || []).forEach(function (o) { if (c.indexOf(o) < 0) c.push(o); });
    return c;
  }
  function bestCraft(id, onlyKnown) {
    var best = null;
    craftCands().forEach(function (cid) {
      var c = CR[cid]; if (!c || cid === id || (onlyKnown && !knows(cid))) return;
      var cnt = 0, other = 0, miss = false;
      c.r.forEach(function (r) { if (r[0] === id) cnt += r[1]; else { var u = unitCost(r[0], 1); if (u == null) miss = true; else other += u * r[1]; } });
      var out = bestOut(cid);
      if (!cnt || miss || out == null) return;
      var per = (out * c.y - other) / cnt;
      if (!best || per > best.per) best = { per: per, item: cid };
    });
    return best;
  }
  function verdict(id) {
    if (VBUY[id] != null) {
      var f = floorP(id);
      return f != null && f < VBUY[id] ? { act: 'ahbuy', v: f } : { act: 'vendorbuy', v: VBUY[id] };
    }
    var inMats = P().mats.indexOf(id) >= 0, mine = !!CH && myProfs().indexOf(prof) >= 0;
    var s = sellNet(id), v = SELL[id] || 0, c = inMats ? bestCraft(id, mine) : null, any = inMats && mine ? bestCraft(id, false) : null, opts = [];
    if (s != null) opts.push({ act: 'sell', v: s });
    if (v > 0 && s != null) opts.push({ act: 'vendor', v: v });  /* only when the Auction House price is known */
    if (c && c.per > 0) opts.push({ act: 'craft', v: c.per, item: c.item });
    if (!opts.length) return null;
    opts.sort(function (a, b) { return b.v - a.v; });
    var top = opts[0];
    if (top.act === 'craft' && s != null && top.v - s < Math.max(2, s * 0.1)) top = { act: 'sell', v: s };
    if (any && any.per > top.v + Math.max(2, top.v * 0.1) && (top.act !== 'craft' || top.item !== any.item)) top.better = any;
    return top;
  }
  /* The best thing to do with an item, as a coloured label (with its word, so colour is never the only cue) and a short reason. */
  var VERB = { sell: ['Sell', 'ok'], craft: ['Craft', 'blue'], vendor: ['Vendor', 'gold'], vendorbuy: ['Buy at a vendor', ''], ahbuy: ['Buy on the AH', 'ok'] };
  function verdictHtml(id) {
    var vd = verdict(id);
    if (!vd) return '';
    var txt;
    if (vd.act === 'vendorbuy') txt = 'a vendor sells it for ' + money(vd.v);
    else if (vd.act === 'ahbuy') txt = 'cheaper here than at a vendor today (' + money(vd.v) + ')';
    else if (vd.act === 'vendor') txt = 'a vendor pays ' + money(vd.v) + ', more than the Auction House';
    else if (vd.act === 'sell') txt = money(vd.v) + ' each after the cut';
    else txt = 'into ' + nm(vd.item) + ', worth ' + money(vd.v) + ' per ' + nm(id);
    if (vd.better) txt += '. ' + nm(vd.better.item) + ' would make it worth ' + money(vd.better.per) + ' once you learn it';
    return '<span class="chip mk-verdict ' + VERB[vd.act][1] + '">' + VERB[vd.act][0] + '</span> ' + esc(txt);
  }
  function tracked() { return Object.keys(NAMES).map(Number).filter(function (id) { return now(id); }); }

  /* ---------- Trend lines: up to two weeks as a small line, with the latest point marked ---------- */
  var SPARK_N = 14;
  function trendDays() { var src = days.length ? days[days.length - 1].src : ''; return days.slice(-SPARK_N).filter(function (d) { return d.src === src; }); }
  function atDay(d, fn) { var was = DAYX; DAYX = d; try { return fn(); } finally { DAYX = was; } }
  function priceSeries(id) {
    var out = [];
    trendDays().forEach(function (d) { var p = point(d, id); if (p && p.price != null) out.push({ d: d.d, v: p.price }); });
    return out;
  }
  function evalSeries(fn) {
    var out = [];
    trendDays().forEach(function (d) { var v = atDay(d, fn); if (v != null && isFinite(v)) out.push({ d: d.d, v: v }); });
    return out;
  }
  function ptTime(p) { return p.t != null ? p.t : Date.parse(p.d + 'T12:00:00Z'); }  /* a day's point, or an hourly read's */
  function sparkSvg(s, what, W) {
    if (!s || s.length < 2) return '';
    W = W || 56;
    var H = 18, pad = 2.5, lo = Infinity, hi = -Infinity;
    s.forEach(function (p) { if (p.v < lo) lo = p.v; if (p.v > hi) hi = p.v; });
    var t0 = ptTime(s[0]), t1 = ptTime(s[s.length - 1]);
    var X = function (p) { return pad + (t1 > t0 ? (ptTime(p) - t0) / (t1 - t0) : 1) * (W - 2 * pad); };
    var Y = function (v) { return hi > lo ? pad + (1 - (v - lo) / (hi - lo)) * (H - 2 * pad) : H / 2; };
    var last = s[s.length - 1], g = '';
    if (lo < 0 && hi > 0) g += '<line class="z" x1="0" x2="' + W + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '"/>';
    g += '<path d="' + s.map(function (p, i) { return (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join('') + '"/>';
    g += '<circle cx="' + X(last).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="2.4"/>';
    var lab = what + ' since ' + (s[0].t != null ? stamp(s[0].t) : dayLabel(s[0].d)) + ': ' + money(s[0].v) + ', now ' + money(last.v) + (hi > lo ? ' (low ' + money(lo) + ', high ' + money(hi) + ')' : ', no change');
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(lab) + '"><title>' + esc(lab) + '</title>' + g + '</svg>';
  }
  function spark(id) { return sparkSvg(priceSeries(id), nm(id)); }

  /* ---------- The last day of hourly reads: a line and the change, in Herb search ---------- */
  var HOURLY = { t: [], b: {} };
  function hourSeries(id) {
    var v = HOURLY.b[id] || [], out = [];
    HOURLY.t.forEach(function (t, i) { var x = num(v[i]); if (x) out.push({ t: t, v: x }); });
    return out;
  }
  function clockText(t) {  /* 8:55 pm, 8:55 pm yesterday, or Mon, 8:55 pm */
    var d = new Date(t), today = new Date(), yest = new Date(today.getTime() - 864e5);
    if (d.toDateString() === today.toDateString()) return clockFmt.format(d);
    return (d.toDateString() === yest.toDateString() ? clockFmt.format(d) + ' yesterday' : wdayFmt.format(d) + ', ' + clockFmt.format(d));
  }
  function dayLine(id) {
    var s = hourSeries(id);
    if (s.length < 2) return '';
    var a = s[0], z = s[s.length - 1], lo = Infinity, hi = -Infinity;
    s.forEach(function (p) { if (p.v < lo) lo = p.v; if (p.v > hi) hi = p.v; });
    var ch = (z.v - a.v) / a.v, p = pct(ch);
    var move = p === '0%' ? 'no change' : (ch >= 0 ? '<span aria-hidden="true">▲ </span><span class="vh">up </span>' : '<span aria-hidden="true">▼ </span><span class="vh">down </span>') + p.slice(1);
    var since = z.t - a.t >= 20 * 36e5 ? 'over the last day' : 'since ' + clockText(a.t);
    return '<p class="mk-24h"><span class="mk-24h-k">Hourly</span>' + sparkSvg(s, nm(id) + ' at each hourly read', 72) +
      '<span><strong>' + move + '</strong> ' + esc(since) + (hi > lo ? ' · low ' + esc(money(lo)) + ', high ' + esc(money(hi)) : '') + '</span></p>';
  }

  /* ---------- Under-priced listings: a cheapest listing far below that item's usual cheapest ---------- */
  function prevDays() { var src = latest() ? latest().src : ''; return days.slice(0, days.length - 1).filter(function (d) { return d.src === src; }).slice(-7); }
  function usualOf(id, k) {
    var prev = prevDays().map(function (d) { var p = point(d, id); return p && p[k] != null && (p.qty || 0) >= 10 ? p[k] : null; })
      .filter(function (v) { return v != null; });
    return prev.length >= 3 ? median(prev) : null;
  }
  function dealsStarted() { return prevDays().length >= 3; }
  function deals() {
    var d = latest();
    if (!d || d.src !== 'blizzard' || !dealsStarted()) return [];
    var out = [];
    tracked().forEach(function (id) {
      var n = now(id), u = usualOf(id, 'min'), um = usualOf(id, 'med');
      if (!n || n.min == null || !u || n.min > u * 0.6) return;
      if (um && n.med != null && n.med < um * 0.8) return;  /* the whole market fell, not just a few listings */
      if (VBUY[id] != null && VBUY[id] <= n.min) return;  /* a vendor sells it for that anyway */
      var vend = (SELL[id] || 0) > u * 0.95, gain = Math.max(u * 0.95, SELL[id] || 0) - n.min, units = n.nmin || 1, take = Math.min(units, 20);
      if (gain < 3 || gain * take < 100) return;
      out.push({ id: id, n: n, u: u, gain: gain, units: units, tot: gain * take, vend: vend });
    });
    return out.sort(function (a, b) { return b.tot - a.tot; });
  }

  /* ---------- How fast things sell: one-hour samples, from each hourly read and the one before ---------- */
  var SPD = [];
  function rate(id) {
    if (SPD.length < 2) return null;
    var units = 0, mins = 0;
    SPD.forEach(function (x) { units += num(x.u[id]) || 0; mins += x.w; });
    if (!mins) return null;
    var perDay = units / mins * 1440, n = now(id);
    return { perDay: perDay, units: units, hours: mins / 60, n: SPD.length, supply: perDay > 0 && n && n.qty != null ? n.qty / perDay : null };
  }
  function roundish(v) { return (v >= 100 ? Math.round(v / 10) * 10 : Math.max(1, Math.round(v))).toLocaleString('en-GB'); }
  function rateText(id) {
    var r = rate(id);
    if (!r) return '';
    if (!r.units) return 'no sales seen in ' + Math.round(r.hours) + ' hours of samples';
    var t = r.perDay >= 1 ? 'sells about ' + roundish(r.perDay) + ' a day' : 'sells about one every ' + Math.max(2, Math.round(1 / r.perDay)) + ' days';
    if (r.supply != null) t += r.supply > 30 ? ', over a month’s worth listed' : r.supply >= 1.5 ? ', ' + Math.round(r.supply) + ' days’ worth listed' : ', about a day’s worth listed';
    return t;
  }

  /* ---------- Big moves: 40% and 25c or more from usual, with at least ten listed ---------- */
  function alertFor(id) {
    var n = now(id), c = n ? change(id) : null;
    return c && Math.abs(c.pct) >= 0.4 && Math.abs(c.diff) >= 25 && (n.qty || 0) >= 10 ? { kind: 'move', c: c, n: n } : null;
  }

  /* ---------- Your character (top of the Class guide) ---------- */
  /* The level and faction at the top of the page lead every tab; your synced character fills in if they can't be read. */
  function charLevel() {
    var el = document.getElementById('char-lvl'), v = el ? Math.round(+el.value) : 0;
    if (v >= 1 && v <= 60) return v;
    return CH && CH.level >= 1 ? CH.level : 1;
  }
  function charFaction() {
    var el = document.getElementById('char-fac');
    if (el && (el.value === 'Alliance' || el.value === 'Horde')) return el.value;
    return CH && CH.faction === 'Alliance' ? 'Alliance' : 'Horde';
  }
  function profSkill(name) {
    if (!CH || !Array.isArray(CH.profs)) return null;
    for (var i = 0; i < CH.profs.length; i++) if (CH.profs[i][0] === name) return { sk: CH.profs[i][1], max: CH.profs[i][2] };
    return null;
  }
  function rankHint(p, lvl, name) {
    var R = name === 'First Aid' || name === 'Cooking' ? RANKS2 : RANKS;
    for (var i = 0; i < R.length; i++) {
      var r = R[i];
      if (p.max === r[0] && p.sk >= r[0] - 25) {
        if (p.sk >= r[2] && lvl >= r[3]) return { go: true, t: 'Train ' + r[1] + ' now to go past ' + r[0] + '.' };
        return { go: false, t: r[1] + ' unlocks past ' + r[0] + ' (needs skill ' + r[2] + (r[3] ? ' and level ' + r[3] : '') + ').' };
      }
    }
    return null;
  }
  function renderChar() {
    if (!charBox) return;
    if (!CH) { charBox.hidden = true; return; }
    var c = CH, lvl = Math.round(+c.level) || 1;
    if (c.stub) {
      charBox.innerHTML = '<div class="tool-head"><p class="label">Your character</p><h2 class="mk-char-h">' + esc([c.name, c.surname].filter(Boolean).join(' ')) + '</h2>' +
        '<p class="note">' + esc(['Level ' + charLevel(), c.cls].filter(Boolean).join(' ') + (c.profs.length ? ' · ' + listAnd(c.profs.map(function (p) { return p[0] + ' ' + p[1]; })) : '')) + '</p></div>' +
        '<p class="note">' + esc('Blizzard hasn’t found ' + [c.name, c.surname].filter(Boolean).join(' ') + ' yet, so every tab uses the level and skills set at the top of the page. ' +
          'Blizzard lists a character from level 10, after a logout. The gear check, synced talents and quest ticks fill in then. ' +
          'If this note stays after that, check the surname on the character screen.') + '</p>';
      charBox.hidden = false;
      return;
    }
    var h = '<div class="tool-head"><p class="label">Your character</p><h2 class="mk-char-h">' + esc([c.name, c.surname].filter(Boolean).join(' ')) + '</h2>' +
      '<p class="note">Level ' + lvl + ' ' + esc([c.race, c.cls].filter(Boolean).join(' ')) + (c.faction ? ' · ' + esc(c.faction) : '') + (c.ruleset ? ' · ' + esc(c.ruleset) + ' ruleset' : '') + '</p></div>';
    h += '<div class="mk-char-grid"><div class="mk-char-col"><p class="label">Professions</p><ul class="mk-kv">';
    (c.profs || []).forEach(function (p) {
      var o = { sk: +p[1] || 0, max: +p[2] || 0 }, hint = rankHint(o, lvl, p[0]), w = o.max ? Math.min(100, o.sk / o.max * 100) : 0;
      h += '<li><div class="kv-row"><span class="kv-name">' + esc(p[0]) + '</span><span class="val">' + o.sk + ' / ' + o.max + '</span></div>' +
        '<div class="bar" aria-hidden="true"><span style="width:' + w.toFixed(1) + '%"></span></div>' +
        (hint ? '<span class="mk-hint' + (hint.go ? ' go' : '') + '">' + esc(hint.t) + '</span>' : '') + '</li>';
    });
    h += '</ul><p><button type="button" class="linkish" data-goto="skillup">Plan a profession on the Skill-up tab</button></p></div>' +
      '<div class="mk-char-col"><p class="label">Reputation</p><ul class="mk-reps">';
    var tierRank = { Hated: 0, Hostile: 1, Unfriendly: 2, Neutral: 3, Friendly: 4, Honored: 5, Revered: 6, Exalted: 7 };
    (c.reps || []).slice().sort(function (a, b) { return ((tierRank[b[1]] || 0) - (tierRank[a[1]] || 0)) || ((b[2] || 0) / (b[3] || 1) - (a[2] || 0) / (a[3] || 1)); })
      .forEach(function (r) {
        h += '<li><span class="kv-name">' + esc(r[0]) + '</span><span class="val">' + esc(r[1] || '') + (+r[3] ? ' ' + (+r[2] || 0).toLocaleString('en-GB') + '/' + (+r[3]).toLocaleString('en-GB') : '') + '</span></li>';
      });
    h += '</ul>';
    var spent = 0, trees = [];
    (c.talents || []).forEach(function (t) {
      spent += +t[1] || 0;
      trees.push(esc(t[0]) + ' ' + (+t[1] || 0) + ((t[2] || []).length ? ' (' + t[2].map(function (x) { return esc(x[0]) + ' ' + (+x[1] || 0); }).join(', ') + ')' : ''));
    });
    var unspent = Math.max(0, lvl - 9) - spent;
    h += '<p class="label mk-tal-label">Talents</p><p class="mk-tal">' + (trees.length ? trees.join('; ') : 'No points spent yet') + '.' +
      (unspent > 0 ? ' <span class="mk-hint go">' + plural(unspent, 'point') + ' unspent when you last logged out.</span>' : '') + '</p>' +
      '<p><button type="button" class="linkish" data-goto="talents">See them on the Talents tab</button></p></div></div>';
    h += '<p class="note">Synced from Blizzard ' + esc(stamp(c.at)) + '. Blizzard saves your character when you log out' + (c.login ? '; your last logout was ' + esc(stamp(c.login)) : '') + '.</p>';
    charBox.innerHTML = h;
    charBox.hidden = false;
  }

  /* ---------- Market: prices ---------- */
  function renderStatus() {
    if (!loaded) return;
    var d = latest();
    if (!d) { statusEl.textContent = 'No prices yet. They’re read at five to every hour.'; return; }
    var when = d.at && !isNaN(Date.parse(d.at)) ? stampFmt.format(new Date(d.at)) : dayLabel(d.d);
    var snap = d.snap && !isNaN(Date.parse(d.snap)) ? ', from Blizzard’s snapshot of ' + clockFmt.format(new Date(d.snap)) : '';
    statusEl.textContent = 'Updated ' + when + snap + ' · ' + plural(days.length, 'day') + ' of prices · from ' + (d.src === 'blizzard' ? 'Blizzard’s Auction House data' : 'AHledger’s player scans') + '.';
  }
  function itemBtn(id, pressed) {
    return '<button type="button" class="mk-item" data-item="' + id + '"' + (pressed != null ? ' aria-pressed="' + pressed + '"' : '') + '>' + esc(nm(id)) + '</button>';
  }
  function alertLine(id, a) {
    return itemBtn(id) + ': ' + money(a.n.price) + ', ' + (a.c.pct >= 0 ? 'up ' : 'down ') + Math.round(Math.abs(a.c.pct) * 100) + '% on its usual ' + money(a.c.base) +
      (a.n.qty != null ? ' (' + a.n.qty.toLocaleString('en-GB') + ' listed)' : '') + '.';
  }
  var alertAll = false;
  (function () {
    var more = $('#mk-alert-more');
    if (more) more.addEventListener('click', function () { alertAll = !alertAll; renderAlerts(); more.focus(); });
  })();
  /* ---------- Yours, and where today's price sits against its usual ---------- */
  /* Your herbs and potions: the herbs you can pick at your skill (and what turns up while picking), and what your known Alchemy recipes make. */
  var HIGH = 0.15;
  function mine() {
    var out = myMats(), mp = mainProfs();
    Object.keys(RX).forEach(function (rid) { var o = RX[rid][2]; if (mp.indexOf(RX[rid][1]) >= 0 && rxState(rid) === 'known' && NAMES[o] && !out[o]) out[o] = 'make'; });
    return out;
  }
  /* High from 15% above its usual price, Low from 15% below. */
  function pos(id) {
    var c = change(id);
    return c ? { k: c.pct >= HIGH ? 'high' : c.pct <= -HIGH ? 'low' : 'usual', c: c } : null;
  }
  function posHtml(p) {
    if (!p) return '';
    var r = Math.round(Math.abs(p.c.pct) * 100);
    if (p.k === 'high') return '<span class="chip ok">High</span> ' + esc(r + '% above its usual ' + money(p.c.base));
    if (p.k === 'low') return '<span class="chip">Low</span> ' + esc(r + '% below its usual ' + money(p.c.base));
    return '<span class="chip">Normal</span> ' + esc('usually ' + money(p.c.base));
  }
  /* Yours and selling high: 15% and 5c or more above usual, with at least ten listed. A potion counts only while
     crafting it makes a profit over selling its reagents separately, even at the high price. */
  function sellHigh() {
    var m = mine(), out = [];
    Object.keys(m).forEach(function (k) {
      var id = +k, n = now(id), c = change(id), mb = null;
      if (!n || !c || c.pct < HIGH || c.diff < 5 || (n.qty || 0) < 10) return;
      if (m[k] === 'make' && (!(mb = makeBest(id)) || mb.profit <= 0)) return;
      out.push({ id: id, c: c, n: n, how: m[k], mb: mb });
    });
    return out.sort(function (a, b) { return b.c.pct - a.c.pct; });
  }
  /* The best known recipe for an item, at today's prices. */
  function makeBest(id) {
    var best = null;
    Object.keys(RX).forEach(function (rid) {
      if (RX[rid][2] !== id || rxState(rid) !== 'known') return;
      var e = rxEval(rid);
      if (e && !e.miss && (!best || e.profit > best.profit)) best = { rid: rid, profit: e.profit };
    });
    return best;
  }
  /* What one craft earns over selling its reagents (or the herbs) separately: a net profit, or a net loss. */
  function netHtml(p, what, cap) {
    var t = p >= 0 ? 'net +' + money(p) + ' a craft' : 'a net loss of ' + money(-p) + ' a craft';
    return '<b>' + esc(cap ? t.charAt(0).toUpperCase() + t.slice(1) : t) + '</b>' + esc((p >= 0 ? ' over' : ' against') + ' selling ' + what + ' separately');
  }
  function highWhy(x, plan) {
    var up = Math.round(x.c.pct * 100) + '% above its usual ' + money(x.c.base), h = plan[x.id];
    if (x.how === 'make') return '<span class="chip mk-verdict ok">Sell</span> ' + esc(money(sellNet(x.id)) + ' each after the cut, ' + up + '.') +
      ' ' + netHtml(x.mb.profit, 'its reagents', true) + esc(', so making more pays.');
    if (h && h.act === 'sell') {
      var k = herbUses(x.id).known;
      return '<span class="chip mk-verdict ok">Sell</span> ' + esc(money(sellNet(x.id)) + ' each after the cut, ' + up + '.') +
        (k ? ' ' + esc('Making ' + RX[k.rid][0] + ' instead: ') + netHtml(k.e.profit, 'the ' + matWord()) + '.' : '');
    }
    if (h && h.act === 'craft') return '<span class="chip mk-verdict blue">Craft</span> into ' + rxLink(h.rid) + ': ' + netHtml(h.profit, 'the ' + matWord()) +
      esc((rxState(h.rid) === 'learn' ? ', once you learn it' : '') + ', even ' + up + '.');
    if (h && h.act === 'vendor') return '<span class="chip mk-verdict gold">Vendor</span> ' + esc('a vendor pays ' + money(h.value) + ', more than the Auction House, even ' + up);
    var b = x.how === 'make' ? makeBest(x.id) : null;
    return '<span class="chip mk-verdict ok">Sell</span> ' + esc(money(sellNet(x.id)) + ' each after the cut, ' + up +
      (b ? (b.profit > 0 ? '. Crafting more makes +' + money(b.profit) + ' a craft' : '. Crafting more costs ' + money(-b.profit) + ' more than it makes, so sell what you have') : ''));
  }
  /* ---------- Why a price moved: notes from Claude's checks (data/market-notes.json), and what the listings show ---------- */
  var NOTES = {};
  function loadNotes() {
    if (document.getElementById('wowf-data') || !window.fetch) return;  /* the offline copy has no notes */
    fetch('data/market-notes.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.notes)) return;
      var cut = Date.now() - 31 * 864e5, map = {};
      j.notes.forEach(function (n) {
        if (!n || typeof n.text !== 'string' || !Array.isArray(n.ids) || !(Date.parse(n.date) >= cut)) return;
        var x = { text: n.text, date: String(n.date), source: typeof n.source === 'string' ? n.source : '',
          url: typeof n.url === 'string' && /^https:\/\/[^\s"'<>]+$/.test(n.url) ? n.url : '' };
        n.ids.forEach(function (id) { (map[id] = map[id] || []).push(x); });
      });
      Object.keys(map).forEach(function (k) { map[k].sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }); });
      NOTES = map;
      if (loaded) { renderAlerts(); renderDeals(); renderGlance(); }
    }).then(null, function () {});
  }
  /* Listed now against the usual count (the middle of the previous seven days), and when it first showed up. */
  var FIRSTDAY = null;
  function firstDays() {  /* each item's first day in the prices, and how many items share it */
    if (FIRSTDAY && FIRSTDAY.k === days.length) return FIRSTDAY;
    var at = {}, n = {};
    days.forEach(function (d) { Object.keys(d.m).forEach(function (k) { if (!at[k]) { at[k] = d.d; n[d.d] = (n[d.d] || 0) + 1; } }); });
    FIRSTDAY = { k: days.length, at: at, n: n };
    return FIRSTDAY;
  }
  function supplyOf(id) {
    var n = now(id);
    if (!n || n.qty == null || !latest()) return null;
    var prev = prevDays().map(function (d) { var p = point(d, id); return p ? p.qty : null; }).filter(function (v) { return v != null; });
    var F = firstDays(), first = F.at[id] || null, batch = first && F.n[first] > 25;  /* a batch means the page began tracking them that day */
    var age = first ? Math.round((Date.parse(latest().d) - Date.parse(first)) / 864e5) : 99;
    return { q: n.qty, uq: prev.length >= 3 ? median(prev) : null, fresh: !!first && !batch && first !== days[0].d && age <= 3, first: first, at1: n.nmin };
  }
  function supplyText(id, dir, deal) {
    var s = supplyOf(id), q = function (v) { return Math.round(v).toLocaleString('en-GB'); };
    if (!s) return '';
    var more = s.uq && s.q >= s.uq * 2.5, fewer = s.uq && s.q <= s.uq * 0.4;
    if (s.fresh) return 'New to the Auction House since ' + dayLabel(s.first) + ', so its usual price is still settling' + (more ? ': ' + q(s.q) + ' listed now, against ' + q(s.uq) + ' before.' : '.');
    if (more) return 'Far more listed than usual: ' + q(s.q) + ', against about ' + q(s.uq) + '.' +
      (dir < 0 ? ' More for sale pushes the price down.' : '') +
      (deal ? ' Its usual price may be out of date.' : '');
    if (fewer) return 'Far fewer listed than usual: ' + q(s.q) + ', against about ' + q(s.uq) + '.' + (dir > 0 ? ' With less for sale, the price goes up.' : '');
    if (s.q < 15) return 'Only ' + q(s.q) + ' listed, so one listing moves the price.';
    if (s.at1 && s.at1 >= 20 && s.at1 >= s.q * 0.5) return 'Most of what’s listed (' + q(s.at1) + ' of ' + q(s.q) + ') sits at one price.';
    return '';
  }
  /* "Why:" a note when there is one, then what the listings show; quiet leaves out "No known cause". */
  function whyHtml(id, dir, o) {
    o = o || {};
    var a = NOTES[id], n = a && a[0], s = supplyText(id, dir, o.deal), h = '';
    if (n) h = esc(n.text);
    if (s) h += (h ? ' ' : '') + esc(s);
    if (!h) { if (o.quiet) return ''; h = 'No known cause, and about the usual number listed.'; }
    if (n) h += ' <span class="mk-src">(' + (n.url ? '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.source || 'Source') + '</a>' : esc(n.source || 'Note')) + ', ' + esc(dayLabel(n.date)) + ')</span>';
    return '<span class="mk-why"><b>Why:</b> ' + h + '</span>';
  }
  function dealCaution(id) {
    var s = supplyOf(id);
    if (!s) return '';
    if (s.fresh) return ' Careful: it’s new to the Auction House, so its usual price is still settling.';
    if (s.uq && s.q >= s.uq * 2.5) return ' Careful: far more are listed than usual, so its usual price may be out of date.';
    return '';
  }

  /* ---------- Recipes you could learn: when, where they come from, how rare, what else they need ---------- */
  function up1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function rxLink(rid) { return '<button type="button" class="linkish" data-rxgo="' + rid + '">' + esc(RX[rid][0]) + '</button>'; }
  function rarity(r) {
    if (r[7] !== 'item' || r[13]) return '';
    if (r[11].length) return r[11].some(function (v) { return v[3]; }) ? 'sold a few at a time' : '';
    var t = r[12] || '', m = t.match(/\d+(?:\.\d+)?(?=%)/g);
    if (/world drop/i.test(t)) return 'a random world drop';
    if (m) { var b = Math.max.apply(null, m.map(parseFloat)); return b < 1 ? 'a rare drop' : b < 5 ? 'an uncommon drop' : 'a common drop'; }
    return '';
  }
  function learnText(rid, skip, profit) {
    var r = RX[rid], pn = RXP[r[1]], cur = curFor(r[1]), f = fac(), e = rxEval(rid), s = [], cost = null;
    s.push(cur >= r[5] ? 'You can learn it now: it needs ' + pn + ' ' + r[5] + ', and you have ' + cur + '.' : 'You can learn it at ' + pn + ' ' + r[5] + '; you have ' + cur + '.');
    if (r[7] !== 'item') s.push('Any ' + pn + ' trainer teaches it.');
    else if (r[13]) s.push((FAVORV[r[1]] || FAVORV.alch)[f === 'H' ? 0 : 1] + (f === 'H' ? ', outside the Crossroads, ' : ', at Three Corners in Redridge, ') + 'sells the recipe for ' + r[13][0] + ' Merchant’s Favor' +
      (r[13][1] ? ' once you’re ' + r[13][1] + ' with ' + (f === 'H' ? 'Durotar Supply and Logistics' : 'the Azeroth Commerce Authority') : '') + '.');
    else if (r[11].length) {
      var mine = r[11].filter(function (v) { return !v[2] || v[2] === f; });
      s.push(mine.length ? 'Sold by ' + listAnd(mine.map(function (v) { return v[0] + ' in ' + v[1]; })) + (r[9] ? ' for ' + money(r[9]) : '') + '.' : 'Only ' + (f === 'H' ? 'Alliance' : 'Horde') + ' vendors sell it.');
      if (mine.length && r[9]) cost = r[9];
    } else s.push(r[12] ? up1(r[12]) + '.' : 'Where the recipe drops isn’t documented yet.');
    var rr = rarity(r), ah = '';
    if (r[7] === 'item' && r[10] && r[8]) {
      var a = now(r[8]);
      if (a && a.min != null) { ah = plural(a.qty || 1, 'is', 'are') + ' on the Auction House, from ' + money(a.min); cost = cost == null ? a.min : Math.min(cost, a.min); }
      else ah = 'none is on the Auction House today';
    }
    if (rr || ah) s.push(up1(rr ? 'it’s ' + rr + (ah ? ', and ' + ah : '') : ah) + '.');
    var other = e ? e.parts.filter(function (p) { return p.id !== skip; }).map(function (p) {
      return (p.c > 1 ? p.c + ' ' : '') + nm(p.id) + (p.v == null ? ' (no price today)' : ' (' + money(p.v * p.c) +
        (p.herb ? ({ pick: ', or pick it', loot: ', or loot it', de: ', or disenchant for it' }[myMats()[p.id]] || ' on the Auction House') : VBUY[p.id] != null && buyCost(p.id) === VBUY[p.id] ? ' from a vendor' : ' on the Auction House') + ')');
    }) : [];
    if (other.length) s.push('It also needs ' + listAnd(other) + '.');
    if (cost != null && profit > 0) s.push('The recipe pays for itself after ' + plural(Math.max(1, Math.ceil(cost / profit)), 'craft') + '.');
    return s.join(' ');
  }
  /* The block under a row: head is a label like "Coming up", with the recipe's name and profit. */
  function learnHtml(rid, skip, profit, head) {
    return '<span class="mk-sub mk-learn">' + (head ? '<b>' + esc(head) + ':</b> ' + rxLink(rid) + esc(profit > 0 ? ', +' + money(profit) + ' a craft. ' : '. ') : '<b>How to learn it:</b> ') +
      esc(learnText(rid, skip, profit)) + '</span>';
  }
  var highEl = $('#mk-high'), highNote = $('#mk-high-note');
  function highExtra(x, plan) {
    var h = plan[x.id], out = '';
    if (h && h.act === 'craft' && rxState(h.rid) === 'learn') out += learnHtml(h.rid, x.id, h.profit);
    var w = whyHtml(x.id, x.c.pct, { quiet: true });
    return out + (w ? '<span class="mk-sub">' + w + '</span>' : '');
  }
  function renderAlerts() {
    var hi = latest() ? sellHigh().slice(0, 3) : [], skip = {}, plan = hi.length ? herbPlan() : {};
    hi.forEach(function (x) { skip[x.id] = 1; });
    if (highEl && highNote) {
      highEl.innerHTML = hi.map(function (x) { return matRow(x.id, highExtra(x, plan), highWhy(x, plan)); }).join('');
      highNote.textContent = !loaded ? 'Waiting for prices…' : !latest() ? 'No prices yet.' : days.length < 4 ? 'This starts once there are a few days of prices to compare.'
        : hi.length ? (hi.length === 1 ? 'One of yours is selling' : 'Your top ' + hi.length + ' selling') + ' 15% or more above usual, highest first.' : 'None of your herbs, or potions that pay to craft, is selling 15% or more above its usual price.';
    }
    var hits = tracked().filter(function (id) { return !skip[id]; }).map(function (id) { return { id: id, a: alertFor(id) }; }).filter(function (x) { return x.a; })
      .sort(function (x, y) { return Math.abs(y.a.c.pct) - Math.abs(x.a.c.pct); });
    var h = '', more = $('#mk-alert-more');
    hits.slice(0, alertAll ? 12 : 5).forEach(function (x) { h += '<li>' + alertLine(x.id, x.a) + whyHtml(x.id, x.a.c.pct) + '</li>'; });
    if (!h) h = '<li>' + (days.length < 4 ? 'Big moves start once there are a few days of prices to compare.' : 'Nothing unusual today.') + '</li>';
    alertList.innerHTML = h;
    if (more) {
      more.hidden = hits.length <= 5;
      more.textContent = alertAll ? 'Show the first five' : 'Show all ' + Math.min(hits.length, 12);
      more.setAttribute('aria-expanded', alertAll ? 'true' : 'false');
    }
  }
  function chgCell(c, sp) {
    sp = sp || '';
    if (!c) return '<span class="mk-chg"><span aria-hidden="true">–</span><span class="vh">no usual price yet</span>' + sp + '</span>';
    var p = pct(c.pct);
    return '<span class="mk-chg">' + (p === '0%' ? '0%<span class="vh"> change on usual</span>' : (c.pct >= 0 ? '▲ ' : '▼ ') + p.slice(1) + '<span class="vh">' + (c.pct >= 0 ? ' up' : ' down') + ' on usual</span>') + sp + '</span>';
  }
  function subFor(id) {
    var n = now(id), sub = [];
    if (n && n.min != null && n.min < n.price) sub.push('cheapest listing ' + money(n.min));
    if (n && n.qty != null) sub.push(n.qty.toLocaleString('en-GB') + ' listed');
    if (!n) sub.push(days.length ? 'none listed today' : 'no prices yet');
    var rt = n ? rateText(id) : '';
    if (rt) sub.push(rt);
    return sub;
  }
  function swatch(id) { return onChart(id) ? '<span class="mk-sw s' + chartSlot[id] + '" aria-hidden="true"></span>' : ''; }
  function matRow(id, extra, why) {
    var n = now(id), al = alertFor(id), on = onChart(id), vh = why || verdictHtml(id);
    return '<li class="' + (on ? 'on' : '') + (al ? ' alert' : '') + '"><span class="mk-name">' + swatch(id) + itemBtn(id, on) + '</span>' +
      '<span class="mk-price">' + (n ? money(n.price) : '—') + '</span>' + chgCell(change(id), spark(id)) +
      '<span class="mk-sub">' + (vh ? vh + ' · ' : '') + esc(subFor(id).join(' · ')) + (al ? ' · <strong>big move</strong>' : '') + '</span>' + (extra || '') + '</li>';
  }
  function renderMats() {
    var h = '';
    P().mats.forEach(function (id) { h += typeof id === 'string' ? '<li class="mk-group"><span class="label">' + esc(id) + '</span></li>' : matRow(id); });
    matsEl.innerHTML = h;
  }
  function renderCrafts() {
    var h = '';
    P().crafts.forEach(function (id) {
      var c = CR[id], e = craftEval(id), name = nm(id) + (c && c.y > 1 ? ' (makes ' + c.y + ')' : '');
      var parts = c ? c.r.map(function (r) { return (r[1] > 1 ? r[1] + ' ' : '') + nm(r[0]); }).join(', ') : '';
      var chip = !e ? '<span class="chip">No price yet</span>'
        : (e.diff >= 0 ? '<span class="chip ok"><span class="nc">' + money(e.diff) + '</span> profit</span>' : '<span class="chip bad"><span class="nc">' + money(-e.diff) + '</span> loss</span>');
      var kn = CH && myProfs().indexOf(prof) >= 0 ? (knows(id) ? '<span class="chip blue">Known</span>' : '') : '';
      var sp = sparkSvg(evalSeries(function () { var x = craftEval(id); return x ? x.diff : null; }), 'Profit on ' + nm(id)), rt = rateText(id);
      h += '<li class="' + (onChart(id) ? 'on' : '') + '"><div class="mk-craft-head"><span class="mk-name">' + swatch(id) + '<button type="button" class="mk-item" data-item="' + id + '" aria-pressed="' + onChart(id) + '">' + esc(name) + '</button></span><span class="mk-chips">' + kn + chip + sp + '</span></div>' +
        '<span class="mk-sub">' + (e ? (e.vendor ? 'A vendor pays ' : 'Sells for ') + money(e.value) + (e.vendor ? '' : ' after the cut') + ' · materials ' + money(e.cost) + ' · ' : '') + esc(parts) + (rt ? ' · ' + esc(rt) : '') + '</span></li>';
    });
    craftsEl.innerHTML = h;
  }
  function renderPrices() {
    renderStatus(); renderAlerts(); renderDeals(); renderCraftList(); renderSell(); renderGlance(); renderHerb(); renderMats(); renderCrafts(); drawChart();
    try { document.dispatchEvent(new CustomEvent('wowf:prices')); } catch (e) {}
  }
  function renderGold() { renderAlerts(); renderSell(); renderGlance(); renderHerb(); }

  /* ---------- Chart: up to six items, as prices or rebased to 100 on each item's first day ---------- */
  var modeEls = $$('input[name="mkmode"]'), legendEl = $('#mk-legend'), tableEl = $('#mk-table'), chartNote = $('#mk-chart-note'), liveEl = $('#mk-live');
  var cmode = store.get('wowf-mkmode', 'price') === 'index' ? 'index' : 'price';
  var pts = [], hi = -1, SER = [];
  function niceStep(range) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000];
    for (var i = 0; i < steps.length; i++) if (steps[i] >= range / 3) return steps[i];
    return steps[steps.length - 1];
  }
  function idxStep(range) {
    var steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    for (var i = 0; i < steps.length; i++) if (steps[i] >= range / 4) return steps[i];
    return 2000;
  }
  function fmtV(v) { return cmode === 'index' ? String(Math.round(v)) : money(v); }
  function announce(t) { if (liveEl) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = t; }, 30); } }
  function seriesFor(id) {
    var s = [];
    days.forEach(function (d) { var p = point(d, id); if (p && p.price != null) s.push({ d: d.d, min: p.min, price: p.price, p20: p.p20, qty: p.qty, src: d.src }); });
    var base = s.length ? s[0].price : null;
    s.forEach(function (p) { p.v = cmode === 'index' ? (base > 0 ? p.price / base * 100 : null) : p.price; });
    return { id: id, slot: chartSlot[id], s: s.filter(function (p) { return p.v != null; }) };
  }
  function chartTitle(ids) {
    if (ids.length === 1) return nm(ids[0]);
    if (ids.length <= 3) return ids.slice(0, -1).map(nm).join(', ') + ' and ' + nm(ids[ids.length - 1]);
    return nm(ids[0]) + ', ' + nm(ids[1]) + ' and ' + (ids.length - 2) + ' more';
  }
  function at(s, d) { for (var i = 0; i < s.length; i++) if (s[i].d === d) return s[i]; return null; }
  function renderLegend() {
    if (chartIds.length < 2) { legendEl.hidden = true; legendEl.innerHTML = ''; return; }
    legendEl.hidden = false;
    legendEl.innerHTML = chartIds.map(function (id) {
      return '<li><span class="mk-sw s' + chartSlot[id] + '" aria-hidden="true"></span><span class="lg-name">' + esc(nm(id)) + '</span>' +
        '<button type="button" class="mk-x" data-unchart="' + id + '" aria-label="Take ' + esc(nm(id)) + ' off the chart"><span aria-hidden="true">×</span></button></li>';
    }).join('');
  }
  function renderTable() {
    if (!SER.length) { tableEl.innerHTML = '<p class="note">No prices to show yet.</p>'; return; }
    var dset = {};
    SER.forEach(function (x) { x.s.forEach(function (p) { dset[p.d] = 1; }); });
    var h = '<table class="mk-table"><caption class="vh">' + esc(chartTitle(chartIds)) + ', each day</caption><thead><tr><th scope="col">Day</th>';
    SER.forEach(function (x) { h += '<th scope="col"><span class="mk-sw s' + x.slot + '" aria-hidden="true"></span>' + esc(nm(x.id)) + '</th>'; });
    h += '</tr></thead><tbody>';
    Object.keys(dset).sort().reverse().forEach(function (d) {
      h += '<tr><th scope="row">' + esc(dayLabel(d)) + '</th>';
      SER.forEach(function (x) {
        var p = at(x.s, d);
        h += '<td>' + (p ? money(p.price) + (cmode === 'index' ? ' <span class="t-idx">(' + Math.round(p.v) + ')</span>' : '') : '—') + '</td>';
      });
      h += '</tr>';
    });
    tableEl.innerHTML = h + '</tbody></table>';
  }
  function drawChart() {
    var ids = chartIds.slice();
    titleEl.textContent = chartTitle(ids);
    modeEls.forEach(function (r) { r.checked = r.value === cmode; });
    chartNote.textContent = cmode === 'index'
      ? 'Each line starts at 100 on its first day with a price, so items of any price can share the chart: 120 means 20% dearer than that first day. Hover, tap or use the arrow keys to read a day.'
      : 'What the cheapest 20 cost each, each day.' + (ids.length === 1 && usual(ids[0]) != null ? ' The dashed line is its usual price.' : '') + ' Hover, tap or use the arrow keys to read a day.';
    renderLegend();
    SER = ids.map(seriesFor).filter(function (x) { return x.s.length; });
    tipEl.hidden = true; hi = -1; pts = [];
    if (!SER.length) {
      chartEl.innerHTML = '<p class="note mk-empty">' + (loaded ? 'No prices for ' + (ids.length === 1 ? 'this item' : 'these items') + ' yet.' : 'Loading prices…') + '</p>';
      chartEl.setAttribute('aria-label', chartTitle(ids) + ': no prices yet');
      renderTable();
      return;
    }
    var dset = {};
    SER.forEach(function (x) { x.s.forEach(function (p) { dset[p.d] = 1; }); });
    var ds = Object.keys(dset).sort(), labels = SER.length > 1 && SER.length <= 4;
    var W = Math.max(280, Math.round(chartEl.clientWidth || 600)), H = 220, L = cmode === 'index' ? 40 : 56, T = 14, B = 30, R = 16;
    if (labels) R = Math.round(Math.min(W * 0.34, 20 + Math.max.apply(null, SER.map(function (x) { return nm(x.id).length; })) * 6.4));
    var u = SER.length === 1 && cmode === 'price' ? usual(SER[0].id) : null, vals = [];
    SER.forEach(function (x) { x.s.forEach(function (p) { vals.push(p.v); }); });
    if (u != null) vals.push(u);
    if (cmode === 'index') vals.push(100);
    var lo = Math.min.apply(null, vals), top = Math.max.apply(null, vals);
    if (top === lo) { lo = lo * 0.8; top = top * 1.2 || 1; }
    var padv = (top - lo) * 0.15; lo = Math.max(0, lo - padv); top = top + padv;
    var step = cmode === 'index' ? idxStep(top - lo) : niceStep(top - lo), y0 = Math.floor(lo / step) * step, y1 = Math.ceil(top / step) * step;
    lo = y0; top = y1 === y0 ? y0 + step : y1;
    var t0 = Date.parse(ds[0] + 'T12:00:00Z'), t1 = Date.parse(ds[ds.length - 1] + 'T12:00:00Z');
    var X = function (d) { return ds.length === 1 || t1 === t0 ? (L + W - R) / 2 : L + (Date.parse(d + 'T12:00:00Z') - t0) / (t1 - t0) * (W - L - R); };
    var Y = function (v) { return T + (1 - (v - lo) / (top - lo)) * (H - T - B); };
    var g = '';
    for (var v = lo; v <= top + 0.001; v += step) {
      g += '<line class="grid' + (cmode === 'index' && Math.abs(v - 100) < 0.001 ? ' base' : '') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/>' +
        '<text class="ylab" x="' + (L - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + fmtV(v) + '</text>';
    }
    var xl = ds.length === 1 ? [ds[0]] : (ds.length === 2 ? [ds[0], ds[1]] : [ds[0], ds[Math.floor((ds.length - 1) / 2)], ds[ds.length - 1]]);
    xl.forEach(function (d, i) {
      var anchor = ds.length === 1 ? 'middle' : (i === 0 ? 'start' : (i === xl.length - 1 ? 'end' : 'middle'));
      g += '<text class="xlab" x="' + X(d).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '">' + esc(dayLabel(d)) + '</text>';
    });
    if (u != null) {
      g += '<line class="usual" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(u).toFixed(1) + '" y2="' + Y(u).toFixed(1) + '"/>' +
        '<text class="ulab" x="' + (W - R) + '" y="' + (Y(u) - 5).toFixed(1) + '" text-anchor="end">usual ' + money(u) + '</text>';
    }
    SER.forEach(function (x) {
      if (x.s.length > 1) g += '<path class="ln s' + x.slot + '" d="' + x.s.map(function (p, i) { return (i ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ') + '"/>';
    });
    SER.forEach(function (x) { var p = x.s[x.s.length - 1]; g += '<circle class="dot s' + x.slot + '" cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4"/>'; });
    if (labels) {
      /* Names at the end of each line, nudged apart so they never overlap. */
      var room = Math.max(3, Math.floor((R - 12) / 6.4));
      var lab = SER.map(function (x) {
        var p = x.s[x.s.length - 1], t = nm(x.id);
        return { x: X(p.d) + 9, y: Y(p.v) + 4, t: t.length > room ? t.slice(0, room - 1) + '…' : t };
      }).sort(function (a, b) { return a.y - b.y; });
      for (var i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 13) lab[i].y = lab[i - 1].y + 13;
      var over = lab[lab.length - 1].y - (H - B + 2);
      if (over > 0) lab.forEach(function (l) { l.y -= over; });
      lab.forEach(function (l) { g += '<text class="dlab" x="' + l.x.toFixed(1) + '" y="' + l.y.toFixed(1) + '">' + esc(l.t) + '</text>'; });
    }
    g += '<line class="cross" id="mk-cross" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"/>';
    SER.forEach(function (x, i) { g += '<circle class="hot s' + x.slot + '" id="mk-hot-' + i + '" r="5" cx="0" cy="0" visibility="hidden"/>'; });
    g += '<rect id="mk-hit" x="0" y="0" width="' + W + '" height="' + H + '" fill="transparent"/>';
    chartEl.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' + g + '</svg>';
    pts = ds.map(function (d) {
      return { x: X(d), d: d, rows: SER.map(function (x) { var p = at(x.s, d); return p ? { id: x.id, slot: x.slot, p: p, y: Y(p.v) } : null; }) };
    });
    chartEl.setAttribute('aria-label', (cmode === 'index' ? 'Rebased to 100 on the first day. ' : '') + SER.map(function (x) {
      var a = x.s[0], b = x.s[x.s.length - 1];
      return nm(x.id) + ': ' + fmtV(b.v) + ' on ' + dayLabel(b.d) + (x.s.length > 1 ? ', from ' + fmtV(a.v) + ' on ' + dayLabel(a.d) : '');
    }).join('; ') + (u != null ? '. Usual price ' + money(u) + '.' : '.'));
    var svg = chartEl.querySelector('svg');
    function near(clientX) {
      var r = svg.getBoundingClientRect(), x = (clientX - r.left) / r.width * W, best = 0;
      for (var i = 1; i < pts.length; i++) if (Math.abs(pts[i].x - x) < Math.abs(pts[best].x - x)) best = i;
      return best;
    }
    svg.addEventListener('pointermove', function (e) { show(near(e.clientX)); });
    svg.addEventListener('pointerdown', function (e) { show(near(e.clientX)); });
    svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
    renderTable();
  }
  function show(i) {
    if (!pts.length) return;
    hi = Math.max(0, Math.min(pts.length - 1, i));
    var q = pts[hi], svg = chartEl.querySelector('svg');
    if (!svg) return;
    var cross = svg.querySelector('#mk-cross'), topY = Infinity;
    cross.setAttribute('x1', q.x.toFixed(1)); cross.setAttribute('x2', q.x.toFixed(1)); cross.setAttribute('visibility', 'visible');
    q.rows.forEach(function (r, k) {
      var hot = svg.querySelector('#mk-hot-' + k);
      if (!hot) return;
      if (!r) { hot.setAttribute('visibility', 'hidden'); return; }
      hot.setAttribute('cx', q.x.toFixed(1)); hot.setAttribute('cy', r.y.toFixed(1)); hot.setAttribute('visibility', 'visible');
      topY = Math.min(topY, r.y);
    });
    var rows = q.rows.filter(Boolean).sort(function (a, b) { return b.p.v - a.p.v; }), h = '<b>' + esc(dayLabel(q.d)) + '</b>';
    if (SER.length === 1 && rows.length) {
      var p = rows[0].p;
      h += '<br>' + (cmode === 'index' ? Math.round(p.v) + ' · ' : '') + (p.p20 != null ? money(p.price) + ' each for the cheapest 20' : 'Cheapest listing ' + money(p.price)) +
        (p.p20 != null && p.min != null && p.min < p.price ? '<br>Cheapest listing ' + money(p.min) : '') +
        (p.qty != null ? '<br>' + p.qty.toLocaleString('en-GB') + ' listed' : '') + (p.src === 'ahledger' ? '<br>From AHledger’s scans' : '');
    } else {
      rows.forEach(function (r) {
        h += '<br><span class="mk-sw s' + r.slot + '" aria-hidden="true"></span>' + esc(nm(r.id)) + ' <b>' + (cmode === 'index' ? Math.round(r.p.v) : money(r.p.price)) + '</b>' +
          (cmode === 'index' ? ' · ' + money(r.p.price) : '');
      });
      if (rows.length < SER.length) h += '<br>' + plural(SER.length - rows.length, 'item') + ' with no price that day';
    }
    tipEl.innerHTML = h;
    tipEl.hidden = false;
    var r = svg.getBoundingClientRect(), wrap = chartEl.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    var sx = r.width / vb.width, sy = r.height / vb.height;
    var left = r.left - wrap.left + q.x * sx, topPx = r.top - wrap.top + (isFinite(topY) ? topY : 14) * sy;
    var tw = tipEl.offsetWidth, ww = chartEl.clientWidth;
    tipEl.style.left = Math.max(tw / 2, Math.min(ww - tw / 2, left)) + 'px';
    tipEl.style.top = Math.max(tipEl.offsetHeight + 10, topPx) + 'px';
  }
  function hide() {
    tipEl.hidden = true; hi = -1;
    var svg = chartEl.querySelector('svg');
    if (!svg) return;
    svg.querySelector('#mk-cross').setAttribute('visibility', 'hidden');
    $$('circle.hot', svg).forEach(function (c) { c.setAttribute('visibility', 'hidden'); });
  }
  chartEl.addEventListener('keydown', function (e) {
    if (!pts.length) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(hi < 0 ? pts.length - 1 : hi + (e.key === 'ArrowLeft' ? -1 : 1)); }
    else if (e.key === 'Home') { e.preventDefault(); show(0); }
    else if (e.key === 'End') { e.preventDefault(); show(pts.length - 1); }
    else if (e.key === 'Escape') { hide(); return; }
    else return;
    announce(tipEl.innerText.replace(/\s*\n\s*/g, ', '));
  });
  chartEl.addEventListener('focus', function () { if (pts.length) show(pts.length - 1); });
  chartEl.addEventListener('blur', hide);
  modeEls.forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { cmode = r.value === 'index' ? 'index' : 'price'; store.set('wowf-mkmode', cmode); drawChart(); } });
  });

  /* ---------- Skill-up tab ---------- */
  var suProf = $('#su-prof'), suCur = $('#su-cur'), suPick = $('#su-pick'), suPickRow = $('#su-pick-row');
  var hzSkill = $('#hz-skill'), hzAll = $('#hz-all');
  function rt() { return ROUTES[skprof]; }
  function routeHerbs(r) { return r.s.some(function (st) { return st[0] !== 'T' && st[2].some(function (o) { return (RCP[o[0]] || [, , , []])[3].some(function (x) { return HERB[x[0]] != null; }); }); }); }
  function curFor(key) {
    var r = ROUTES[key], p = profSkill(r.n), saved = store.get('wowf-skcur-' + key, null);
    if (p && (!saved || saved.at !== CH.at)) { store.set('wowf-skcur-' + key, { v: p.sk, at: CH.at }); return p.sk; }
    if (saved && saved.v >= 1) return saved.v;
    return 1;
  }
  function herbSkill() {
    var p = profSkill('Herbalism'), saved = store.get('wowf-hzskill', null);
    if (p && (!saved || saved.at !== CH.at)) { store.set('wowf-hzskill', { v: p.sk, at: CH.at }); return p.sk; }
    if (saved && saved.v >= 1) return saved.v;
    return Math.min(300, Math.max(1, charLevel() * 5));
  }
  function clampSkill(v) { return Math.max(1, Math.min(300, Math.round(+v) || 1)); }
  function tile(n, lab) { return '<div class="mk-tile"><span class="t-num">' + n + '</span><span class="t-lab">' + lab + '</span></div>'; }
  function optCost(rid, n, pick) {
    var r = RCP[rid], cost = 0, miss = false;
    if (!r) return null;
    r[3].forEach(function (x) { if (pick && HERB[x[0]] != null) return; var u = unitCost(x[0], 1); if (u == null) miss = true; else cost += u * x[1] * n; });
    return miss ? null : cost;
  }
  function fillSkillProfs() {
    var mine = {};
    if (CH && Array.isArray(CH.profs)) CH.profs.forEach(function (p) { mine[p[0]] = 1; });
    var order = SKORDER.filter(function (k) { return mine[ROUTES[k].n]; }).concat(SKORDER.filter(function (k) { return !mine[ROUTES[k].n]; }));
    suProf.innerHTML = order.map(function (k) { return '<option value="' + k + '"' + (k === skprof ? ' selected' : '') + '>' + esc(ROUTES[k].n) + (mine[ROUTES[k].n] ? ' (yours)' : '') + '</option>'; }).join('');
  }
  function renderSkill() {
    if (!sPanel) return;
    STRICT = true;
    try { drawSkill(); } finally { STRICT = false; }
  }
  function drawSkill() {
    var r = rt(), cur = clampSkill(suCur.value), lvl = charLevel(), herbs = routeHerbs(r);
    $('#su-cur-label').textContent = 'Your ' + r.n + ' skill';
    $('#su-steps-head').textContent = r.n + ', step by step';
    suPickRow.hidden = !herbs;
    var pick = herbs && suPick.checked, opts = store.get('wowf-skopt-' + skprof, {}) || {};
    var known = profSkill(r.n), maxNow = known ? known.max : null;
    var M = cur < 150 ? 150 : (cur < 225 ? 225 : 300);
    var inv = {}, shop = {}, crafts = 0, done = 0, h = '', firstNow = true, nextTxt = '', toM = 0, total = 0, gaps = 0;
    r.s.forEach(function (st, i) {
      if (st[0] === 'T') {
        var cap = st[2], need = st[3], lv = st[4];
        if ((maxNow != null && maxNow > cap) || cur > cap) return;
        var can = cur >= need && lvl >= lv;
        h += '<li class="train' + (can && firstNow ? ' now' : '') + '"><span class="sk-range">at ' + cap + '</span><div class="sk-body"><div class="sk-head"><b>Train ' + esc(st[1]) + ' ' + esc(r.n) + '</b>' +
          (can ? '<span class="chip ok">You can train now</span>' : '<span class="chip">Needs skill ' + need + (lv ? ', level ' + lv : '') + '</span>') + '</div>' +
          '<span class="mk-sub">Your skill stops at ' + cap + ' until you do. From ' + esc(st[5]) + '.</span></div></li>';
        if (can && firstNow) { nextTxt = 'Train ' + st[1]; firstNow = false; }
        return;
      }
      var a = st[0], b = st[1], o = st[2], ci = Math.min(o.length - 1, Math.max(0, +opts[i] || 0)), rid = o[ci][0], n = o[ci][1];
      var left = cur >= b ? 0 : (cur <= a ? n : Math.ceil(n * (b - cur) / (b - a)));
      if (!left) { done++; return; }
      var rec = RCP[rid], item = rec[1], y = rec[2] || 1, cost = 0, miss = false, parts = [];
      rec[3].forEach(function (x) {
        var id = x[0], needN = x[1] * left, have = Math.min(inv[id] || 0, needN);
        if (have) inv[id] -= have;
        var buy = needN - have;
        parts.push((x[1] > 1 ? x[1] + ' ' : '') + nm(id) + (have ? ' (' + have + ' made earlier)' : ''));
        if (buy > 0) {
          shop[id] = (shop[id] || 0) + buy;
          if (pick && HERB[id] != null) return;
          var u = unitCost(id, 1);
          if (u == null) miss = true; else cost += u * buy;
        }
      });
      if (item) inv[item] = (inv[item] || 0) + left * y;
      crafts += left; total += cost; if (b <= M) toM += cost; if (miss) gaps++;
      var nowCls = firstNow ? 'now' : '';
      if (firstNow) { nextTxt = rec[0] + ' ×' + left; firstNow = false; }
      var alt = '';
      if (o.length > 1) {
        alt = '<label class="sk-alt-l"><span class="vh">Recipe for ' + a + ' to ' + b + '</span><select class="select sk-alt" data-step="' + i + '">' +
          (function () {
            var oc = o.map(function (x) { return optCost(x[0], x[1], pick); }), priced = oc.filter(function (v) { return v != null; });
            var low = priced.length > 1 ? Math.min.apply(null, priced) : null;
            return o.map(function (x, k) {
              return '<option value="' + k + '"' + (k === ci ? ' selected' : '') + '>' + esc(RCP[x[0]][0]) + ' ×' + x[1] + ' · ' + (oc[k] == null ? 'not all priced' : money(oc[k]) + (oc[k] === low ? ', cheapest' : '')) + '</option>';
            }).join('');
          })() +
          '</select></label>';
      }
      var title = item ? '<button type="button" class="mk-item" data-item="' + item + '">' + esc(rec[0]) + '</button>' : esc(rec[0]);
      h += '<li class="' + nowCls + '"><span class="sk-range">' + Math.max(a, cur) + '–' + b + '</span><div class="sk-body"><div class="sk-head"><b>' + title + ' ×' + left + (y > 1 ? ' (makes ' + y + ' each)' : '') + '</b>' +
        '<span class="mk-chips">' + (KNOWNR[rid] ? '<span class="chip blue">Known</span>' : '') + '<span class="val">' + money(cost) + (miss ? '+' : '') + '</span></span></div>' +
        '<span class="mk-sub">Each: ' + esc(parts.join(', ')) + (st[3] ? '. Craft count is an estimate.' : '.') + (miss ? ' Some materials aren’t priced yet.' : '') + (st[4] ? ' ' + esc(st[4]) : '') + '</span>' + alt + '</div></li>';
    });
    if (done || cur > 1) h = '<li class="done"><span class="sk-range">1–' + cur + '</span><div class="sk-body"><span class="mk-sub">Already done.</span></div></li>' + h;
    if (cur >= 300) h = '<li class="done"><span class="sk-range">300</span><div class="sk-body"><span class="mk-sub">You’ve reached the top of ' + esc(r.n) + '.</span></div></li>';
    $('#su-steps').innerHTML = h;
    var rows = Object.keys(shop).map(Number).map(function (id) {
      var u = unitCost(id, 1), b = buyCost(id), n = now(id);
      var how = VBUY[id] != null && b === VBUY[id] ? 'vendor' : ((b == null && u != null) || (b != null && u != null && u < b - 0.01) ? 'craft' : 'ah');
      return { id: id, q: shop[id], u: u, t: u == null ? null : u * shop[id], herb: HERB[id] != null, how: how, listed: n ? (n.qty || 0) : 0 };
    }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    var herbN = 0, herbCost = 0, missing = [];
    rows.forEach(function (x) {
      if (x.herb) { herbN += x.q; if (x.t != null) herbCost += x.t; }
      if (x.u == null && !(pick && x.herb)) missing.push(nm(x.id));
    });
    var tiles = '';
    if (cur < 300) {
      if (M < 300) tiles += tile(money(toM), 'to reach ' + M + (pick ? ', picking your own herbs' : ''));
      tiles += tile(money(total) + (gaps ? '+' : ''), 'to reach 300' + (pick ? ', picking your own herbs' : '') + (gaps ? ', plus what isn’t priced yet' : ''));
      tiles += pick ? tile(plural(herbN, 'herb'), 'to pick on the way') : tile(plural(crafts, 'craft'), 'left to make');
      if (nextTxt) tiles += tile(esc(nextTxt), 'next');
    }
    $('#su-tiles').innerHTML = tiles;
    var resale = 0;
    Object.keys(inv).forEach(function (k) { var o = bestOut(+k); if (inv[k] > 0 && o != null) resale += o * inv[k]; });
    var sh = '';
    rows.forEach(function (x) {
      var note = x.how === 'vendor' ? 'from a vendor' : (x.how === 'craft' ? 'cheaper made from its materials' : 'Auction House');
      if (x.herb) note += ' · Herbalism ' + HERB[x.id] + (pick ? ' · you’ll pick these' : '');
      var price = pick && x.herb ? 'pick' : (x.t == null ? '—' : money(x.t));
      var each = x.u == null ? (x.listed ? 'Only ' + x.listed + ' listed, too few to price' : days.length ? 'None listed yet' : 'No prices yet') : money(x.u) + ' each';
      sh += '<li' + (pick && x.herb ? ' class="picked"' : '') + '><button type="button" class="mk-item" data-item="' + x.id + '">' + esc(nm(x.id)) + '</button><span class="mk-price">' + price + '</span>' +
        '<span class="mk-chg">×' + x.q.toLocaleString('en-GB') + '</span><span class="mk-sub">' + esc(each + ' · ' + note) + '</span></li>';
    });
    $('#su-shop').innerHTML = sh || '<li><span class="mk-sub">Nothing left to buy.</span></li>';
    $('#su-shop-note').textContent = (missing.length ? missing.length + ' of these can’t be priced yet because ' + (days.length ? 'few or none are listed' : 'there are no prices yet') + ', so they aren’t in the totals: ' + missing.join(', ') + '. Few players are that high yet, so expect these to get cheaper. ' : '') +
      (!pick && herbCost > 0 ? 'Herbs are ' + money(herbCost) + ' of the total, and you can pick them yourself. ' : '') +
      (resale > 0 ? 'Selling what you make, to the Auction House or a vendor, would bring back about ' + money(resale) + ' at today’s prices, though the market won’t take hundreds at once.' : '');
    var sy = profSkill(r.n);
    $('#su-src').innerHTML = esc(sy && sy.sk === cur ? (CH.stub ? 'Your skill, as set at the top of the page. ' : 'Your skill, synced from your character ' + stamp(CH.at) + '. ') : (sy ? 'Your synced skill is ' + sy.sk + '; change the number to plan from somewhere else. ' : 'Enter your skill to plan from it. ')) +
      'Route from <a href="' + esc(r.url) + '" rel="noopener">' + esc(r.src) + '’s Forever guide</a>, with recipes from Blizzard’s Forever data.';
  }

  /* ---------- Herb zones tab ---------- */
  var KM2 = 0.83612736 / 1e6;
  function zoneScores(sk, lvl, fac) {
    var enemy = fac === 'Horde' ? 'A' : 'H';
    var every = HZ.filter(function (z) { return z[4] !== enemy; }).map(function (z) {
      var counts = z[6], tot = 0, can = 0, canPriced = 0, value = 0, herbs = [];
      Object.keys(counts).forEach(function (k) {
        var id = +k, c = counts[k], v = thin(id) ? null : sellNet(id), ok = HERB[id] <= sk;
        tot += c;
        if (ok) { can += c; if (v != null) { canPriced += c; value += c * v; } }
        herbs.push({ id: id, c: c, v: v, ok: ok });
      });
      var area = z[5] * KM2;
      return { z: z, tot: tot, can: can, perNode: canPriced ? value / canPriced : null, score: area ? value / area : 0, density: area ? can / area : 0,
        herbs: herbs.sort(function (a, b) { return b.c - a.c; }), here: lvl >= z[2] && lvl <= z[3], near: z[2] <= lvl + 10 && z[3] >= lvl - 5 };
    });
    /* Without prices, rank by how many herbs you can pick per square km instead. */
    var priced = every.some(function (r) { return r.score > 0; });
    if (!priced) every.forEach(function (r) { r.score = r.density; });
    /* 100 is the best zone your faction can farm at your skill, whether or not it's shown, so scores don't shift with the filter. */
    var best = Math.max.apply(null, every.map(function (r) { return r.score; }));
    if (!(best > 0)) best = 1;
    return { every: every, priced: priced, best: best };
  }
  function renderZones() {
    if (!hPanel) return;
    var sk = clampSkill(hzSkill.value), lvl = charLevel(), all = hzAll.checked, fac = charFaction();
    var zs = zoneScores(sk, lvl, fac), every = zs.every, priced = zs.priced, best = zs.best;
    var rows = every.filter(function (r) { return all || r.near; });
    rows.sort(function (a, b) { return b.score - a.score || b.density - a.density; });
    var h = '';
    rows.forEach(function (r) {
      var z = r.z, rating = Math.round(r.score / best * 100), share = r.tot ? Math.round(r.can / r.tot * 100) : 0;
      var chips = '<span class="chip' + (r.here ? ' ok' : '') + '">Lv ' + z[2] + '–' + z[3] + '</span>' + (z[2] > lvl ? '<span class="chip">Above your level</span>' : '') + (z[4] === 'C' ? '' : '<span class="chip">' + (z[4] === 'H' ? 'Horde' : 'Alliance') + '</span>');
      var mix = r.herbs.map(function (x) {
        var sh = x.c / r.tot * 100;
        return (x.ok ? '' : '[') + nm(x.id) + ' ' + (sh < 0.5 ? 'under 1' : Math.round(sh)) + '%' + (x.ok ? (x.v != null ? ' (' + money(x.v) + ')' : ' (not priced)') : ', needs ' + HERB[x.id] + ']');
      }).join(' · ');
      h += '<li class="' + (r.here ? 'on' : '') + '"><span class="hz-name"><b>' + esc(z[1]) + '</b> <span class="mk-chips">' + chips + '</span></span>' +
        '<span class="mk-price">' + (r.perNode == null ? '—' : money(r.perNode)) + '</span><span class="mk-chg">' + rating + '<span class="vh"> out of 100</span></span>' +
        '<div class="hz-bar bar" aria-hidden="true"><span style="width:' + Math.max(rating, r.score > 0 ? 2 : 0) + '%"></span></div>' +
        '<span class="mk-sub">You can pick ' + share + '% of its ' + r.tot.toLocaleString('en-GB') + ' herb spawn points, about ' + r.density.toFixed(1) + ' per square km.</span>' +
        '<span class="mk-sub">' + esc(mix) + '</span></li>';
    });
    $('#hz-list').innerHTML = h || '<li><span class="mk-sub">No zones to show.</span></li>';
    var next = Object.keys(HERB).map(Number).filter(function (id) { return HERB[id] > sk && id !== 2452; }).sort(function (a, b) { return HERB[a] - HERB[b]; })[0];
    var sy = profSkill('Herbalism'), nv = next ? sellNet(next) : null;
    $('#hz-src').textContent = (sy && sy.sk === sk ? (CH.stub ? 'Skill as set at the top of the page. ' : 'Skill synced from your character ' + stamp(CH.at) + '. ') : (sy ? 'Your synced skill is ' + sy.sk + '. ' : '')) +
      (next ? 'Your next herb is ' + nm(next) + ' at ' + HERB[next] + (nv != null ? ', selling for ' + money(nv) + ' after the cut' : '') + '. ' : '') +
      (priced ? '' : 'There are no prices to go on yet, so zones are ranked by how many herbs you can pick per square km. ') +
      (all ? 'Showing every zone you can safely farm as ' + fac + '.' : 'Showing zones around level ' + lvl + '.');
  }

  /* Forever's bonus finds from picking herbs. Where they come from: wow-professions.com and Warcraft Tavern's Forever Herbalism pages. */
  var BONUS = [
    [249399, 'Found while picking Earthroot, Mageroyal and Briarthorn; guides also name Stranglekelp, Bruiseweed and Kingsblood.', 15],
    [249424, 'Found while picking Fadeleaf and Goldthorn, and probably Kingsblood (guides disagree).', 125],
    [249274, 'A scarce find from higher herbs. Which ones isn’t documented yet.', 0],
    [268415, 'Found while picking Peacebloom and Silverleaf. Planted in a Greenhouse (Herbalism 140), they grow Peacebloom or Earthroot.', 1],
    [268416, 'Found while picking Briarthorn; they grow Silverleaf or Kingsblood.', 70], [268417, '', 0], [268418, '', 0]
  ];
  function renderBonus() {
    var el = $('#hz-bonus');
    if (!el) return;
    var sk = clampSkill(hzSkill.value), h = '';
    BONUS.forEach(function (b) {
      var id = b[0], n = now(id), v = n ? sellNet(id) : null;
      var when = b[2] ? (sk >= b[2] ? '<span class="chip ok">You can find these</span>' : '<span class="chip">From skill ' + b[2] + '</span>') : '';
      h += '<li><span class="hz-name"><button type="button" class="mk-item" data-item="' + id + '">' + esc(nm(id)) + '</button> <span class="mk-chips">' + when + '</span></span>' +
        '<span class="mk-price">' + (v == null ? '—' : money(v)) + '</span><span class="mk-chg">' + (n && n.qty != null ? n.qty.toLocaleString('en-GB') + '<span class="vh"> listed</span>' : '—') + '</span>' +
        (b[1] ? '<span class="mk-sub">' + esc(b[1]) + '</span>' : '') + '</li>';
    });
    el.innerHTML = h;
  }

  /* ---------- Events ---------- */
  function chartChanged(msg, focusSel) {
    renderMats(); renderCrafts(); drawChart();
    if (msg) announce(msg);
    if (focusSel) { var f = $(focusSel); if (f) f.focus(); }
  }
  function choose(id, fromOtherTab) {
    id = +id;
    if (!NAMES[id]) return;
    var was = onChart(id);
    addToChart(id);
    if (fromOtherTab) { var t = document.getElementById('tab-market'); if (t) t.click(); }
    chartChanged(was ? '' : nm(id) + ' added to the chart.');
    try { chartEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); } catch (e) {}
  }
  function toggleChart(id, b) {
    var ul = b.closest('ul'), sel = ul && ul.id ? '#' + ul.id + ' [data-item="' + id + '"]' : '';
    if (onChart(id)) {
      if (!dropFromChart(id)) { announce('At least one item stays on the chart.'); return; }
      chartChanged(nm(id) + ' taken off the chart.', sel);
    } else {
      var full = chartIds.length >= MAXS ? nm(chartIds[0]) : '';
      addToChart(id);
      chartChanged(nm(id) + ' added to the chart' + (full ? ', replacing ' + full + ': it holds six at once.' : '.'), sel);
    }
  }
  OTHER.forEach(function (p) { var o = document.createElement('option'); o.value = p.k; o.textContent = p.name; profSel.appendChild(o); });
  profSel.value = prof;
  profSel.addEventListener('change', function () {
    prof = profSel.value; store.set('wowf-mkprof', prof);
    renderMats(); renderCrafts();
  });
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var x = t.closest('[data-unchart]');
    if (x && mPanel.contains(x)) {
      var gone = +x.getAttribute('data-unchart'), pos = chartIds.indexOf(gone);
      if (dropFromChart(gone)) {
        var next = chartIds[Math.min(pos, chartIds.length - 1)];
        chartChanged(nm(gone) + ' taken off the chart.', chartIds.length > 1 ? '[data-unchart="' + next + '"]' : '#mk-chart');
      }
      return;
    }
    var rg = t.closest('[data-rxgo]');
    if (rg) { openRecipe(rg.getAttribute('data-rxgo')); return; }
    var b = t.closest('[data-item]');
    if (!b) return;
    var id = +b.getAttribute('data-item');
    if (!mPanel.contains(b)) { choose(id, true); return; }
    if (alertList.contains(b) || (dealsEl && dealsEl.contains(b)) || (gcList && gcList.contains(b)) || (gsList && gsList.contains(b)) || (highEl && highEl.contains(b)) || (glanceEl && glanceEl.contains(b)) || (herbOut && herbOut.contains(b))) {
      var owner = OTHER.filter(function (p) { return p.mats.indexOf(id) >= 0 || p.crafts.indexOf(id) >= 0; })[0];
      if (owner && owner.k !== prof && P().mats.indexOf(id) < 0 && P().crafts.indexOf(id) < 0) { prof = owner.k; profSel.value = prof; store.set('wowf-mkprof', prof); }
      choose(id, false);
      return;
    }
    toggleChart(id, b);
  });
  if (sPanel) {
    sPanel.addEventListener('change', function (e) {
      var t = e.target;
      if (!t) return;
      if (t === suProf) { skprof = suProf.value; store.set('wowf-skprof', skprof); suCur.value = String(curFor(skprof)); renderSkill(); return; }
      if (t.classList.contains('sk-alt')) { var o = store.get('wowf-skopt-' + skprof, {}) || {}; o[t.getAttribute('data-step')] = +t.value; store.set('wowf-skopt-' + skprof, o); renderSkill(); return; }
      if (t === suCur) { suCur.value = String(clampSkill(suCur.value)); store.set('wowf-skcur-' + skprof, { v: clampSkill(suCur.value), at: CH ? CH.at : '' }); renderSkill(); renderCraftList(); renderGold(); return; }
      if (t === suPick) { store.set('wowf-skpick', suPick.checked); renderSkill(); }
    });
  }
  if (hPanel) {
    hPanel.addEventListener('change', function (e) {
      var t = e.target;
      if (t === hzSkill) { hzSkill.value = String(clampSkill(hzSkill.value)); store.set('wowf-hzskill', { v: clampSkill(hzSkill.value), at: CH ? CH.at : '' }); renderZones(); renderBonus(); renderGold(); }
      else if (t === hzAll) { store.set('wowf-hzall', hzAll.checked); renderZones(); }
    });
  }

  /* ---------- Gold: what to craft with your herbs, and today's herb prices for each level ---------- */
  /* RX rows: [name, profession, item made, how many, reagents, skill to learn, skill estimated, how it's learned
     ('auto' | 'trainer' | 'item'), recipe item, its vendor price, tradeable, vendors [name, zone, faction, limited stock],
     drop or quest note, Merchant's Favor [cost, reputation] or 0]. */
  var gPanel = mPanel, gcList = $('#gc-list'), gcMore = $('#gc-more'), gcStat = $('#gc-status'), gcNextSub = $('#gc-next-sub');
  var gsList = $('#gs-list'), gsStat = $('#gs-status');
  setGather();
  var RXP = { alch: 'Alchemy', fa: 'First Aid', tail: 'Tailoring', ench: 'Enchanting' }, GC_TOP = 6;
  /* The Gold tab's notes are written for a herbalist; a tailor or enchanter gets these instead. */
  function goldWords() {
    if (matWord() === 'herbs') return;
    var mp = listAnd(mainProfs().map(function (k) { return RXP[k]; })), el;
    if ((el = $('#mk-high-h'))) el.textContent = 'Your materials and crafts, selling high';
    if ((el = $('#mk-high-about'))) el.textContent = 'The cloth and enchanting materials you get at your level, and what your known ' + mp + ' recipes make, when they sell 15% and 5c or more above their usual price with at least ten listed: the top three, highest first. A craft shows only when making it still pays at that price. Net is what a craft earns over selling its materials separately.';
    if ((el = $('#gc-about'))) el.textContent = 'Crafts that make a profit at the latest prices, best first; the ones that would lose money are left out. Profit is for one craft. Cloth and enchanting materials you loot count at what they’d sell for, so the profit is what crafting earns on top of selling them. What you make counts after the Auction House’s 5% cut, and thread, dyes and other reagents at the cheapest of a vendor, the Auction House or making them. Open a craft for the sums, where to get the recipe and its price chart.';
    if ((el = $('#gs-about'))) el.textContent = 'The cloth you loot at your level, and the dust, essences and shards from disenchanting your own drops. Craft means a recipe uses it that earns at least 10% more than selling the materials, and people are buying what it makes. It names the best recipe you know, or one you can learn when you know none; tap a recipe to open it in What to craft. Coming up is a profitable recipe within your next 50 skill. The rest are worth more sold, on the Auction House or to a vendor when one pays more. High, Normal and Low compare today’s price with its usual, the middle of the previous seven days. The list starts with the three worth most to you; Show all lists the rest. Tap a name for its price chart.';
  }
  goldWords();
  var gcScope = store.get('wowf-gcscope', 'now'), gcAll = false, gcOpen = {};
  if (['now', 'next', 'all'].indexOf(gcScope) < 0) gcScope = 'now';
  function listAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function fac() { return charFaction() === 'Alliance' ? 'A' : 'H'; }
  function rxCap(p) { var s = profSkill(RXP[p]); return s && s.max ? s.max : 75; }
  function rxState(rid) {
    var r = RX[rid];
    if (KNOWNR[rid] || (r[7] === 'auto' && profSkill(RXP[r[1]]))) return 'known';
    return curFor(r[1]) >= r[5] ? 'learn' : 'later';
  }
  function rxReach(p) { return Math.max(rxCap(p), curFor(p) + 50); }
  function inScope(rid) {
    var r = RX[rid], st = rxState(rid);
    if (gcScope === 'now') return st !== 'later';
    if (gcScope === 'next') return st !== 'later' || r[5] <= rxReach(r[1]);
    return true;
  }
  /* Sums for one craft. Herbs count at what they'd fetch (you'd sell them otherwise); other reagents at what they cost. */
  function rxEval(rid) {
    var r = RX[rid], n = now(r[2]);
    if (!n) return null;
    var value = Math.round(safeOut(r[2]) * r[3]), herbs = 0, other = 0, miss = false, parts = [];
    r[4].forEach(function (x) {
      var id = x[0], c = x[1], herb = !!GATHER[id], v = herb ? (now(id) ? bestOut(id) : null) : unitCost(id, 1);
      if (v != null) v = Math.round(v * c) / c;
      if (v == null) miss = true; else if (herb) herbs += v * c; else other += v * c;
      parts.push({ id: id, c: c, v: v, herb: herb });
    });
    var top = bestOut(r[2]) * r[3];
    return { n: n, value: value, herbs: herbs, other: other, miss: miss, profit: miss ? null : value - herbs - other, parts: parts, spike: top > value * 1.1 + 1 ? Math.round(top) : 0 };
  }
  function costHow(p) {
    if (p.v == null) return 'no price today';
    if (p.herb) return 'would sell for';
    var b = buyCost(p.id), m = craftCost(p.id, 1);
    if (m != null && (b == null || m < b)) return 'to make';
    return VBUY[p.id] != null && b === VBUY[p.id] ? 'from a vendor' : 'on the Auction House';
  }
  function repNote(name) {
    if (!CH || !Array.isArray(CH.reps)) return '';
    for (var i = 0; i < CH.reps.length; i++) if (CH.reps[i][0] === name && CH.reps[i][1]) return ' (you’re ' + CH.reps[i][1] + ')';
    return '';
  }
  function rxSource(rid, e) {
    var r = RX[rid], st = rxState(rid), pn = RXP[r[1]], f = fac();
    if (st === 'known') return '<p>You know this recipe.</p>';
    if (r[7] === 'auto') return '<p>It comes with ' + pn + '.</p>';
    if (r[7] === 'trainer') return '<p>Any ' + pn + ' trainer teaches it from skill ' + (r[6] ? 'about ' : '') + r[5] + '.</p>';
    var h = '<p><strong>' + esc(r[8] ? nm(r[8]) : 'A recipe') + '</strong> teaches it, from ' + pn + ' ' + r[5] + '.', cost = null;
    if (r[13]) {
      var camp = f === 'H' ? 'Durotar Supply and Logistics' : 'the Azeroth Commerce Authority';
      var fv = FAVORV[r[1]] || FAVORV.alch;
      h += (f === 'H' ? ' ' + fv[0] + ' sells it for ' + r[13][0] + ' Merchant’s Favor at the Durotar Supply and Logistics camp, just outside the west gate of the Crossroads in The Barrens.'
        : ' ' + fv[1] + ' sells it for ' + r[13][0] + ' Merchant’s Favor at the Azeroth Commerce Authority camp, at Three Corners in Redridge Mountains.') +
        (r[13][1] ? ' You need to be ' + esc(r[13][1]) + ' with ' + camp + esc(repNote(f === 'H' ? 'Durotar Supply and Logistics' : 'Azeroth Commerce Authority')) + '.' : '');
    } else if (r[11].length) {
      var mine = r[11].filter(function (v) { return !v[2] || v[2] === f; });
      if (mine.length) {
        h += ' Sold by ' + esc(listAnd(mine.map(function (v) { return v[0] + ' in ' + v[1]; }))) + (r[9] ? ' for ' + money(r[9]) : '') +
          (mine.some(function (v) { return v[3]; }) ? ', a few at a time until they restock' : '') + '.';
        if (r[9]) cost = r[9];
      } else h += ' Only ' + (f === 'H' ? 'Alliance' : 'Horde') + ' vendors sell it.';
    }
    if (r[12]) h += ' ' + esc(r[12]) + '.';
    if (!r[13] && !r[11].length && !r[12]) h += ' Where it drops isn’t documented yet.';
    if (r[10] && r[8]) {
      var a = now(r[8]);
      if (a && a.min != null) { h += ' On the Auction House from ' + money(a.min) + ' in the latest snapshot (' + plural(a.qty || 1, 'listed', 'listed') + ').'; cost = cost == null ? a.min : Math.min(cost, a.min); }
      else h += ' None on the Auction House in the latest snapshot.';
    }
    if (cost != null && e && e.profit > 0 && st !== 'known') {
      var k = Math.max(1, Math.ceil(cost / e.profit));
      h += ' At today’s prices it pays for itself after ' + plural(k, 'craft') + '.';
    }
    return h + '</p>';
  }
  function rxBody(rid, e) {
    var r = RX[rid], vend = (SELL[r[2]] || 0) > (sellNet(r[2]) || 0);
    var h = '<table class="gc-sums"><caption class="vh">The sums for one ' + esc(r[0]) + '</caption><tbody>' +
      '<tr><th scope="row">' + r[3] + ' ' + esc(nm(r[2])) + '</th><td>' + (vend ? 'a vendor pays more' : 'sells for, after the 5% cut') + '</td><td class="m">' + money(e.value) + '</td></tr>';
    e.parts.forEach(function (p) {
      h += '<tr><th scope="row">' + p.c + ' ' + esc(nm(p.id)) + '</th><td>' + costHow(p) + '</td><td class="m">' + (p.v == null ? '—' : '−' + money(p.v * p.c)) + '</td></tr>';
    });
    h += '<tr class="tot"><th scope="row">' + (e.miss ? 'Profit' : e.profit >= 0 ? 'Profit' : 'Loss') + '</th><td>a craft</td><td class="m">' + (e.miss ? '—' : money(Math.abs(e.profit))) + '</td></tr></tbody></table>';
    var say = [];
    if (!e.miss && e.herbs > 0) {
      var x = (e.value - e.other) / e.herbs;
      say.push('Crafting turns ' + money(e.herbs) + ' of ' + matWord() + ' into ' + money(e.value - e.other) +
        (x >= 1.1 ? ', ' + (x >= 10 ? Math.round(x) : x.toFixed(1)) + ' times what they’d sell for.' : x <= 0.9 ? ', less than they’d sell for: sell the ' + matWord() + ' instead.' : ', about what they’d sell for.'));
    }
    if (e.spike) say.push('Counted at a price it has reached on most of the last seven days, not today’s: today it would fetch ' + money(e.spike) + ', and high prices rarely last.');
    if (e.miss) say.push('Some materials have no price in the latest snapshot, so there’s no total.');
    if (e.n.qty != null && e.n.qty < 10) say.push('Only ' + e.n.qty + ' listed, so the price is rough and it may sell slowly.');
    else if (e.n.qty != null) say.push(e.n.qty.toLocaleString('en-GB') + ' listed.');
    var rt = rateText(r[2]);
    if (rt) say.push(rt.charAt(0).toUpperCase() + rt.slice(1) + '.');
    h += '<p>' + esc(say.join(' ')) + '</p>' + rxSource(rid, e);
    var ids = [r[2]].concat(r[4].filter(function (x) { return GATHER[x[0]]; }).map(function (x) { return x[0]; }));
    h += '<p class="gc-hist">Chart: ' + ids.map(function (id) { return itemBtn(id); }).join(' · ') + '</p>';
    return h;
  }
  /* Badges, as on the price lists: blue is something you know, green is money, gold is a vendor. */
  function rxRow(rid, e) {
    var r = RX[rid], st = rxState(rid), vend = (SELL[r[2]] || 0) > (sellNet(r[2]) || 0), pp = pos(r[2]);
    var chip = (st === 'known' ? '<span class="chip blue">Known</span>' : st === 'learn' ? '<span class="chip">Can learn</span>' : '<span class="chip">From skill ' + r[5] + '</span>') +
      (vend ? '<span class="chip gold">Vendor it</span>' : '') + (pp && pp.k === 'high' ? '<span class="chip ok">Price high</span>' : pp && pp.k === 'low' ? '<span class="chip">Price low</span>' : '');
    var fig = '<span class="chip ok gc-profit"><span class="nc">+' + money(e.profit) + '</span> profit<span class="vh"> a craft</span></span>';
    var mats = r[4].map(function (x) { return (x[1] > 1 ? x[1] + ' ' : '') + nm(x[0]); }).join(', ') + (e.n.qty != null && e.n.qty < 10 ? ' · only ' + e.n.qty + ' listed' : '');
    var sp = sparkSvg(evalSeries(function () { var x = rxEval(rid); return x && !x.miss ? x.profit : null; }), 'Profit on ' + r[0]);
    return '<li><details class="gc-row" data-rx="' + rid + '" data-keep="gc-' + rid + '"' + (gcOpen[rid] ? ' open' : '') + '><summary><span class="gc-head"><span class="gc-name">' + esc(r[0]) + '</span>' +
      (r[1] === 'fa' || mainProfs().length > 1 ? '<span class="gc-tag">' + esc(RXP[r[1]]) + '</span>' : '') + chip + '</span><span class="gc-figs">' + fig + sp + '</span><span class="gc-mats"><span class="vh">Needs </span>' + esc(mats) + '</span></summary>' +
      '<div class="gc-body">' + rxBody(rid, e) + '</div></details></li>';
  }
  function renderCraftList() {
    if (!gcList || !gcMore || !gcStat) return;
    $$('input[name="gcscope"]', gPanel).forEach(function (i) { i.checked = i.value === gcScope; });
    if (gcNextSub) gcNextSub.textContent = 'to ' + listAnd(mainProfs().map(function (k) { return RXP[k] + ' ' + rxReach(k); }));
    var d = latest();
    if (!d) { gcList.innerHTML = ''; gcMore.hidden = true; gcStat.textContent = loaded ? 'No prices yet, so there’s nothing to compare.' : 'Waiting for prices…'; return; }
    var rows = [], seen = 0, mp = myProfs();
    Object.keys(RX).forEach(function (rid) {
      if (mp.indexOf(RX[rid][1]) < 0 || !inScope(rid)) return;
      seen++;
      var e = rxEval(rid);
      if (e && !e.miss && e.profit > 0) rows.push({ rid: rid, e: e });
    });
    rows.sort(function (a, b) { return b.e.profit - a.e.profit || RX[a.rid][5] - RX[b.rid][5]; });
    var show = gcAll ? rows : rows.slice(0, GC_TOP);
    gcList.innerHTML = show.map(function (x) { return rxRow(x.rid, x.e); }).join('');
    if (window.wowfApplyOpen) window.wowfApplyOpen(gcList);
    gcMore.hidden = rows.length <= GC_TOP;
    gcMore.textContent = gcAll ? 'Show the top ' + GC_TOP : 'Show all ' + rows.length;
    gcMore.setAttribute('aria-expanded', gcAll ? 'true' : 'false');
    var when = d.at && !isNaN(Date.parse(d.at)) ? stampFmt.format(new Date(d.at)) : dayLabel(d.d);
    gcStat.textContent = rows.length ? rows.length + ' of ' + plural(seen, 'recipe') + ' make a profit at prices from ' + when + '. Only those are listed.'
      : 'None of these ' + plural(seen, 'recipe') + ' make a profit at prices from ' + when + ', so sell your ' + matWord() + ' instead.';
  }

  /* ---------- What to sell: each herb you pick, crafted or sold ---------- */
  /* Craft when a recipe you know or can learn uses it, earns at least 10% more than selling its herbs, and people buy what it makes (or there's no sales data yet). */
  function herbPlan() {
    var mm = myMats(), mp = myProfs(), ids = Object.keys(mm).map(Number), use = {}, out = {};
    Object.keys(RX).forEach(function (rid) {
      var st = rxState(rid), r0 = RX[rid];
      if (mp.indexOf(r0[1]) < 0) return;
      if (st === 'later' && r0[5] > rxReach(r0[1])) return;  /* coming up: within the next 50 skill or your rank's cap */
      var e = rxEval(rid), r = rate(r0[2]);
      if (!e || e.miss || !(e.profit >= Math.max(2, e.herbs * 0.1)) || (r && !r.units)) return;  /* worth the effort: 10% more than selling the herbs */
      r0[4].forEach(function (x) {
        var u = use[x[0]] || (use[x[0]] = {});
        if (st === 'later') { if (!u.later || e.profit > u.later.profit) u.later = { rid: rid, profit: e.profit }; return; }
        if (st === 'known' && (!u.known || e.profit > u.known.profit)) u.known = { rid: rid, profit: e.profit };
        if (!u.any || e.profit > u.any.profit) u.any = { rid: rid, profit: e.profit };
      });
    });
    /* The best recipe you know; one you can learn only when you know none, or as a note when it would pay clearly more. */
    ids.forEach(function (id) {
      var n = now(id), s = n ? sellNet(id) : null, v = SELL[id] || 0, u = use[id], x = { id: id, n: n, value: s, p: pos(id) };
      if (u && (u.known || u.any)) {
        var k = u.known || u.any;
        x.act = 'craft'; x.rid = k.rid; x.profit = k.profit;
        if (u.known && u.any.rid !== u.known.rid && u.any.profit > u.known.profit * 1.1 + 2) x.better = u.any;
      }
      else if (v > 0 && s != null && v > s) { x.act = 'vendor'; x.value = v; }
      else x.act = 'sell';
      if (u && u.later && !(x.profit && u.later.profit <= x.profit * 1.1 + 2)) x.later = u.later;
      out[id] = x;
    });
    return out;
  }
  function sellWhy(x) {
    var v;
    if (x.act === 'craft') v = '<span class="chip mk-verdict blue">Craft</span> into ' + rxLink(x.rid) + esc(', +' + money(x.profit) + ' a craft' + (rxState(x.rid) === 'learn' ? ' once you learn it' : ''));
    else if (x.act === 'vendor') v = '<span class="chip mk-verdict gold">Vendor</span> ' + esc('a vendor pays ' + money(x.value) + ', more than the Auction House');
    else v = '<span class="chip mk-verdict ok">Sell</span> ' + esc(x.n ? money(x.value) + ' each after the cut' : 'none listed, so no price yet');
    return v + (x.p ? ' · ' + posHtml(x.p) : '');
  }
  function sellExtra(x) {
    var h = '';
    if (x.act === 'craft' && rxState(x.rid) === 'learn') h += learnHtml(x.rid, x.id, x.profit);
    if (x.better) h += learnHtml(x.better.rid, x.id, x.better.profit, 'Better once you learn it');
    if (x.later) h += learnHtml(x.later.rid, x.id, x.later.profit, 'Coming up');
    return h;
  }
  /* What one herb is worth to you: its sale value, plus its share of the craft's profit when crafting pays. */
  function worthOf(x) {
    if (x.act !== 'craft') return x.value || 0;
    var use = RX[x.rid][4].filter(function (y) { return y[0] === x.id; })[0];
    return (x.value || 0) + x.profit / (use ? use[1] : 1);
  }
  var gsMore = $('#gs-more'), gsAll = !!store.get('wowf-gsall', false);
  function renderSell() {
    if (!gsList || !gsStat) return;
    if (!latest()) { gsList.innerHTML = ''; gsStat.textContent = loaded ? 'No prices yet.' : 'Waiting for prices…'; if (gsMore) gsMore.hidden = true; return; }
    var plan = herbPlan(), all = Object.keys(plan).map(function (k) { return plan[k]; }), craft = 0, high = 0;
    all.forEach(function (x) { x.w = worthOf(x); if (x.act === 'craft') craft++; if (x.p && x.p.k === 'high') high++; });
    all.sort(function (a, b) { return b.w - a.w; });
    gsList.innerHTML = (gsAll ? all : all.slice(0, 3)).map(function (x) { return matRow(x.id, sellExtra(x), sellWhy(x)); }).join('');
    if (gsMore) {
      gsMore.hidden = all.length <= 3;
      gsMore.textContent = gsAll ? 'Show the top 3' : 'Show all ' + all.length;
      gsMore.setAttribute('aria-expanded', gsAll ? 'true' : 'false');
    }
    gsStat.textContent = (herbalist() ? 'At Herbalism ' + herbSkill() : 'At level ' + charLevel()) + ': ' + (all.length - craft) + ' to sell and ' + craft + ' to craft into ' + makeWord() +
      (high ? ', and ' + (high === 1 ? 'one is' : high + ' are') + ' selling high' : '') + '. ' + (gsAll || all.length <= 3 ? 'All of them,' : 'The top 3,') + ' worth most first.';
  }
  if (gsMore) gsMore.addEventListener('click', function () { gsAll = !gsAll; store.set('wowf-gsall', gsAll); renderSell(); gsMore.focus(); });

  if (gPanel) {
    gPanel.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.name === 'gcscope' && t.checked) { gcScope = t.value; store.set('wowf-gcscope', gcScope); gcAll = false; renderCraftList(); }
    });
    if (gcMore) gcMore.addEventListener('click', function () {
      gcAll = !gcAll; renderCraftList();
      if (!gcAll) { try { $('#gc').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); } catch (e) {} }
      gcMore.focus();
    });
    if (gcList) gcList.addEventListener('toggle', function (e) {
      var dt = e.target;
      if (dt && dt.classList && dt.classList.contains('gc-row')) { if (dt.open) gcOpen[dt.getAttribute('data-rx')] = 1; else delete gcOpen[dt.getAttribute('data-rx')]; }
    }, true);
  }

  /* ---------- Under-priced listings (Market tab) ---------- */
  var dealsEl = $('#mk-deals'), dealsNote = $('#mk-deals-note');
  function dealSub(x) {
    return (x.units > 1 ? x.units.toLocaleString('en-GB') + ' at this price' : 'One at this price') + ' · usually ' + money(x.u) + ' at the cheapest · ' +
      (x.vend ? 'a vendor pays ' + money(SELL[x.id]) + ' each' : 'relist at about ' + money(x.u) + ' to make ' + money(x.gain) + ' each after the cut');
  }
  function renderDeals() {
    if (!dealsEl || !dealsNote) return;
    var d = latest();
    if (!loaded) return;
    if (!d) { dealsEl.innerHTML = ''; dealsNote.textContent = 'No prices yet.'; return; }
    if (!dealsStarted()) { dealsEl.innerHTML = ''; dealsNote.textContent = 'This starts once there are three days of prices to compare.'; return; }
    var list = deals(), snap = d.at ? when(Date.parse(d.at)) : dayLabel(d.d);
    dealsEl.innerHTML = list.slice(0, 8).map(function (x) {
      var off = Math.round((1 - x.n.min / x.u) * 100);
      return '<li><span class="mk-name">' + itemBtn(x.id) + '</span><span class="mk-price">' + money(x.n.min) + '</span>' +
        '<span class="mk-chg">−' + off + '%<span class="vh"> below its usual cheapest</span>' + spark(x.id) + '</span>' +
        '<span class="mk-sub">' + esc(dealSub(x)) + '</span><span class="mk-sub">' + whyHtml(x.id, -1, { deal: true }) + '</span></li>';
    }).join('');
    dealsNote.textContent = list.length ? 'From the ' + snap + ' snapshot. Cheap listings go fast, so some may have sold since.' : 'Nothing far below its usual price in the ' + snap + ' snapshot.';
  }

  /* ---------- Herb search: today's price, the best potion now and within 25 skill, and sell or make ---------- */
  var herbForm = $('#mk-herb-form'), herbIn = $('#mk-herb-q'), herbOut = $('#mk-herb-out'), herbDl = $('#mk-herb-list');
  var HERBS = [];
  /* What you can search for: every herb for a herbalist, or the cloth and enchanting materials for a tailor or enchanter. */
  function fillSearch() {
    var ids = [];
    if (herbalist()) ids = Object.keys(HERB).map(Number).filter(function (id) { return NAMES[id]; }).sort(function (a, b) { return HERB[a] - HERB[b] || (nm(a) < nm(b) ? -1 : 1); });
    if (hasProf('Tailoring')) CLOTH.forEach(function (c) { if (NAMES[c[0]] && ids.indexOf(c[0]) < 0) ids.push(c[0]); });
    if (hasProf('Enchanting')) DE.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (d) { if (NAMES[d[0]] && ids.indexOf(d[0]) < 0) ids.push(d[0]); });
    if (!ids.length) ids = Object.keys(HERB).map(Number).filter(function (id) { return NAMES[id]; });
    if (ids.join() === HERBS.join()) return;
    HERBS = ids;
    if (herbDl) herbDl.innerHTML = HERBS.map(function (id) { return '<option value="' + esc(nm(id)) + '"></option>'; }).join('');
    var t = $('#mk-herb-title'), lab = $('#mk-herb-label'), w = herbalist() && HERB[HERBS[0]] != null && !hasProf('Tailoring') && !hasProf('Enchanting');
    if (t) t.textContent = w ? 'Herb search' : 'Material search';
    if (lab) lab.textContent = w ? 'Which herb?' : 'Which material?';
    if (herbIn) herbIn.placeholder = w ? 'e.g. Earthroot' : 'e.g. ' + nm(HERBS[0]);
  }
  /* An exact name; with loose, the first herb whose name starts with (or holds) what was typed. */
  function herbFind(q, loose) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return null;
    var hit = HERBS.filter(function (id) { return nm(id).toLowerCase() === q; })[0];
    if (hit || !loose) return hit || null;
    var pre = HERBS.filter(function (id) { return nm(id).toLowerCase().indexOf(q) === 0; });
    return (pre.length ? pre : HERBS.filter(function (id) { return nm(id).toLowerCase().indexOf(q) >= 0; }))[0] || null;
  }
  /* The most profitable Alchemy recipe using a herb: known, learnable now, and within the next 25 skill. */
  function herbUses(id) {
    var mp = mainProfs(), out = { known: null, learn: null, soon: null };
    Object.keys(RX).forEach(function (rid) {
      var r = RX[rid], use = mp.indexOf(r[1]) >= 0 ? r[4].filter(function (x) { return x[0] === id; })[0] : null;
      if (!use) return;
      var cur = curFor(r[1]), st = rxState(rid), k = st === 'known' ? 'known' : st === 'learn' ? 'learn' : r[5] > cur && r[5] <= cur + 25 ? 'soon' : null, e = k ? rxEval(rid) : null;
      if (!e || e.miss) return;
      if (!out[k] || e.profit > out[k].e.profit) out[k] = { rid: rid, e: e, n: use[1] };
    });
    return out;
  }
  function herbPotion(u, id, how) {
    var r = RX[u.rid], rt = rateText(r[2]);
    return rxLink(u.rid) + ': ' + netHtml(u.e.profit, 'its reagents') + esc(' (uses ' + u.n + ' ' + nm(id) + (r[3] > 1 ? ', makes ' + r[3] : '') + ').' +
      (rt ? ' It ' + rt + '.' : '')) + (how ? '<span class="mk-learn">' + esc(learnText(u.rid, id, u.e.profit)) + '</span>' : '');
  }
  /* A recipe that would lose money: its name and the loss, and no more. */
  function herbLoss(u, id, at) {
    return rxLink(u.rid) + esc(at ? ' (' + RXP[RX[u.rid][1]] + ' ' + RX[u.rid][5] + ')' : '') + ', ' + netHtml(u.e.profit, 'its reagents') + esc(' (uses ' + u.n + ' ' + nm(id) + ').');
  }
  function renderHerb() {
    if (!herbOut || !herbIn) return;
    fillSearch();
    var q = herbIn.value, id = herbFind(q, true), hw = herbalist() && !hasProf('Tailoring') && !hasProf('Enchanting'), mp = mainProfs();
    var skillTxt = listAnd(mp.map(function (k) { return RXP[k]; })), one = makeWord(true), pc = mp.length === 1 ? RXP[mp[0]] + ' ' : '';
    if (!q.trim()) { herbOut.innerHTML = '<p class="note">' + esc(hw ? 'Type a herb, like Earthroot or Briarthorn, to see its price today, the best potion you can make with it today, the best one within 25 Alchemy skill of yours, and whether to sell it or make it.'
      : 'Type a material, like ' + listAnd(HERBS.slice(0, 2).map(nm)) + ', to see its price today, the best thing you can make with it today, the best within 25 ' + skillTxt + ' skill of yours, and whether to sell it or make something.') + '</p>'; return; }
    if (!id) { herbOut.innerHTML = '<p class="note">' + esc('No ' + (hw ? 'herb' : 'material') + ' matches “' + q.trim() + '”. Try the start of its name.') + '</p>'; return; }
    if (!loaded || !latest()) { herbOut.innerHTML = '<p class="note">' + (loaded ? 'No prices yet.' : 'Waiting for prices…') + '</p>'; return; }
    var n = now(id), s = n ? sellNet(id) : null, p = pos(id), cur = curFor(mp[0]), u = herbUses(id), k = u.known, l = u.learn, h = '';
    h += '<p class="mk-herb-price"><span class="mk-name">' + swatch(id) + itemBtn(id, onChart(id)) + '</span>' + (n ? ' <span class="mk-herb-p">' + money(n.price) + '</span> ' +
      esc('each for the cheapest 20' + (n.min != null && n.min < n.price ? ', cheapest ' + money(n.min) : '') + (n.qty != null ? ', ' + n.qty.toLocaleString('en-GB') + ' listed' : '')) : ' ' + esc('None listed today.')) +
      (p ? ' · ' + posHtml(p) : '') + '</p>' + dayLine(id);
    var make = k && k.e.profit >= Math.max(2, k.e.herbs * 0.1), rec;
    if (make) rec = '<span class="chip mk-verdict blue">Make</span> ' + rxLink(k.rid) + ': ' + netHtml(k.e.profit, 'its reagents') + '.';
    else rec = '<span class="chip mk-verdict ok">Sell</span> ' + esc((s != null ? money(s) + ' each after the cut. ' : 'There’s no price to sell at today. ') +
      (k ? 'The best ' + one + ' you know with it, ' + RX[k.rid][0] + ', ' + (k.e.profit > 0 ? 'nets only +' + money(k.e.profit) + ' a craft over selling its reagents, not worth the time.' : 'is worth less than its reagents sold separately.') : 'No ' + one + ' you know uses it.'));
    if (l && l.e.profit >= Math.max(2, l.e.herbs * 0.1) && (!make || l.e.profit > k.e.profit * 1.1 + 2)) rec += ' ' + esc(make ? 'Better still, learn' : 'Or learn') + ' ' + rxLink(l.rid) + esc(' today for a net +' + money(l.e.profit) + ' a craft.');
    h += '<p class="mk-herb-rec">' + rec + '</p><dl class="mk-herb-dl">';
    var best = l && (!k || l.e.profit > k.e.profit) ? l : k, soon = u.soon;
    h += '<dt>' + esc('Best ' + one + ' today') + '</dt><dd>' + (!best ? esc('None you know or can learn uses it.') :
      best.e.profit >= 0 ? herbPotion(best, id, best === l) + (best === l ? '' : esc(' You know it.')) :
      esc('None makes a profit with ' + nm(id) + ' today. Closest: ') + herbLoss(best, id) + esc(best === l ? ' You can learn it now.' : ' You know it.')) + '</dd>';
    if (best === l && k && l.e.profit >= 0) h += '<dt>Best you already know</dt><dd>' + (k.e.profit >= 0 ? herbPotion(k, id, false) : herbLoss(k, id)) + '</dd>';
    var within = mp.length === 1 ? pc + (cur + 1) + ' to ' + (cur + 25) : listAnd(mp.map(function (k2) { return RXP[k2] + ' ' + (curFor(k2) + 25); }));
    h += '<dt>' + esc('Within 25 skill (' + within + ')') + '</dt><dd>' + (!soon ? esc('Nothing new uses ' + nm(id) + ' in the next 25 skill.') :
      soon.e.profit >= 0 ? herbPotion(soon, id, true) : esc('Nothing new makes a profit with it in the next 25 skill. Closest: ') + herbLoss(soon, id, true)) + '</dd></dl>';
    herbOut.innerHTML = h;
  }
  if (herbIn) herbIn.value = store.get('wowf-herbq', '') || '';
  if (herbForm) herbForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = herbFind(herbIn.value, true);
    if (id) herbIn.value = nm(id);
    store.set('wowf-herbq', herbIn.value); renderHerb();
  });
  if (herbIn) herbIn.addEventListener('input', function () {
    if (!herbIn.value.trim() || herbFind(herbIn.value, false)) { store.set('wowf-herbq', herbIn.value); renderHerb(); }
  });

  /* ---------- At a glance: the best of each list, at the top of the Gold tab ---------- */
  var glanceEl = $('#mk-glance-list');
  function glanceRow(k, body, at, go) {
    return '<li><span class="td-k">' + k + '</span><span class="td-n">' + body + ' <button type="button" class="linkish" data-goto="gold" data-at="' + at + '">' + go + '</button></span></li>';
  }
  function renderGlance() {
    if (!glanceEl || !loaded) return;
    if (!latest()) { glanceEl.innerHTML = '<li class="note">No prices yet.</li>'; return; }
    var dl = deals(), hi = sellHigh(), tc = topCrafts(99), b = dl[0], t = tc[0], h = '';
    h += glanceRow('Buy to resell', !dealsStarted() ? 'Starts once there are three days of prices to compare.' : !b ? 'Nothing far below its usual price in the latest snapshot.'
      : esc(plural(dl.length, 'listing') + ' far below usual. Best: ') + itemBtn(b.id) + esc(' at ' + money(b.n.min) + ', usually ' + money(b.u) + ', about +' + money(b.gain) + ' each after the cut' + (b.units > 1 ? ' on up to ' + Math.min(b.units, 20) : '') + '.' + dealCaution(b.id)),
      '#mk-deals-block', 'Under-priced listings');
    h += glanceRow('Selling high', days.length < 4 ? 'Starts once there are a few days of prices to compare.' : !hi.length ? 'None of your ' + matWord() + ' or ' + makeWord() + ' is 15% or more above its usual price.'
      : hi.slice(0, 3).map(function (x) { return itemBtn(x.id) + ' <span class="mk-up"><span aria-hidden="true">▲</span>' + Math.round(x.c.pct * 100) + '%<span class="vh"> above usual</span></span>'; }).join(', ') + '.',
      '#mk-high-block', 'Selling high');
    h += glanceRow('Best craft', !t ? 'Nothing you know or can learn makes a profit right now, so sell your ' + matWord() + '.'
      : '<button type="button" class="linkish" data-rxgo="' + t.rid + '">' + esc(RX[t.rid][0]) + '</button>' + esc(', +' + money(t.e.profit) + ' a craft' + (tc.length > 1 ? '. ' + tc.length + ' crafts make a profit.' : '.')),
      '#gc', 'What to craft');
    glanceEl.innerHTML = h;
  }

  /* ---------- Freshness (under the timers): when prices, your character and the hotfix notes were last refreshed ---------- */
  var freshEl = $('#fresh-body'), hmFmt, wdFmt;
  try { hmFmt = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }); } catch (e) { hmFmt = { format: function (d) { return d.toLocaleTimeString(); } }; }
  try { wdFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }); } catch (e) { wdFmt = { format: function (d) { return d.toDateString().slice(0, 3); } }; }
  function when(t) {
    var d = new Date(t), n = new Date();
    if (isNaN(d.getTime())) return '';
    var hm = hmFmt.format(d).replace(/\s+/g, '').replace(':00', '').toLowerCase();
    if (d.toDateString() === n.toDateString()) return hm;
    if (new Date(n.getTime() - 864e5).toDateString() === d.toDateString()) return 'yesterday ' + hm;
    return wdFmt.format(d) + ' ' + hm;
  }
  /* UK clock time to a timestamp: GMT in winter, an hour ahead from the last Sunday in March to the last Sunday in October. */
  function ukTime(y, mo, d, h, mi) {
    var t = Date.UTC(y, mo, d, h, mi);
    function lastSun(m) { var x = new Date(Date.UTC(y, m + 1, 0)); return Date.UTC(y, m, x.getUTCDate() - x.getUTCDay(), 2); }
    return t >= lastSun(2) && t < lastSun(9) ? t - 36e5 : t;
  }
  var MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function hotfixAt() {
    var p = document.getElementById('panel-updates');
    var iso = p && p.getAttribute('data-checked');  /* set when data/updates.json has loaded */
    if (iso && !isNaN(Date.parse(iso))) return Date.parse(iso);
    var m = p ? /Snapshot taken on (?:[A-Za-z]+,? )?(\d{1,2}) ([A-Za-z]{3})[a-z]*(?: (\d{4}))?(?:,? at (\d{1,2})(?:[:.](\d{2}))? ?([ap]m))?/i.exec(p.textContent) : null;
    if (!m) return null;
    var nowD = new Date(), mo = MON[m[2].toLowerCase()];
    if (mo == null) return null;
    var y = m[3] ? +m[3] : nowD.getUTCFullYear();
    if (!m[3] && mo > nowD.getUTCMonth() + 1) y--;
    var h = m[4] ? (+m[4] % 12) + (/pm/i.test(m[6] || '') ? 12 : 0) : 4;
    return ukTime(y, mo, +m[1], h, m[5] ? +m[5] : 0);
  }
  function renderFresh() {
    if (!freshEl) return;
    var d = days.length ? days[days.length - 1] : null, nowT = Date.now(), parts = [];
    function part(label, t, maxH, tab, extra) {
      if (t == null || isNaN(t)) return '<button type="button" class="fr" data-goto="' + tab + '">' + label + ' <span class="fr-t">not yet</span></button>';
      var late = nowT - t > maxH * 36e5;
      return '<button type="button" class="fr' + (late ? ' late' : '') + '" data-goto="' + tab + '">' + (late ? '<span class="fr-i" aria-hidden="true">!</span>' : '') + label +
        ' <span class="fr-t">' + esc(when(t)) + '</span>' + (late ? ' <span class="fr-l">late</span>' : '') + (extra || '') + '</button>';
    }
    if (!loaded) parts.push('<span class="fr">Prices <span class="fr-t">loading</span></span>');
    else parts.push(part('Prices', d ? Date.parse(d.at || (d.d + 'T04:00:00Z')) : null, 3, 'market', d && d.src !== 'blizzard' ? ' <span class="fr-l">from the backup source</span>' : ''));
    if (CH || loaded) parts.push(part(CH && CH.name ? esc(CH.name) : 'Character', CH && CH.at && !CH.stub ? Date.parse(CH.at) : null, 3, 'build'));
    parts.push(part('Hotfixes', hotfixAt(), 30, 'updates'));
    var h = parts.join('<span class="fr-sep" aria-hidden="true">·</span>');
    if (h !== lastFresh) { lastFresh = h; freshEl.innerHTML = h; }
  }
  var lastFresh = '';
  setInterval(renderFresh, 60000);

  /* ---------- Gear check (Class guide): cheap Auction House upgrades for what your character has on ---------- */
  var gearEl = $('#bd-gear'), GEARCFG = null;
  var SLOTN = { HEAD: 'Head', NECK: 'Neck', SHOULDER: 'Shoulders', BACK: 'Back', CHEST: 'Chest', WRIST: 'Wrists', HANDS: 'Hands', WAIST: 'Waist',
    LEGS: 'Legs', FEET: 'Feet', FINGER: 'Rings', TRINKET: 'Trinkets', MAIN_HAND: 'Main hand', OFF_HAND: 'Off hand', RANGED: 'Ranged or relic' };
  var WTS = [['enh', 'Enhancement', 'Shaman, measured in a simulator'], ['resto', 'Restoration', 'Shaman healing'], ['aff', 'Affliction', 'Warlock, measured in a simulator'], ['demo', 'Demonology', 'Warlock, measured in a simulator'],
    ['str', 'Strength', 'Warrior, Retribution Paladin'], ['agi', 'Agility', 'Hunter, Rogue, Feral Druid'],
    ['int', 'Spell damage', 'Elemental Shaman, Mage, Warlock, Shadow Priest'], ['heal', 'Healing', 'Restoration Shaman and Druid, Holy Priest and Paladin']];
  var QUAL = { P: 'Poor', C: 'Common', U: 'Uncommon', R: 'Rare', E: 'Epic', L: 'Legendary' };
  function wName(k) { for (var i = 0; i < WTS.length; i++) if (WTS[i][0] === k) return WTS[i][1]; return 'Strength'; }
  function wUnit(k) { return { agi: 'Agility', int: 'Intellect', heal: 'Intellect', resto: 'healing', aff: 'spell power', demo: 'spell power' }[k] || 'Strength'; }
  /* What earlier settings called the specs that have weights of their own now. */
  function specNow(k, cls) { return { 'Shaman str': 'enh', 'Shaman heal': 'resto', 'Warlock int': 'aff' }[cls + ' ' + k] || k; }
  function gearPicks() {
    var g = CH && CH.gear, out = [];
    if (!g || !g.slots || typeof g.slots !== 'object') return out;
    Object.keys(g.slots).forEach(function (s) {
      (g.slots[s].up || []).forEach(function (u) { var p = num(u[4]), gain = num(u[5]); if (p && gain) out.push({ slot: s, u: u, per: gain / p }); });
    });
    return out;
  }
  function renderGear() {
    if (!gearEl) return;
    var g = CH && CH.gear;
    if (!g || !g.slots || typeof g.slots !== 'object') { gearEl.hidden = true; return; }
    var want = GEARCFG && GEARCFG.spec ? specNow(GEARCFG.spec, CH.cls) : g.spec, who = CH.name || 'your character', ups = [], none = [];
    var h = '<div class="tool-head"><p class="label">Gear check · level ' + (+g.lvl || charLevel()) + '</p><h3>Cheap upgrades on the Auction House</h3>' +
      '<p class="note">The cheapest listings in each slot that beat what ' + esc(who) + ' has on, scored for ' + esc(wName(g.spec).toLowerCase()) + '. A gain of +5 is worth about 5 ' + wUnit(g.spec) +
      '. Items with random stats, such as “of the Bear”, are left out: Blizzard’s data doesn’t say which stats they rolled.</p></div>';
    h += '<div class="cb-field gear-w"><label for="gear-spec">Score gear for</label><select id="gear-spec" class="select"' + (readOnly ? ' disabled' : '') + '>' +
      WTS.map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === want ? ' selected' : '') + '>' + esc(w[1] + ': ' + w[2]) + '</option>'; }).join('') + '</select></div>';
    if (want !== g.spec) h += LIVE ? '<p class="mk-hint go">Saved. The picks below are still for ' + esc(wName(g.spec).toLowerCase()) + '; Claude’s next sync, at about 5am or 8pm UK time, brings picks for ' + esc(wName(want).toLowerCase()) + '.</p>'
      : '<p class="mk-hint">Saved in this browser only. The picks below are for ' + esc(wName(g.spec).toLowerCase()) + ', the stat saved in the Claude app.</p>';
    Object.keys(SLOTN).forEach(function (s) { var x = g.slots[s]; if (!x) return; if (x.up && x.up.length) ups.push(s); else none.push(SLOTN[s]); });
    var top = [], seenS = {};
    gearPicks().sort(function (a, b) { return b.per - a.per; }).forEach(function (x) { if (!seenS[x.slot] && top.length < 3) { seenS[x.slot] = 1; top.push(x); } });
    if (top.length) {
      h += '<div class="gear-best"><p class="label">Best value right now</p><ul class="gear-ups">' + top.map(function (x) {
        var u = x.u;
        return '<li><span class="gear-name">' + esc(u[1]) + '</span><span class="mk-price">' + money(u[4]) + '</span><span class="chip ok"><span class="nc">+' + (+u[5]).toFixed(1) + '</span><span class="vh"> gain</span></span>' +
          '<span class="mk-sub">' + esc(SLOTN[x.slot] + ' · ' + (QUAL[u[2]] ? QUAL[u[2]] + ' · ' : '') + 'level ' + (+u[3] || 1) + (u[6] ? ' · ' + u[6] : '')) + '</span></li>';
      }).join('') + '</ul></div>';
    }
    if (ups.length) {
      h += '<details class="more" data-keep="gear-all"><summary>Every slot with an upgrade (' + ups.length + ')</summary><div class="more-body"><ul class="gear-list">';
      ups.forEach(function (s) {
        var x = g.slots[s], cur = (x.cur || []).map(function (c) { return c[1] || 'Item ' + c[0]; });
        h += '<li><div class="gear-slot"><span class="kv-name">' + SLOTN[s] + '</span><span class="note">' + (cur.length ? 'Now: ' + esc(listAnd(cur)) : 'Empty now') + '</span></div><ul class="gear-ups">';
        var shown = x.up.length > 2 ? [x.up[0], x.up[x.up.length - 1]] : x.up;  /* the cheapest and the biggest */
        shown.forEach(function (u) {
          h += '<li><span class="gear-name">' + esc(u[1]) + '</span><span class="mk-price">' + money(u[4]) + '</span><span class="chip ok"><span class="nc">+' + (+u[5]).toFixed(1) + '</span><span class="vh"> gain</span></span>' +
            '<span class="mk-sub">' + esc((QUAL[u[2]] ? QUAL[u[2]] + ' · ' : '') + 'level ' + (+u[3] || 1) + (u[6] ? ' · ' + u[6] : '')) + '</span></li>';
        });
        h += '</ul></li>';
      });
      h += '</ul></div></details>';
    } else h += '<p>Nothing on the Auction House beats your gear right now.</p>';
    if (none.length) h += '<p class="note">No upgrades listed for: ' + esc(listAnd(none)) + '.</p>';
    h += '<p class="note">Checked ' + esc(stamp(CH.at)) + ' against that hour’s listings. Gains count stats only, so look at an item in game before you buy.</p>';
    gearEl.innerHTML = h;
    gearEl.hidden = false;
    if (window.wowfApplyOpen) window.wowfApplyOpen(gearEl);
  }
  if (gearEl) gearEl.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || t.id !== 'gear-spec') return;
    var v = t.value;
    if (!DBH || readOnly || !WTS.some(function (w) { return w[0] === v; })) return;
    GEARCFG = { spec: v };
    function again() { renderGear(); var s2 = document.getElementById('gear-spec'); if (s2) s2.focus(); }
    DBH.doc('config/gear').set({ spec: v, at: new Date().toISOString() }).then(null, function (err) { if (err && err.code === 'invalid_argument') readOnly = true; GEARCFG = null; again(); });
    again();
  });

  /* ---------- Today tab: the cards that come from data ---------- */
  var tdPanel = document.getElementById('panel-today'), SEEN = null;
  function seenIds() {
    var ids = {}, mp = myProfs();
    if (herbalist() || !mp.length) PROFS[0].mats.concat(PROFS[0].crafts, PROFS[1].crafts).forEach(function (k) { if (typeof k === 'number') ids[k] = 1; });
    Object.keys(myMats()).forEach(function (k) { ids[k] = 1; });
    Object.keys(RX).forEach(function (rid) { if (mp.indexOf(RX[rid][1]) >= 0 && rxState(rid) !== 'later') ids[RX[rid][2]] = 1; });
    return Object.keys(ids).map(Number).filter(function (id) { return NAMES[id]; });
  }
  function snapNow() {
    var d = latest(), x = { at: Date.now(), d: d ? d.d : '', pat: d ? d.at : '', p: {}, hf: hotfixAt() };
    if (d) seenIds().forEach(function (id) { var n = now(id); if (n && n.price != null) x.p[id] = n.price; });
    if (CH) { x.lvl = +CH.level || null; x.prof = {}; (CH.profs || []).forEach(function (p) { x.prof[p[0]] = +p[1] || 0; }); }
    return x;
  }
  /* What you saw at the end of your last visit. A visit ends after three hours away. */
  function seenBase() {
    if (!loaded) return SEEN ? SEEN.prev : null;
    if (!SEEN) {
      var st = store.get('wowf-seen', null) || {}, cur = st.cur && typeof st.cur.at === 'number' ? st.cur : null;
      SEEN = cur && Date.now() - cur.at <= 3 * 36e5 ? { prev: st.prev && typeof st.prev.at === 'number' ? st.prev : null } : { prev: cur };
    }
    var c = snapNow();
    if (SEEN.cur && !CH && SEEN.cur.prof) { c.lvl = SEEN.cur.lvl; c.prof = SEEN.cur.prof; }
    SEEN.cur = c;
    store.set('wowf-seen', SEEN);
    return SEEN.prev;
  }
  function changesHtml(base) {
    if (!base) return '<li class="note">From your next visit, this lists what changed while you were away: levels, skill points, price moves and new hotfix notes.</li>';
    var out = [];
    if (CH && base.lvl && +CH.level > base.lvl) out.push('<li>Level <b>' + base.lvl + ' → ' + (+CH.level) + '</b></li>');
    if (CH && base.prof) (CH.profs || []).forEach(function (p) { var was = base.prof[p[0]]; if (was != null && +p[1] > was) out.push('<li>' + esc(p[0]) + ' <b>' + was + ' → ' + (+p[1]) + '</b></li>'); });
    var moves = [];
    Object.keys(base.p || {}).forEach(function (k) {
      var id = +k, n = now(id), was = num(base.p[k]);
      if (!n || n.price == null || !was || (n.qty || 0) < 10) return;
      var c = (n.price - was) / was;
      if (Math.abs(c) >= 0.15 && Math.abs(n.price - was) >= 5) moves.push({ id: id, c: c, was: was, p: n.price });
    });
    moves.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); });
    moves.slice(0, 5).forEach(function (m) {
      out.push('<li>' + itemBtn(m.id) + ' ' + (m.c > 0 ? 'up ' : 'down ') + Math.round(Math.abs(m.c) * 100) + '%: ' + money(m.was) + ' → <b>' + money(m.p) + '</b></li>');
    });
    var hf = hotfixAt();
    if (hf && base.hf && hf > base.hf) out.push('<li>New hotfix notes on the <button type="button" class="linkish" data-goto="updates">Updates tab</button>.</li>');
    var head = '<li class="note">Since ' + esc(when(base.at)) + ':</li>';
    return out.length ? head + out.join('') : '<li>Nothing much has changed since ' + esc(when(base.at)) + '.</li>';
  }
  function topCrafts(n) {
    var rows = [], mp = myProfs();
    Object.keys(RX).forEach(function (rid) {
      if (mp.indexOf(RX[rid][1]) < 0 || rxState(rid) === 'later') return;
      var e = rxEval(rid);
      if (e && !e.miss && e.profit > 0) rows.push({ rid: rid, e: e });
    });
    return rows.sort(function (a, b) { return b.e.profit - a.e.profit; }).slice(0, n);
  }
  function renderToday() {
    if (!tdPanel) return;
    var el, base = seenBase(), lvl = charLevel();
    if ((el = $('#td-who'))) el.textContent = CH && CH.name ? CH.name + ' · level ' + (+CH.level || lvl) + ' ' + (CH.cls || '') : 'Today in Azeroth';
    if ((el = $('#td-changes-list'))) el.innerHTML = loaded ? changesHtml(base) : '<li class="note">Loading today’s data…</li>';
    if ((el = $('#td-next-mk'))) {
      var hp = '';
      if (CH) (CH.profs || []).forEach(function (p) {
        var o = { sk: +p[1] || 0, max: +p[2] || 0 }, hint = rankHint(o, +CH.level || lvl, p[0]);
        if (hint) hp += '<li><span class="td-k">' + esc(p[0]) + ' ' + o.sk + '/' + o.max + '</span><span class="' + (hint.go ? 'mk-hint go' : '') + '">' + esc(hint.t) + '</span></li>';
      });
      el.innerHTML = hp;
    }
    if ((el = $('#td-crafts-list'))) {
      var tc = loaded && latest() ? topCrafts(3) : [];
      el.innerHTML = tc.length ? tc.map(function (x) {
        var r = RX[x.rid], st = rxState(x.rid);
        return '<li><span class="td-row"><button type="button" class="linkish td-strong" data-rxgo="' + x.rid + '">' + esc(r[0]) + '</button><span class="mk-price">+' + money(x.e.profit) + '</span></span>' +
          '<span class="note td-n">' + (st === 'known' ? 'You know it' : 'You can learn it') + ' · ' + esc(r[4].map(function (m) { return (m[1] > 1 ? m[1] + ' ' : '') + nm(m[0]); }).join(', ')) + '</span></li>';
      }).join('') : '<li class="note">' + (!loaded ? 'Waiting for prices…' : !latest() ? 'No prices yet.' : 'Nothing you can make now turns a profit at the latest prices.') + '</li>';
    }
    var hzCard = $('#td-herbs-body') ? $('#td-herbs-body').closest('section, li, article, div.td-card') : null;
    if (hzCard) hzCard.hidden = !herbalist();
    if ((el = $('#td-herbs-body')) && herbalist()) {
      var zs = zoneScores(herbSkill(), lvl, charFaction()), byScore = function (a, b) { return b.score - a.score || b.density - a.density; };
      var zr = zs.every.filter(function (r) { return r.near && r.z[2] <= lvl + 2; }).sort(byScore)[0] || zs.every.filter(function (r) { return r.near; }).sort(byScore)[0];
      if (zr) {
        var mix = zr.herbs.filter(function (x) { return x.ok; }).slice(0, 3).map(function (x) { return nm(x.id) + ' ' + Math.round(x.c / zr.tot * 100) + '%'; });
        el.innerHTML = '<p class="td-row"><b>' + esc(zr.z[1]) + '</b><span class="mk-price">' + (zr.perNode == null ? '' : money(zr.perNode) + '<span class="vh"> a node</span>') + '</span></p>' +
          '<p class="note td-n">Level ' + zr.z[2] + '–' + zr.z[3] + (zr.z[2] > lvl ? ', above your level' : '') + ' · at Herbalism ' + herbSkill() + (zr.perNode == null ? '' : ', about that much a herb after the cut') + (mix.length ? ' · mostly ' + esc(listAnd(mix)) : '') + '</p>';
      } else el.innerHTML = '<p class="note">No herb zones near your level.</p>';
    }
    if ((el = $('#td-deals-list'))) {
      var dl = deals().slice(0, 3);
      el.innerHTML = dl.length ? dl.map(function (x) {
        return '<li><span class="td-row">' + itemBtn(x.id) + '<span class="mk-price">' + money(x.n.min) + '</span></span><span class="note td-n">' + esc(dealSub(x)) + '</span></li>';
      }).join('') : '<li class="note">' + (!loaded ? 'Waiting for prices…' : dealsStarted() ? 'Nothing far below its usual price right now.' : 'This starts once there are three days of prices to compare.') + '</li>';
    }
    if ((el = $('#td-gear-list'))) {
      var gp = gearPicks(), seenSlot = {}, best = [];
      gp.sort(function (a, b) { return b.per - a.per; }).forEach(function (x) { if (!seenSlot[x.slot] && best.length < 3) { seenSlot[x.slot] = 1; best.push(x); } });
      el.innerHTML = best.length ? best.map(function (x) {
        return '<li><span class="td-row"><span class="td-strong">' + esc(x.u[1]) + '</span><span class="mk-price">' + money(x.u[4]) + '</span></span><span class="note td-n">' + esc(SLOTN[x.slot] || x.slot) + ' · +' + (+x.u[5]).toFixed(1) + ' on ' + esc(wName(CH.gear.spec)) + ' scoring</span></li>';
      }).join('') : '<li class="note">' + (CH && CH.gear ? 'Nothing on the Auction House beats your gear for less right now.' : 'This fills in after the next refresh reads your gear.') + '</li>';
    }
  }

  /* ---------- Search: items, recipes, herb zones and skill-up routes (the page adds tabs, sections, talents and quests) ---------- */
  function openRecipe(rid) {
    if (!RX[rid] || !gcList) return;
    if (!inScope(rid)) { gcScope = 'all'; store.set('wowf-gcscope', gcScope); }
    gcAll = true; gcOpen[rid] = 1; renderCraftList();
    var dt = gcList.querySelector('[data-rx="' + rid + '"]');
    if (!dt) { choose(RX[rid][2], true); announce(RX[rid][0] + ' doesn’t make a profit right now, so it isn’t in What to craft. Its price is on the chart.'); return; }
    dt.open = true;
    if (window.wowfGo) window.wowfGo('gold', dt.querySelector('summary'));
  }
  function zoneLi(name) { return $$('#hz-list li').filter(function (li) { var b = li.querySelector('.hz-name b'); return b && b.textContent === name; })[0] || null; }
  function openZone(name) {
    var li = zoneLi(name);
    if (!li && hzAll && !hzAll.checked) { hzAll.checked = true; store.set('wowf-hzall', true); renderZones(); li = zoneLi(name); }
    if (window.wowfGo) window.wowfGo('herbs', li || $('#hz-list'));
  }
  function openRoute(k) {
    if (!ROUTES[k] || !suProf) return;
    skprof = k; store.set('wowf-skprof', skprof); fillSkillProfs(); suProf.value = k; suCur.value = String(curFor(skprof)); renderSkill();
    if (window.wowfGo) window.wowfGo('skillup', suProf);
  }
  /* For plans.js (the Consumables, Camp, Blueprints, Legacy and Bags tabs): the prices, tables and helpers they share. */
  window.WOWF_M = {
    NAMES: NAMES, RX: RX, HERB: HERB, now: now, nm: nm, money: money, parseMoney: parseMoney, esc: esc, plural: plural, store: store,
    sellNet: sellNet, buyCost: buyCost, rxState: rxState, rxEval: rxEval, profSkill: profSkill, herbSkill: herbSkill, charLevel: charLevel,
    choose: choose, latest: latest, ch: function () { return CH; },
    RXP: RXP, myProfs: myProfs, hasProf: hasProf, myMats: myMats, matWord: matWord, who: WHO, me: function () { return ME; },
    SELL: SELL, VBUY: VBUY, CLOTH: CLOTH, DE: DE, usual: usual, change: change, rate: rate, rateText: rateText, deals: deals, tracked: tracked,
    range: range, safeNet: safeNet, safeOut: safeOut, bestOut: bestOut, unitCost: unitCost, curFor: curFor, learnText: learnText, thin: thin,
    book: function (id) { var b = BOOK[id]; return Array.isArray(b) ? b : null; }, gearPrices: function () { return GEARP; },
    supplyText: supplyText, spark: spark, when: when, isLoaded: function () { return loaded; }, listAnd: listAnd, makeWord: makeWord, rxCap: rxCap,
    note: function (id) { var a = NOTES[id]; return a && a[0] || null; }, openRecipe: function (rid) { openRecipe(rid); }, median: median
  };
  window.WOWF_SEARCH = window.WOWF_SEARCH || [];
  window.WOWF_SEARCH.push(function () {
    var out = [], enemy = charFaction() === 'Horde' ? 'A' : 'H';
    Object.keys(NAMES).forEach(function (k) {
      var id = +k, n = now(id);
      out.push({ t: NAMES[k], k: 'Item', s: n ? money(n.price) + ' at the latest prices' : 'not listed in the latest snapshot', go: function () { choose(id, true); } });
    });
    Object.keys(RX).forEach(function (rid) { var r = RX[rid]; out.push({ t: r[0], k: 'Recipe', s: RXP[r[1]] + ' ' + r[5] + ', on the Gold tab', go: function () { openRecipe(rid); } }); });
    HZ.forEach(function (z) { if (z[4] !== enemy) out.push({ t: z[1], k: 'Herb zone', s: 'level ' + z[2] + '–' + z[3], go: function () { openZone(z[1]); } }); });
    SKORDER.forEach(function (k) { if (ROUTES[k]) out.push({ t: ROUTES[k].n + ' skill-up route', k: 'Skill-up', s: '', go: function () { openRoute(k); } }); });
    return out;
  });

  var lastW = 0;
  function onResize() { var w = chartEl.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; drawChart(); } }
  try { new ResizeObserver(onResize).observe(chartEl); } catch (e) { window.addEventListener('resize', onResize); }

  function fillInputs() {
    if (document.activeElement !== suCur) suCur.value = String(curFor(skprof));
    if (document.activeElement !== hzSkill) hzSkill.value = String(herbSkill());
  }
  suPick.checked = !!store.get('wowf-skpick', false);
  hzAll.checked = !!store.get('wowf-hzall', false);
  fillSkillProfs(); fillInputs();
  function renderAll() {
    renderChar(); renderGear(); renderPrices(); renderSkill(); renderZones(); renderBonus(); renderFresh(); renderToday();
  }
  renderAll();
  /* The page's class, faction and level can change while this runs: re-read them for the herb zones and skill-up rows. */
  document.addEventListener('wowf:char-changed', function () { renderZones(); renderSkill(); renderCraftList(); renderGold(); renderToday(); });
  document.addEventListener('wowf:tab', function (e) { if (e && e.detail && e.detail.token === 'today') renderToday(); });
  document.addEventListener('wowf:updates', function () { renderFresh(); renderToday(); });

  /* ---------- Data ---------- */
  function fail(msg) { loaded = true; clearTimeout(timer); renderAll(); statusEl.textContent = msg; }
  var timer = setTimeout(function () { if (!loaded) statusEl.textContent = 'Prices can’t be reached yet. They’ll appear once the page loads its data.'; }, 10000);
  function onDays(snap) {
    loaded = true; clearTimeout(timer);
    days = snap.docs.map(function (doc) {
      var v = doc.data() || {};
      return { d: String(v.d || doc.id), at: typeof v.at === 'string' ? v.at : '', snap: typeof v.snap === 'string' ? v.snap : '', src: v.src === 'blizzard' ? 'blizzard' : 'ahledger', m: v.m && typeof v.m === 'object' ? v.m : {} };
    }).filter(function (d) { return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d.d); })
      .sort(function (a, b) { return a.d < b.d ? -1 : (a.d > b.d ? 1 : 0); });
    renderAll();
  }
  var skBox = document.getElementById('cb-skills');
  function stubChar() {
    if (!ME) return;
    var sk = store.get('wowf-skills', null) || {};
    CH = { name: ME.name, surname: ME.surname || '', cls: ME.cls || '', faction: ME.faction || '', level: charLevel(), stub: true,
      at: 'manual-' + (ME.profs || []).map(function (n) { return clampSkill(sk[n] || 1); }).join('-'),
      profs: (ME.profs || []).map(function (n) { var v = clampSkill(sk[n] || 1); return [n, v, v > 225 ? 300 : v > 150 ? 225 : v > 75 ? 150 : 75, []]; }) };
    KNOWN = {}; KNOWNR = {};
    setGather(); renderSkills(); goldWords(); fillSkillProfs(); fillInputs(); renderAll();
  }
  function renderSkills() {
    if (!skBox) return;
    if (!CH || !CH.stub) { skBox.hidden = true; return; }
    if (!skBox.querySelector('input')) {
      skBox.innerHTML = CH.profs.map(function (p, i) {
        return '<div class="cb-field"><label for="cbs-' + i + '">' + esc(p[0]) + '</label><input class="numin" id="cbs-' + i + '" type="number" min="1" max="300" step="1" inputmode="numeric" data-prof="' + esc(p[0]) + '" value="' + p[1] + '"></div>';
      }).join('');
    }
    skBox.hidden = false;
    var set = document.getElementById('mast-set');
    if (set) set.open = true;
    var hint = document.getElementById('cb-hint');
    if (hint) hint.textContent = 'Blizzard hasn’t found ' + [CH.name, CH.surname].filter(Boolean).join(' ') + ' yet, so set the level and skills here. They fill in by themselves once it does.';
  }
  if (skBox) skBox.addEventListener('change', function (e) {
    var t = e.target, n = t && t.getAttribute('data-prof');
    if (!n) return;
    var sk = store.get('wowf-skills', null) || {};
    sk[n] = clampSkill(t.value); t.value = String(sk[n]);
    store.set('wowf-skills', sk);
    stubChar();
  });
  function onChar(snap) {
    var d = snap && snap.exists ? snap.data() : null;
    if (!d || !d.name || d.missing) { if (WHO && (!CH || CH.stub)) stubChar(); return; }
    CH = d; KNOWN = {}; KNOWNR = {};
    setGather(); renderSkills(); goldWords();
    (d.profs || []).forEach(function (p) { (p[3] || []).forEach(function (rid) { KNOWNR[rid] = 1; if (RI[rid]) KNOWN[RI[rid]] = 1; }); });
    try {
      if (store.get('wowf-sync-applied', '') !== d.at) {
        store.set('wowf-sync-applied', d.at);
        document.dispatchEvent(new CustomEvent('wowf:sync', { detail: { lvl: d.level, cls: d.cls, fac: d.faction } }));
      }
      document.dispatchEvent(new CustomEvent('wowf:talents', { detail: { name: d.name, cls: d.cls, level: d.level, talents: d.talents || [], at: d.at } }));
      if (Array.isArray(d.qdone)) document.dispatchEvent(new CustomEvent('wowf:questlog', { detail: { done: d.qdone, now: Array.isArray(d.qnow) ? d.qnow : [], at: d.at } }));
    } catch (e) {}
    fillSkillProfs(); fillInputs(); renderAll();
    try { document.dispatchEvent(new CustomEvent('wowf:char')); } catch (e) {}
  }
  function onSpeed(snap) {
    SPD = snap.docs.map(function (doc) { var v = doc.data() || {}; return { at: String(v.at || ''), w: num(v.w), u: v.u && typeof v.u === 'object' ? v.u : {} }; })
      .filter(function (x) { return x.w && x.w <= 180 && !isNaN(Date.parse(x.at)); });
    renderMats(); renderCrafts(); renderCraftList(); renderGold();
    try { document.dispatchEvent(new CustomEvent('wowf:prices')); } catch (e) {}
  }
  function onExtra(snap, key) {
    var d = snap && snap.exists ? snap.data() : null;
    if (!d) return;
    if (key === 'range') RANGE = d.m && typeof d.m === 'object' ? d.m : {};
    if (key === 'book') BOOK = d.b && typeof d.b === 'object' ? d.b : {};
    if (key === 'gear') GEARP = d.p && typeof d.p === 'object' ? d : null;
    renderAll();
  }
  function onHourly(snap) {
    var d = snap && snap.exists ? snap.data() : null, t = [], b = {};
    if (d && Array.isArray(d.t) && d.b && typeof d.b === 'object') {
      t = d.t.map(function (x) { return Date.parse(x); });
      if (t.every(isFinite)) Object.keys(d.b).forEach(function (k) { if (Array.isArray(d.b[k]) && d.b[k].length === t.length) b[k] = d.b[k]; });
      else t = [];
    }
    HOURLY = { t: t, b: b };
    renderHerb();
  }
  function onGearCfg(snap) {
    var d = snap && snap.exists ? snap.data() : null;
    GEARCFG = d && typeof d.spec === 'string' && WTS.some(function (w) { return w[0] === d.spec; }) ? { spec: d.spec } : null;
    renderGear();
  }
  function onQuests(snap) {
    var d = snap && snap.exists ? snap.data() : null;
    if (d && d.done && typeof d.done === 'object') { try { document.dispatchEvent(new CustomEvent('wowf:quests', { detail: { done: d.done } })); } catch (e) {} }
  }
  document.addEventListener('wowf:quests-save', function (e) {
    var done = e && e.detail && e.detail.done, clean = {};
    if (!DBH || readOnly || !done || typeof done !== 'object') return;
    Object.keys(done).forEach(function (k) { if (/^[A-Za-z0-9-]{1,80}$/.test(k) && typeof done[k] === 'boolean') clean[k] = done[k]; });
    DBH.doc('config/quests').set({ done: clean, at: new Date().toISOString() }).then(null, function (err) { if (err && err.code === 'invalid_argument') readOnly = true; });
  });
  /* ---------- Where the data comes from ----------
     Prices, the hourly reads, the character and the sell-speed samples are read from data/latest.json, next to this
     page. The GitHub Actions refresh writes it at five to every hour, day and night. (The
     Claude artifact copy is no longer updated, since 12 Nov 2026.) Settings (gear stat,
     quest ticks) are saved in the artifact's database when the page runs inside Claude. Anywhere else
     they start from the copies in data/latest.json, and changes stay in this browser. */
  var LOCAL = 'wowf-local:';
  function fileDb(files, live) {
    var docs = (files && files.docs) || {};
    function clone(v) { return v == null ? undefined : JSON.parse(JSON.stringify(v)); }
    function localCopy(path) { try { var t = localStorage.getItem(KEY(LOCAL + path)); return t ? JSON.parse(t) : undefined; } catch (e) { return undefined; } }
    function setting(path) {  /* the newer of the file copy and this browser's copy */
      var f = docs[path], l = localCopy(path);
      return l && (!f || String(l.at || '') >= String(f.at || '')) ? l : f;
    }
    function snap(path, v) { return { id: path.split('/').pop(), exists: v != null, data: function () { return clone(v); } }; }
    function later(f) { setTimeout(f, 0); }
    function doc(path) {
      var isSetting = path.indexOf('config/') === 0;
      if (isSetting && live) return live.doc(path);
      function read() { return isSetting ? setting(path) : docs[path]; }
      return {
        id: path.split('/').pop(), path: path,
        get: function () { return Promise.resolve(snap(path, read())); },
        onSnapshot: function (next) { later(function () { next(snap(path, read())); }); return function () {}; },
        set: function (v) {
          if (!isSetting) return Promise.reject({ code: 'invalid_argument' });
          try { localStorage.setItem(KEY(LOCAL + path), JSON.stringify(v)); } catch (e) {}
          return Promise.resolve();
        }
      };
    }
    function collection(coll) {
      function query(order, lim) {
        function run() {
          var list = Object.keys(docs).filter(function (p) { return p.indexOf(coll + '/') === 0 && p.split('/').length === 2; })
            .map(function (p) { return snap(p, docs[p]); });
          if (order) list.sort(function (a, b) {
            var x = (a.data() || {})[order[0]], y = (b.data() || {})[order[0]], c = x < y ? -1 : (x > y ? 1 : 0);
            return order[1] === 'desc' ? -c : c;
          });
          if (lim != null) list = list.slice(0, lim);
          return { docs: list, size: list.length, empty: !list.length, forEach: function (f) { list.forEach(f); } };
        }
        return {
          orderBy: function (field, dir) { return query([field, dir === 'desc' ? 'desc' : 'asc'], lim); },
          limit: function (n) { return query(order, n); },
          get: function () { return Promise.resolve(run()); },
          onSnapshot: function (next) { later(function () { next(run()); }); return function () {}; }
        };
      }
      return query(null, null);
    }
    return { doc: doc, collection: collection };
  }
  function loadFiles() {
    var el = document.getElementById('wowf-data');  /* the single-file offline copy carries its data inside the page */
    if (el) { try { return Promise.resolve(JSON.parse(el.textContent)); } catch (e) { return Promise.reject(e); } }
    return fetch('data/latest.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function liveDb() {
    try {
      if (window.claude && typeof window.claude.use === 'function') return window.claude.use('db').then(function (db) { return db || null; }, function () { return null; });
    } catch (e) {}
    return Promise.resolve(null);
  }
  /* The characters to switch between: latest.json's char/roster, or config/char.json until the refresh has added it. */
  function loadRoster(files) {
    var r = files && files.docs && files.docs['char/roster'];
    if (r && Array.isArray(r.chars)) return Promise.resolve(r.chars);
    if (document.getElementById('wowf-data')) return Promise.resolve(null);
    return fetch('config/char.json', { cache: 'no-cache' }).then(function (x) { return x.ok ? x.json() : null; }).then(function (c) {
      if (!c || !c.name) return null;
      var l = [{ slug: '', name: String(c.name), surname: String(c.surname || '') }];
      (Array.isArray(c.alts) ? c.alts : []).forEach(function (a) {
        var slug = String(a && a.name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
        if (slug) l.push({ slug: slug, name: String(a.name), surname: String(a.surname || ''), cls: String(a.cls || ''), faction: String(a.faction || ''), profs: Array.isArray(a.profs) ? a.profs.map(String) : [] });
      });
      return l;
    }, function () { return null; });
  }
  /* Adds each synced character's class, level and professions, then shows the switch. */
  function useRoster(list, files) {
    if (!list) return true;
    var docs = files && files.docs || {};
    list = list.map(function (c) {
      var d = docs[c.slug ? 'char/' + c.slug : 'char/current'], o = {};
      Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      if (d && d.name && !d.missing) {
        o.cls = d.cls || o.cls; o.faction = d.faction || o.faction; o.level = d.level;
        o.profs = (d.profs || []).map(function (p) { return p[0]; }); o.synced = true;
      }
      return o;
    });
    var mine = list.filter(function (c) { return c.slug === WHO; })[0];
    if (WHO && !mine) {  /* that alt has gone from the list: back to the main character */
      try { window.localStorage.setItem('wowf-who', JSON.stringify('')); } catch (e) {}
      window.location.reload();
      return false;
    }
    if (mine) ME = mine;
    if (window.WOWF_ROSTER) window.WOWF_ROSTER({ chars: list });
    return true;
  }
  /* Prices are read every hour. When you come back to a page that has been open a while, fetch them again. */
  var BUILT = '', FETCHED = 0;
  function reload() {
    if (!BUILT || LIVE || document.getElementById('wowf-data') || Date.now() - FETCHED < 10 * 6e4) return;
    FETCHED = Date.now();
    loadFiles().then(function (files) {
      if (!files || !files.docs || String(files.built || '') === BUILT) return;
      BUILT = String(files.built || ''); FIRSTDAY = null;
      var db = fileDb(files, null), key = WHO ? 'char/' + WHO : 'char/current';
      DBH = db;
      ['range/recent', 'book/now', 'gear/now'].forEach(function (k) { db.doc(k).onSnapshot(function (x) { onExtra(x, k.split('/')[0]); }); });
      db.collection('prices').orderBy('d', 'desc').limit(120).onSnapshot(onDays);
      db.collection('speed').orderBy('at', 'desc').limit(24).onSnapshot(onSpeed);
      db.doc('hourly/recent').onSnapshot(onHourly);
      db.doc(key).onSnapshot(onChar);
      loadNotes();
    }, function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') reload(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) reload(); });
  setInterval(function () { if (document.visibilityState === 'visible') reload(); }, 15 * 6e4);
  loadNotes();
  Promise.all([loadFiles().then(null, function () { return null; }), liveDb()]).then(function (r) {
    var files = r[0], db = fileDb(files, r[1]);
    DBH = db; LIVE = !!r[1];
    if (files) {
      BUILT = String(files.built || ''); FETCHED = Date.now();
      ['range/recent', 'book/now', 'gear/now'].forEach(function (k) { db.doc(k).onSnapshot(function (x) { onExtra(x, k.split('/')[0]); }, function () {}); });
      db.collection('prices').orderBy('d', 'desc').limit(120).onSnapshot(onDays, function () { fail('Prices couldn’t load. Try opening the page again later.'); });
      loadRoster(files).then(function (list) {
        if (!useRoster(list, files)) return;
        var key = WHO ? 'char/' + WHO : 'char/current';
        db.doc(key).onSnapshot(onChar, function () {});
        if (WHO && !(files.docs && files.docs[key])) stubChar();
      });
      db.collection('speed').orderBy('at', 'desc').limit(24).onSnapshot(onSpeed, function () {});
      db.doc('hourly/recent').onSnapshot(onHourly, function () {});
    } else fail('Prices couldn’t load. Try opening the page again later.');
    if (!WHO) {  /* the repo's settings are the main character's; an alt keeps its own in this browser */
      db.doc('config/quests').onSnapshot(onQuests, function () {});
      db.doc('config/gear').onSnapshot(onGearCfg, function () {});
    }
  });
})();
