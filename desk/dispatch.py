"""Two fictional badge orders with staggered deadlines. Uses the offline kit only."""
from random import Random
from time import monotonic


class Dispatch:
    def __init__(self, session, seed=1, clock=monotonic):
        self.session, self.clock, self.tr = session, clock, session.tr
        self.start = None
        self.end = ''
        rng = Random(seed)
        people = [('Mia', 'om_a'), ('Ben', 'om_b')]
        rng.shuffle(people)
        target = rng.randrange(2)
        self.orders = {}
        with session.desk.db() as db:
            for i, ((name, old), count) in enumerate(zip(people, rng.sample(range(3, 10), 2))):
                size = rng.choice([6, 8, 10, 12])
                final = count*size - rng.randrange(size)
                initial = final-size if i == target else final
                opens = rng.randint(6, 10) + 40*i
                closes = 42 + 45*i
                row = dict(name=name, old=old, mid='om_final_'+name, opens=opens,
                           closes=closes, size=size, initial=initial, final=final,
                           released=False, sent=False)
                self.orders['oc_'+name] = row
                text = self.tr(
                    f'Estimate only · {initial} badges. {size} per pack. Wait for FINAL. Quote that message with just the minimum whole packs before {closes}s.',
                    f'预估 {initial} 枚胸牌，每包 {size} 枚。请等「定稿」后，引用定稿消息，只回最少整包数，须在第 {closes} 秒前回复。')
                db.execute('UPDATE messages SET text=?,notice=\'\',handled=1 WHERE mid=?', (text, old))
                task = name + self.tr(f' · Badge packs before {closes}s', f' · 第 {closes} 秒前确认胸牌包数')
                db.execute('UPDATE journal_tasks SET body=? WHERE source_mid=?', (task, old))

    def advance(self):
        now = self.clock()
        if self.start is None:
            self.start = now
        age = now - self.start
        for row in self.orders.values():
            if self.end or row['sent']:
                continue
            name, n, size = row['name'], row['final'], row['size']
            if age >= row['closes']:
                self.end = self.tr(f'{name} · Cutoff missed', f'{name} · 已超时')
                break
            if age >= row['opens'] and not row['released']:
                self.session.inject(name, row['mid'], self.tr(
                    f'FINAL · {n} badges, {size} per pack. Quote this with the minimum number of packs. Digits only.',
                    f'定稿 · {n} 枚胸牌，每包 {size} 枚。请引用这条，回复最少需要几包，只写数字。'))
                with self.session.desk.db() as db:
                    db.execute('UPDATE journal_tasks SET source_mid=? WHERE source_mid=?', (row['mid'], row['old']))
                row['released'] = True
        return age

    def handle(self, req):
        from workbench import Feedback
        op = req['op']
        if op == 'revise':
            raise Feedback(self.tr('Wait for FINAL.', '请等待定稿。'))
        age = self.advance() if self.start is not None or op == 'state' else 0
        if op == 'send' and self.end:
            raise Feedback(self.end)
        result = self.session.handle(req)
        if op == 'send':
            row = self.orders[req['chat']]
            expected = (row['final']+row['size']-1)//row['size']
            if row['sent']:
                self.end = self.tr('Duplicate reply', '重复回复')
            elif not row['released']:
                self.end = self.tr('Sent before FINAL', '定稿前已发送')
            elif row['mid'] != req.get('mid'):
                self.end = self.tr('Quote the FINAL message', '未引用定稿消息')
            elif req['text'].strip() != str(expected):
                self.end = self.tr(f'Expected {expected} packs', f'应回复 {expected} 包')
            else:
                row['sent'] = True
                if all(x['sent'] for x in self.orders.values()):
                    self.end = self.tr('Both orders correct', '两单均正确')
        if op == 'state':
            status = []
            for row in self.orders.values():
                value = '✓' if row['sent'] else str(row['closes'])+'s'
                status.append(row['name']+' '+value)
            done = sum(row['sent'] for row in self.orders.values())
            label = f'{done}/2 · '+(self.end or f'{int(age)}s  /  '+'  ·  '.join(status))
            result['dispatch'] = dict(label=label, ended=bool(self.end), passed=done==2)
        return result
