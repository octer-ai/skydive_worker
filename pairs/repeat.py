# skydive_worker #23 | one chat after restart
# Message A was answered before restart.
seen = {"A": "Any update?"}
pending = []
events = [("A", "Any update?"), ("B", "Any update?")]

for mid, text in events:
    if mid in seen:
        continue
    seen[mid] = text
    pending.append(mid)

print("Still waiting:", pending)
