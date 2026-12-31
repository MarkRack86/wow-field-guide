"""Market refresh for the WoW Forever Field Guide, run by GitHub Actions (tools/ci_refresh.py) at five to every hour.
Reads the Normal-ruleset Horde Auction House (EU) and the characters from Blizzard's API and writes JSON files:
prices.json, book.json (what the cheapest 100 and 500 cost), gear.json (prices of the Build tab's gear), char.json,
alts/<name>.json and auctions.json (the tracked commodity listings, for sell speed: see pair).
usage: refresh.py <out_dir> [char.json]
env: BNET_ID and BNET_SECRET
"""
import json, os, subprocess, sys, time, datetime
from email.utils import format_datetime, parsedate_to_datetime
from zoneinfo import ZoneInfo

# The items whose prices are read: what both characters gather, make, eat and drink, and what the Trader watches.
# market.js's NAMES has their names; add an item to both.
ITEMS = [
    2447, 765, 2449, 785, 2450, 2452, 3820, 2453, 3355, 3369, 3356, 3357, 3818, 3821, 3358, 3819, 4625, 8831, 8836, 8838, 8839, 8845, 8846, 13464,
    13463, 13465, 13466, 13467, 13468, 8153, 3371, 3372, 8925, 18256, 2678, 2692, 3713, 2320, 2321, 4291, 4289, 2880, 3466, 730, 6359, 6358, 6370,
    6371, 13422, 13423, 6522, 247754, 247755, 5997, 2455, 2458, 3383, 3385, 6373, 3827, 3825, 8951, 6052, 6149, 9154, 13443, 13445, 9264, 250943,
    2457, 2459, 3390, 13444, 2454, 3382, 4596, 247239, 2456, 1251, 2581, 3530, 3531, 6450, 6451, 8544, 8545, 14529, 14530, 118, 858, 929, 1710, 3928,
    13446, 2589, 2592, 4306, 4338, 14047, 2934, 2318, 783, 2319, 4232, 4234, 4231, 4233, 4236, 2304, 2313, 2996, 2997, 4305, 4339, 4238, 2770, 2771,
    2775, 2772, 2776, 3858, 2835, 2836, 2840, 3576, 2841, 2842, 3575, 3577, 3859, 3860, 2862, 4357, 4359, 4361, 4363, 4364, 4371, 4375, 4382, 10558,
    4387, 10559, 10560, 10561, 10940, 11083, 11137, 10938, 10939, 10998, 11082, 11135, 10978, 11084, 11138, 11139, 11177, 11178, 248682, 248683,
    248684, 248685, 248702, 248703, 248704, 248686, 248687, 248688, 248689, 248705, 248706, 248707, 248690, 248691, 248692, 248693, 248694, 248708,
    248709, 248710, 769, 818, 1206, 1210, 2325, 2604, 2605, 2673, 2838, 3470, 3478, 3486, 4246, 4304, 4340, 4377, 4470, 4603, 5051, 5500, 5504, 6037,
    6217, 6261, 6338, 6362, 7067, 7071, 7075, 7076, 7910, 7912, 7966, 7971, 7972, 8170, 8343, 8365, 10505, 11128, 11144, 11176, 12359, 12365, 12644,
    13760, 13926, 14048, 14256, 14341, 14342, 14343, 14344, 16203, 16204, 16206, 18255, 247786, 249726, 251291, 249399, 249424, 249274, 248821,
    248822, 248823, 268415, 268416, 268417, 268418, 1288, 2553, 2555, 3384, 3386, 3387, 3388, 3389, 3391, 3393, 3394, 3395, 3396, 3823, 3824, 3826,
    3828, 3829, 3830, 3831, 3832, 4342, 4623, 4624, 5631, 5633, 5634, 5635, 5637, 5640, 5642, 5643, 5996, 6048, 6050, 6051, 6211, 6372, 6662, 6663,
    7068, 7069, 7070, 7078, 7080, 7082, 8827, 8949, 8956, 9030, 9036, 9088, 9144, 9155, 9172, 9179, 9187, 9197, 9206, 9210, 9224, 9233, 9262, 9293,
    9294, 9295, 9296, 9297, 9298, 9301, 9303, 10286, 10592, 12190, 12803, 12804, 13442, 13447, 13452, 13453, 13454, 13456, 13457, 13458, 13459, 13460,
    13461, 13462, 13476, 13477, 13478, 13479, 13481, 13491, 13492, 13493, 13494, 13495, 13496, 13497, 13499, 13500, 13506, 13510, 13511, 13512, 13513,
    13518, 13519, 13520, 13521, 13522, 17708, 17709, 18253, 18257, 18294, 19931, 19943, 20002, 20004, 20007, 20008, 21546, 21547, 246948, 247240,
    247241, 247242, 249409, 249430, 249431, 250327, 250328, 250329, 250330, 250331, 250332, 250333, 250334, 250335, 250336, 250337, 250338, 250339,
    250340, 250341, 250342, 250343, 250344, 250345, 250346, 250347, 250348, 250349, 250350, 250351, 250353, 250354, 250363, 250366, 250368, 250370,
    250375, 250380, 250382, 250385, 250389, 250932, 250933, 250934, 250935, 250936, 250937, 250938, 250939, 250940, 250941, 250942, 250944, 250945,
    250946, 250947, 250948, 250949, 250950, 250951, 250953, 250954, 250955, 250976, 250977, 250980, 250982, 250983, 250986, 250988, 250989, 250992,
    255723, 255725, 255729, 273085, 274273, 274274, 274275, 274276, 279956, 279970, 9061, 9260, 10644, 814, 1529, 2324, 2569, 2570, 2572, 2575, 2576,
    2577, 2578, 2579, 2580, 2582, 2583, 2585, 2587, 2598, 2601, 3182, 3864, 4240, 4241, 4245, 4292, 4307, 4308, 4309, 4310, 4311, 4312, 4313, 4315,
    4316, 4317, 4319, 4320, 4321, 4322, 4323, 4324, 4325, 4326, 4327, 4328, 4329, 4330, 4331, 4332, 4333, 4334, 4335, 4336, 4337, 4341, 4343, 4344,
    4345, 4346, 4347, 4348, 4349, 4350, 4351, 4352, 4353, 4354, 4355, 4356, 4589, 5498, 5542, 5762, 5763, 5764, 5765, 5766, 5770, 5771, 5772, 5773,
    5774, 5775, 6238, 6239, 6240, 6241, 6242, 6260, 6263, 6264, 6270, 6271, 6272, 6274, 6275, 6384, 6385, 6390, 6391, 6786, 6787, 6795, 7046, 7047,
    7048, 7049, 7050, 7052, 7053, 7055, 7056, 7057, 7059, 7060, 7061, 7062, 7063, 7064, 7065, 7072, 7077, 7079, 7084, 7085, 7086, 7090, 7091, 7092,
    9999, 10001, 10002, 10003, 10004, 10007, 10008, 10009, 10010, 10011, 10018, 10019, 10021, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030,
    10031, 10032, 10033, 10034, 10035, 10036, 10038, 10039, 10040, 10041, 10042, 10044, 10045, 10046, 10047, 10048, 10050, 10051, 10052, 10053, 10054,
    10055, 10285, 10290, 10300, 10301, 10302, 10311, 10312, 10314, 10315, 10316, 10317, 10318, 10320, 10321, 10323, 10325, 10326, 10463, 11040, 11134,
    11174, 11287, 11289, 11291, 12360, 12364, 12655, 12662, 12800, 12808, 12809, 12810, 13856, 13857, 13858, 13860, 13863, 13864, 13865, 13866, 13867,
    13868, 13869, 13870, 13871, 14042, 14043, 14044, 14045, 14046, 14100, 14101, 14103, 14104, 14106, 14107, 14108, 14111, 14112, 14128, 14130, 14132,
    14134, 14136, 14137, 14138, 14139, 14140, 14141, 14142, 14143, 14144, 14146, 14155, 14156, 14227, 14466, 14467, 14468, 14470, 14471, 14473, 14474,
    14476, 14477, 14478, 14479, 14480, 14482, 14484, 14485, 14489, 14490, 14491, 14492, 14494, 14495, 14496, 14497, 14498, 14499, 14500, 14501, 14504,
    14505, 14506, 14507, 14508, 14509, 14510, 14511, 16202, 16979, 16980, 17010, 17011, 17012, 17034, 17035, 17723, 17724, 18263, 18405, 18407, 18408,
    18409, 18413, 18486, 19047, 19050, 19056, 19059, 19156, 19165, 19682, 19683, 19684, 19726, 20520, 20537, 20538, 20539, 20744, 20745, 20746, 20748,
    20749, 20750, 20752, 20753, 20758, 21154, 21340, 21341, 21342, 21358, 21542, 22246, 22248, 22249, 22251, 22252, 22307, 22652, 22654, 22655, 22658,
    22660, 22682, 22756, 22757, 22758, 34085, 34087, 210781, 215366, 215369, 217287, 247789, 249144, 249232, 249234, 249427, 249428, 249429, 253664,
    253665, 253667, 253668, 253973, 253999, 254000, 254013, 254014, 254015, 254016, 254017, 254018, 254019, 254020, 254021, 254022, 254033, 254034,
    254035, 254073, 254074, 254075, 254076, 254077, 254078, 254079, 254093, 254094, 254119, 254120, 254121, 254122, 254123, 254125, 254126, 254131,
    254132, 254133, 254137, 254138, 254139, 254140, 254681, 254684, 254685, 254686, 275604, 275605, 275606, 275607, 275608, 275609, 277010, 277011,
    277012, 277013, 277014, 277015, 277034, 277035, 277036, 277037, 277038, 277039, 277046, 277047, 277054, 277055, 954, 955, 1181, 1477, 1712, 2289,
    2290, 2683, 2685, 3012, 3220, 3726, 4419, 4424, 4425, 4426, 4592, 5095, 5480, 6887, 8364, 10306, 10308, 10309, 10310, 12210, 12820, 13931, 13932,
    13933, 13935, 21072, 21217, 249866, 249867, 249868, 249869, 249870, 250073, 250074, 250075, 250076, 250077, 274971, 274976, 2584, 2568, 7051,
    7058, 9998, 15802, 6796, 10056, 4318, 4314, 7026, 18258, 11288, 20747,
]
# Wearable items whose prices the Build tab shows. tools/build_gear.py writes the list.
GEAR = set(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools', 'gear_items.json'), encoding='utf-8')))
RULESET, DEFAULT_HOUSE, API = 2, 114, 'https://eu.api.blizzard.com'
# Sell speed compares two runs' snapshots taken 30 minutes to 3 hours apart (the page ignores longer samples).
PAIR_MINUTES = (30, 180)
# Equipment slots the Build tab scores, as Blizzard names them (rings and trinkets have a _1 and a _2)
SLOTS = {'HEAD', 'NECK', 'SHOULDER', 'BACK', 'CHEST', 'WRIST', 'HANDS', 'WAIST', 'LEGS', 'FEET', 'FINGER', 'TRINKET',
         'MAIN_HAND', 'OFF_HAND', 'RANGED'}
STAT_CODE = {'STRENGTH': 'S', 'AGILITY': 'A', 'STAMINA': 'T', 'INTELLECT': 'I', 'SPIRIT': 'P', 'ATTACK_POWER': 'AP',
             'SPELL_POWER': 'SP', 'SPELL_DAMAGE_DONE': 'SP', 'SPELL_HEALING_DONE': 'H', 'CRIT_RATING': 'CR', 'HIT_RATING': 'HR',
             'HASTE_RATING': 'HA', 'MANA_REGENERATION': 'MP', 'EXTRA_ARMOR': 'ARM', 'BONUS_STAT_FROST_DAMAGE_DONE': 'SR', 'BONUS_STAT_FIRE_DAMAGE_DONE': 'SF',
             'BONUS_STAT_NATURE_DAMAGE_DONE': 'SN', 'BONUS_STAT_SHADOW_DAMAGE_DONE': 'SS', 'BONUS_STAT_ARCANE_DAMAGE_DONE': 'SA',
             'BONUS_STAT_HOLY_DAMAGE_DONE': 'SH', 'DODGE_RATING': 'DO', 'EXPERTISE_RATING': 'EX', 'DEFENSE_SKILL_RATING': 'DE', 'DEFENSE_RATING': 'DE', 'DEFENSE': 'DE'}
# Rating points to 1%, at every level, from Blizzard's own rating table (Fletcher's Gloves' 14 crit rating is 1%).
RATING = {'CR': 14, 'HR': 10, 'HA': 10, 'DO': 12, 'EX': 10}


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

def snap_time(lm):
    """A Last-Modified header as a UTC time like 2026-12-31T14:15:49Z, or None."""
    try:
        return parsedate_to_datetime(lm).astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if lm else None
    except (TypeError, ValueError):
        return None

def peek(tok, since=None):
    """When Blizzard took its newest Auction House snapshot, or None if it won't say. With since (a time like snap_time's), it only
    asks whether there's a newer one, which costs next to nothing: the answer is since itself when there isn't. (HEAD gives a 404.)"""
    hf = '/tmp/wowf_peek_%d.txt' % os.getpid()
    ask = ['-H', 'If-Modified-Since: ' + format_datetime(datetime.datetime.fromisoformat(since.replace('Z', '+00:00')), usegmt=True)] if since else []
    try:
        code = curl(['-H', 'Authorization: Bearer ' + tok, '-D', hf, '-o', os.devnull, '-w', '%{http_code}'] + ask +
                    [API + '/data/wow/ruleset/%d/auctions/%d/commodities?namespace=dynamic-forever-eu&locale=en_GB' % (RULESET, DEFAULT_HOUSE)], 60)
        return since if code == '304' else snap_time(last_modified(hf)) if code == '200' else None
    except RuntimeError:
        return None
    finally:
        if os.path.exists(hf):
            os.remove(hf)

def utcnow():
    t = os.environ.get('WOWF_NOW')  # tests only: pretend it's this UTC time
    return datetime.datetime.fromisoformat(t.replace('Z', '+00:00')) if t else datetime.datetime.now(datetime.timezone.utc)

def wmedian(rows):
    tot = sum(q for u, q in rows); acc = 0
    for u, q in rows:
        acc += q
        if acc * 2 >= tot:
            return u
    return rows[-1][0]

def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    char = json.load(open(sys.argv[2])) if len(sys.argv) > 2 and os.path.exists(sys.argv[2]) else {}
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
    lm = hdr.get('last-modified')
    snap = snap_time(lm)
    doc = {'d': D, 'at': at, 'src': 'blizzard', 'house': house, 'm': m}
    if snap:
        doc = {'d': D, 'at': at, 'snap': snap, 'src': 'blizzard', 'house': house, 'm': m}  # snap: when Blizzard took it
        json.dump({'lm': lm, 'snap': snap, 'a': dump}, open(out + '/auctions.json', 'w'), separators=(',', ':'))
    json.dump(doc, open(out + '/prices.json', 'w'), separators=(',', ':'))
    nm, sn = (char.get('name') or '').strip(), (char.get('surname') or '').strip()
    json.dump({'d': D, 'at': at, 'b': book}, open(out + '/book.json', 'w'), separators=(',', ':'))
    # today's cheapest price for wearable items, for the Build tab's gear list
    json.dump({'d': D, 'at': at, 'p': {str(k): v for k, v in sorted(gearp.items())}}, open(out + '/gear.json', 'w'), separators=(',', ':'))
    print(json.dumps({'date': D, 'house': house, 'items': len(m), 'of': len(ITEMS)}), flush=True)
    try:
        sync_char(tok, nm, sn, at, out + '/char.json')
    except Exception as e:
        print('Character sync failed: ' + str(e)[:200])
    # Alts (config/char.json "alts"): each to alts/<slug>.json
    for alt in char.get('alts') or []:
        an, asn, slug = (alt.get('name') or '').strip(), (alt.get('surname') or '').strip(), alt_slug(alt)
        if not slug:
            continue
        os.makedirs(out + '/alts', exist_ok=True)
        try:
            sync_char(tok, an, asn, at, out + '/alts/' + slug + '.json')
        except Exception as e:
            print('Character sync failed for %s: %s' % (an, str(e)[:200]))

def alt_slug(alt):
    """The alt's short name for file names and the page: its first name in lower case, letters and digits only."""
    return ''.join(ch for ch in (alt.get('name') or '').lower() if ch.isalnum())[:30]

def sync_char(tok, nm, sn, at, dest):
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
                c['gear'] = worn(eq)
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

def worn(eq):
    """What the character has on: {slot: [[item id, name, {stat: value}], ...]}. The Build tab scores it."""
    out = {}
    for e in eq.get('equipped_items', []) or []:
        slot = ((e.get('slot') or {}).get('type') or '')
        slot = slot[:-2] if slot[-2:] in ('_1', '_2') else slot
        if slot not in SLOTS:
            continue
        wp = e.get('weapon') or {}
        st = item_stats(e.get('stats'), (e.get('armor') or {}).get('value') or 0, (wp.get('dps') or {}).get('value') or 0)
        spd = (wp.get('attack_speed') or {}).get('value')
        if spd and (e.get('inventory_type') or {}).get('type') == 'TWOHWEAPON':
            st['SPD'] = round(spd / 1000 if spd > 100 else spd, 1)
        out.setdefault(slot, []).append([(e.get('item') or {}).get('id'), e.get('name'), st])
    return out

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
    main()
