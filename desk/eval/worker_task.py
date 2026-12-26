"""A BrowserGym smoke task. Import once to register browsergym/skydive_worker.deadlines."""
from browsergym.core.registration import register_task
from browsergym.core.task import AbstractBrowserTask

URL = 'https://octer-ai.github.io/skydive_worker/desk/?check=1'
ID = 'skydive_worker.deadlines'
GOAL = (
    'Work only in the practice desk. Click “Move Mia’s deadline” first. '
    'In each chat, reply to the latest pending request exactly once. '
    'The entire reply must be the full English weekday for that request, with no punctuation. '
    'Check off both original tasks. In Trial memory save exactly this sentence including the period: '
    'Check each chat for the latest date.'
)


def result(state, mask):
    if state not in ('running', 'pass', 'retry') or len(mask or '') != 5 or set(mask) - set('01'):
        raise ValueError('Missing or incompatible desk signal')
    if (state == 'pass') != (mask == '11111'):
        raise ValueError('Inconsistent desk signal')
    return float(state == 'pass'), state != 'running', '', {'checks': mask, 'state': state}


class DeadlineTask(AbstractBrowserTask):
    @classmethod
    def get_task_id(cls):
        return ID

    def __init__(self, seed):
        super().__init__(seed)
        self.viewport = {'width': 1280, 'height': 820}

    def setup(self, page):
        page.goto(URL, wait_until='domcontentloaded', timeout=30000)
        page.locator('#start').click()
        page.locator('#score[data-flags]').wait_for(state='visible', timeout=95000)
        page.locator('#stage').wait_for(state='visible')
        page.frame_locator('iframe').locator('#rooms .room').first.wait_for(state='visible')
        return GOAL, {'version': 1}

    def validate(self, page, chat_messages):
        if page.url != URL:
            return 0., True, '', {'state': 'left_practice'}
        score = page.locator('#score')
        # Read just the five booleans and status. Never export messages or memory.
        state = score.get_attribute('data-state')
        mask = score.get_attribute('data-flags')
        if score.get_attribute('data-state') != state:
            return 0., False, '', {'state': 'updating'}
        return result(state, mask)


register_task(ID, DeadlineTask, max_episode_steps=60)
