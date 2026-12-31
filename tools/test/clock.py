#!/usr/bin/env python3
"""Runs the hourly refresh's clock (tools/ci_refresh.py) through pretend days, without Blizzard, git or waiting: does it read every
snapshot soon after it comes out, whatever minute that is, and does each run hand over in time?

Usage: python3 tools/test/clock.py
"""
import datetime
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.argv = ["ci_refresh.py", "--hourly", "--if-stale", "--no-git"]
import ci_refresh as ci  # noqa: E402

os.environ.update(BNET_ID="x", BNET_SECRET="x")
M, H, T0 = datetime.timedelta(minutes=1), datetime.timedelta(hours=1), datetime.datetime(2026, 12, 31, tzinfo=datetime.timezone.utc)
fails = 0


def play(name, snaps, hours=48, delay=1.0, start=5 * M, saved=None, first=None, worst=8, slow=0.3, blind=()):
    """snaps: the times Blizzard takes one. Each can be read `delay` minutes later. blind: (from, to) times Blizzard won't say."""
    global fails
    clock, seen, reads, runs = [T0 + start], saved, [], []
    out = lambda: max((s for s in snaps if s + delay * M <= clock[0]), default=None)

    class RF:
        token = staticmethod(lambda: "t")

        @staticmethod
        def peek(tok, since=None):
            if any(a <= clock[0] < b for a, b in blind):
                return None
            s = out()
            return ci.iso(s) if s else None

    def read(env):
        nonlocal seen
        reads.append((clock[0], out()))
        seen, clock[0] = out() or seen, clock[0] + slow * M
        return True

    said = []
    ci.utcnow, ci.time.sleep = lambda: clock[0], lambda s: clock.__setitem__(0, clock[0] + datetime.timedelta(seconds=s))
    ci.refresh_module, ci.read_once, ci.git = lambda: RF, read, lambda *a, **k: None
    ci.last_snapshot, ci.last_saved = lambda: seen, lambda: reads[-1][0] if reads else first
    ci.github_output, ci.print = lambda k, v: said.append(k), lambda *a, **k: None
    while clock[0] < T0 + hours * H:
        a = clock[0]
        said.clear()
        ci.main()
        runs.append((clock[0] - a) / M)
        clock[0] += .7 * M  # the next run starts
        if "handoff" not in said:
            fails += 1
            print("FAIL", name, "a run ended without handing over")
            break
    end = T0 + hours * H - H
    age = [((min((r for r, s in reads if s == x), default=None) or end + 9 * H) - x) / M for x in snaps if x > T0 + 2 * H and x < end]
    late, extra = [a for a in age if a > worst], len(reads) - len({s for _, s in reads})
    ok = not late and max(runs) < 355
    fails += not ok
    print("%-4s %-58s %d snapshots, read %.0f to %.0f minutes old; %d repeat reads; longest run %.0f minutes%s" % (
        "ok" if ok else "FAIL", name, len(age), min(age), max(age), extra, max(runs), "; late: " + ", ".join("%.0f" % a for a in late[:5]) if late else ""))


every = lambda m, a=-3, b=60: [T0 + h * H + m * M for h in range(a, b)]
print("LAG %d, RETRY %ds, PATIENCE %d" % (ci.LAG_MINUTES, ci.RETRY_SECONDS, ci.PATIENCE_MINUTES))
play("a quarter past, every hour", every(15.8), saved=T0 - 44.2 * M, first=T0 - 5 * M)
play("the first run, with nothing saved", every(15.8))
play("it takes seven minutes to come out", every(15.8), delay=7, worst=9, saved=T0 - 44.2 * M, first=T0 - 5 * M)
play("the minute drifts by five seconds an hour", [T0 + h * H + (15 + h / 12) * M for h in range(-3, 60)], saved=T0 - 45 * M, first=T0 - 5 * M)
# after maintenance the minute moves: earlier, later by a little, later by a lot. One read may be older while it catches up
play("it moves from 15 to 3 past", every(15, b=10) + every(3, 11), worst=17, saved=T0 - 45 * M, first=T0 - 5 * M)
play("it moves from 3 to 15 past", every(3, b=10) + every(15, 11), worst=8, saved=T0 - 57 * M, first=T0 - 5 * M)
play("it moves from 3 to 37 past", every(3, b=10) + every(37, 12), worst=8, saved=T0 - 57 * M, first=T0 - 5 * M)
play("six hours without a snapshot", every(15, b=10) + every(41, 16), worst=8, saved=T0 - 45 * M, first=T0 - 5 * M)
play("two snapshots missing", [s for s in every(15) if s.hour not in (9, 10)], saved=T0 - 45 * M, first=T0 - 5 * M)
play("Blizzard never says", every(15.8), worst=8, blind=[(T0 - H, T0 + 99 * H)], saved=T0 - 44.2 * M, first=T0 - 5 * M)
print("all passed" if not fails else "%d failed" % fails)
sys.exit(1 if fails else 0)
