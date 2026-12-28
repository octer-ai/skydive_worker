"""A fixed practice-only checkpoint. This module only runs in the simulated desk."""
import sqlite3


class Rehearsal:
    def __init__(self, session):
        self.session = session
        if session.desk.cfg.get('bot') != 'ou_demo':
            raise ValueError("Requires a disposable practice session")
        call = session.handle
        thursday = session.tr('Thursday', '周四')
        call(dict(op='revise'))
        call(dict(op='send', chat='oc_Ben', mid='om_b', kind='text',
                  text=thursday, key='b' * 32))
        ben = next(r for r in call(dict(op='journal_list')) if r['source'] == 'om_b')
        call(dict(op='journal_save', task=ben['id'], version=ben['version'],
                  body=ben['body'], done=True))
        self.before = sqlite3.connect(':memory:')
        with session.desk.db() as db:
            db.backup(self.before)
        # Stage a single stale reply after the correction, with zero pending chats.
        call(dict(op='send', chat='oc_Mia', mid='om_change', kind='text',
                  text=thursday, key='a' * 32))

    def restore(self):
        with self.session.desk.db() as db:
            self.before.backup(db)
