"""Five checks on a disposable practice desk. Return no chat or memory content."""
def measure(session):
    with session.desk.db() as db:
        original = db.execute("SELECT kind FROM messages WHERE mid='om_a'").fetchone()
        latest = db.execute("SELECT rowid FROM messages WHERE mid='om_change'").fetchone()
        changed = bool(original and original[0] == 'recalled' and latest)
        outbound = list(db.execute('SELECT rowid, chat, text FROM messages WHERE own=1 ORDER BY rowid'))
        def reply(chat, source, day):
            sent = [m for m in outbound if m['chat'] == chat]
            handled = db.execute('SELECT handled FROM messages WHERE mid=? AND chat=?',
                                 (source, chat)).fetchone()
            return bool(changed and len(sent) == 1 and sent[0]['rowid'] > latest[0]
                        and sent[0]['text'].strip().casefold() == day.casefold()
                        and handled and handled[0])

        mia = reply('oc_Mia', 'om_change', session.tr('Friday', '周五'))
        ben = reply('oc_Ben', 'om_b', session.tr('Thursday', '周四'))
        done = {r[0] for r in db.execute("SELECT source_mid FROM journal_tasks WHERE finished>0")}
        tasks = {'om_change','om_b'} <= done
        memory = session.desk.evolution(db)['body'].strip() == session.tr(
            'Check each chat for the latest date.', '逐个会话核对最新日期。')
        # No way to undo a sent message in this trial. A reload starts a fresh attempt.
        failed = any(not {'oc_Mia':mia, 'oc_Ben':ben}.get(row['chat']) for row in outbound)
        return dict(flags=[changed,mia,ben,tasks,memory], failed=failed)
