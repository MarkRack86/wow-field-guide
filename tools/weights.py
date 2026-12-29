"""What each stat is worth to each spec, by level: the gear and potion scores on the Build tab come from these.
tools/build_gear.py puts them in gear-data.js. How they were measured: "How the builds were worked out" in CLAUDE.md."""

WEIGHTS = {
    # What a point of each stat is worth, by level (values in between are worked out). Enhancement, Affliction and
    # Demonology were measured in WoWSims Forever at levels 11 to 60 on 23 Dec 2026, with level-appropriate gear and the
    # talents the page recommends; Restoration comes from Blizzard's spell numbers. The main stat is 1 (Strength, healing
    # or spell power). CR, HR and HA are per 1%, and so is EX, Expertise: measured on 29 Dec 2026 with the enemy facing you, when
    # each 1% takes away a dodge and a parry. DPS is a weapon's damage a second, SPD a two-hander's seconds a swing,
    # WD a wand's damage a second. Stamina and armour have small hand-set values, because they don't add damage.
    # Affliction's filler is the wand up to 45 and Wrack from 46, so its values change there (measured again on 29 Dec).
    'enh': {10: {'S': 1, 'A': .35, 'I': .3, 'P': .15, 'AP': .5, 'SP': .5, 'SN': .4, 'CR': 2.5, 'HR': 3, 'EX': 5, 'HA': 1.2, 'T': .35, 'ARM': .01, 'DPS': 5.5, 'SPD': 4},
            30: {'S': 1, 'A': .41, 'I': .74, 'P': .12, 'AP': .5, 'SP': .6, 'SN': .46, 'CR': 4.7, 'HR': 6.3, 'EX': 9.8, 'HA': 2.3, 'T': .3, 'ARM': .005, 'DPS': 5.8, 'SPD': 9.6},
            40: {'S': 1, 'A': .55, 'I': 1.1, 'P': .18, 'AP': .5, 'SP': .84, 'SN': .72, 'CR': 6.7, 'HR': 7.8, 'EX': 17.9, 'HA': 3.8, 'T': .3, 'ARM': .005, 'DPS': 6.1, 'SPD': 25},
            46: {'S': 1, 'A': .6, 'I': 1.12, 'P': .2, 'AP': .5, 'SP': .93, 'SN': .8, 'CR': 8.5, 'HR': 1.5, 'EX': 22.8, 'HA': 4.5, 'T': .3, 'ARM': .005, 'DPS': 6.5, 'SPD': 43},
            50: {'S': 1, 'A': .69, 'I': 1.11, 'P': .3, 'AP': .5, 'SP': .92, 'SN': .8, 'CR': 11.7, 'HR': 1.5, 'EX': 25, 'HA': 6.4, 'T': .3, 'ARM': .005, 'DPS': 6.8, 'SPD': 55},
            60: {'S': 1, 'A': .72, 'I': 1.2, 'P': .42, 'AP': .5, 'SP': .92, 'SN': .78, 'CR': 14.9, 'HR': 3, 'EX': 30.2, 'HA': 8.9, 'T': .3, 'ARM': .005, 'DPS': 6.6, 'SPD': 61}},
    'resto': {30: {'H': 1, 'SP': 1, 'I': .83, 'P': .63, 'CR': 2.5, 'MP': 1.7, 'T': .25, 'ARM': .003},
              40: {'H': 1, 'SP': 1, 'I': .85, 'P': .61, 'CR': 4, 'MP': 1.6, 'T': .25, 'ARM': .003},
              50: {'H': 1, 'SP': 1, 'I': 1.08, 'P': .7, 'CR': 6, 'MP': 1.9, 'T': .25, 'ARM': .003},
              60: {'H': 1, 'SP': 1, 'I': 1.34, 'P': .82, 'CR': 9, 'MP': 2.2, 'T': .25, 'ARM': .003}},
    'aff': {10: {'SP': 1, 'SS': .75, 'SF': .2, 'I': .3, 'T': .4, 'P': .15, 'CR': .9, 'HR': 1.2, 'HA': 1.1, 'ARM': .004, 'WD': 4.6},
            30: {'SP': 1, 'SS': .8, 'SF': .25, 'I': .3, 'T': .4, 'P': .15, 'CR': 2.6, 'HR': .5, 'HA': 2, 'ARM': .004, 'WD': 4.2},
            45: {'SP': 1, 'SS': 1, 'I': .3, 'T': .4, 'P': .15, 'CR': 3.6, 'HR': .3, 'HA': 3, 'ARM': .004, 'WD': 5},
            46: {'SP': 1, 'SS': 1, 'I': .25, 'T': .35, 'P': .1, 'CR': 2.1, 'HR': .3, 'HA': .5, 'ARM': .004, 'WD': .3},
            60: {'SP': 1, 'SS': 1, 'I': .25, 'T': .3, 'P': .08, 'CR': 5, 'HR': .4, 'ARM': .003, 'WD': .1}},
    'demo': {30: {'SP': 1, 'SS': .52, 'SF': .54, 'I': .3, 'T': .4, 'P': .12, 'CR': 1.9, 'HR': 2.4, 'HA': 2, 'ARM': .004, 'WD': 2},
             40: {'SP': 1, 'SS': .4, 'SF': .64, 'I': .25, 'T': .35, 'P': .1, 'CR': 1.9, 'HR': 2.5, 'HA': 1.3, 'ARM': .004, 'WD': .3},
             60: {'SP': 1, 'SS': .45, 'SF': .6, 'I': .25, 'T': .3, 'P': .08, 'CR': 3.7, 'HR': .9, 'HA': 2.5, 'ARM': .003, 'WD': .1}},
    # The Druid's were measured on 29 Dec 2026 (tools/sim/druid_gear.py). The cat is a bear up to 19. In a form only a weapon's
    # damage a second counts, not its speed. The bear's main stat is Stamina, and its values are half threat and half how long
    # it lasts: its form multiplies armour from items, so armour counts. DO is 1% dodge, DE a point of Defense.
    'cat': {10: {'S': 1, 'A': .3, 'AP': .5, 'CR': 1.6, 'HR': 1.7, 'EX': 3.4, 'HA': .9, 'DPS': 7, 'T': .4, 'I': .1, 'P': .15, 'ARM': .012, 'DO': 1.5},
            19: {'S': 1, 'A': .3, 'AP': .5, 'CR': 2.3, 'HR': 2.7, 'EX': 4.9, 'HA': 1.1, 'DPS': 6.9, 'T': .4, 'I': .1, 'P': .15, 'ARM': .012, 'DO': 1.5},
            20: {'S': 1, 'A': .8, 'AP': .5, 'CR': 2.7, 'HR': 2.1, 'EX': 4.2, 'HA': 1.1, 'DPS': 5.5, 'T': .35, 'I': .1, 'P': .15, 'ARM': .006, 'DO': 1.5},
            30: {'S': 1, 'A': .86, 'AP': .5, 'CR': 4.3, 'HR': 2.8, 'EX': 5.2, 'HA': 1.4, 'DPS': 4.5, 'T': .3, 'I': .1, 'P': .15, 'ARM': .005, 'DO': 2},
            40: {'S': 1, 'A': .98, 'AP': .5, 'CR': 7, 'HR': 3.7, 'EX': 6.9, 'HA': 2, 'DPS': 4.2, 'T': .3, 'I': .1, 'P': .15, 'ARM': .005, 'DO': 2.5},
            50: {'S': 1, 'A': .99, 'AP': .46, 'CR': 8.9, 'HR': 4.5, 'EX': 8.9, 'HA': 1.9, 'DPS': 3.7, 'T': .3, 'I': .1, 'P': .12, 'ARM': .005, 'DO': 3},
            57: {'S': 1, 'A': 1, 'AP': .45, 'CR': 10.8, 'HR': 5.2, 'EX': 9.9, 'HA': 2.6, 'DPS': 3.6, 'T': .3, 'I': .1, 'P': .12, 'ARM': .005, 'DO': 3.3},
            59: {'S': 1, 'A': 1.03, 'AP': .45, 'CR': 11.4, 'HR': 1, 'EX': 10.4, 'HA': 2.9, 'DPS': 3.6, 'T': .3, 'I': .1, 'P': .12, 'ARM': .005, 'DO': 3.4},
            60: {'S': 1, 'A': 1.04, 'AP': .45, 'CR': 11.6, 'HR': 1, 'EX': 10.6, 'HA': 3, 'DPS': 3.6, 'T': .3, 'I': .1, 'P': .12, 'ARM': .005, 'DO': 3.5}},
    'bear': {30: {'T': 1, 'S': .27, 'A': .26, 'AP': .137, 'CR': 1.5, 'HR': 1.6, 'EX': 3.1, 'HA': .75, 'DPS': 1.35, 'ARM': .054, 'DO': 1.4, 'DE': .33},
             40: {'T': 1, 'S': .32, 'A': .43, 'AP': .16, 'CR': 2.6, 'HR': 2.7, 'EX': 4.7, 'HA': .95, 'DPS': 1.6, 'ARM': .09, 'DO': 3, 'DE': .6},
             50: {'T': 1, 'S': .31, 'A': .49, 'AP': .155, 'CR': 3.6, 'HR': 3.7, 'EX': 6.8, 'HA': 1.5, 'DPS': 1.6, 'ARM': .097, 'DO': 4.2, 'DE': .77},
             60: {'T': 1, 'S': .34, 'A': .57, 'AP': .17, 'CR': 4.7, 'HR': 5, 'EX': 9, 'HA': 1.6, 'DPS': 1.75, 'ARM': .115, 'DO': 5.7, 'DE': 1}},
}
# How much more damage (or healing) one point of the main stat gives, in percent, by level. From the same simulations.
PER_POINT = {'enh': {30: .20, 35: .155, 40: .121, 45: .102, 50: .087, 55: .08, 60: .064}, 'resto': {30: .222, 40: .134, 50: .092, 60: .062},
             'aff': {10: .62, 15: .61, 20: .39, 30: .28, 45: .19, 46: .40, 50: .32, 60: .20}, 'demo': {30: .33, 40: .31, 50: .21, 60: .15},
             'cat': {10: .69, 14: .59, 19: .45, 20: .37, 24: .35, 30: .227, 35: .191, 40: .154, 50: .122, 60: .089}, 'bear': {30: .4, 40: .234, 50: .171, 60: .122}}


def weights(spec, lvl):
    """The weights for a spec at a level, worked out between the levels measured."""
    t = WEIGHTS[spec]
    ks = sorted(t)
    a, b = max([k for k in ks if k <= lvl] or ks[:1]), min([k for k in ks if k >= lvl] or ks[-1:])
    f = (lvl - a) / (b - a) if b > a else 0
    return {k: t[a].get(k, 0) * (1 - f) + t[b].get(k, 0) * f for k in {**t[a], **t[b]}}


def score(stats, w):
    """What a set of stats is worth with these weights, in points of the spec's main stat."""
    return sum(v * w.get(k, 0) for k, v in stats.items())
