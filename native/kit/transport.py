"""Fictional messages only. There is no CLI adapter in this kit."""
import re
import secrets
import time

status = {}
MID = re.compile(r'om_[A-Za-z0-9_-]+')
THREAD = re.compile(r'omt_[A-Za-z0-9_-]+')
CHAT = re.compile(r'oc_[A-Za-z0-9_-]+')
USER = re.compile(r'ou_[A-Za-z0-9_-]+')

class UploadFailed(RuntimeError):
    pass


def log(*args):
    pass


def verify(cfg):
    if cfg.get('bot') != 'ou_demo':
        raise ValueError('Unexpected account')


def reply(mid, key, text, *, chat=None):
    return 'om_practice_'+secrets.token_hex(12)


def is_request(d, cfg):
    """Classify an authorized event using Feishu's structured mention IDs."""
    return d['chat_type'] == 'p2p' or any(
        isinstance(m, dict) and m.get('id') == cfg['bot'] for m in d.get('mentions') or [])


def accept(d, cfg):
    """Allow inbox context without expanding who can assign work."""
    if not isinstance(d, dict) or d.get('type') != 'im.message.receive_v1':
        return False
    if d.get('sender_type') != 'user' or not USER.fullmatch(str(d.get('sender_id', ''))):
        return False
    if not MID.fullmatch(str(d.get('message_id', ''))) or not CHAT.fullmatch(str(d.get('chat_id', ''))):
        return False
    try:
        if not 0 < int(d['create_time']) <= (time.time()+60)*1000:
            return False
    except (KeyError, ValueError, TypeError):
        return False
    trusted = cfg.get('everyone') is True or d['sender_id'] == cfg['owner'] or d['sender_id'] in cfg.get('users', [])
    if d.get('chat_type') == 'p2p':
        return trusted
    if d.get('chat_type') != 'group' or not (trusted or d['chat_id'] in cfg.get('groups', [])):
        return False
    return is_request(d, cfg) or cfg.get('history') is True
