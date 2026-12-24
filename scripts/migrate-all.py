#!/usr/bin/env python3
"""VitePress(teek) Markdown -> astro-theme-pure MDX 全量转换

处理 VitePress -> MDX 的语法冲突：
  1. 图片 alt 里的 {GUID}     -> 去掉花括号
  2. 正文裸花括号 {..}        -> 反斜杠转义
  3. 自动链接 <http://x>      -> [url](url)
  4. 裸泛型 <User>            -> 行内代码
  5. 残留裸 <                 -> &lt;（合法 HTML 标签保留）
  6. :::info 容器块           -> <Aside type>
  7. 正文重复 H1              -> 删除
  8. 站内 /study/ /guide/ 链接 -> /blog/
"""
import os
import re
import glob
import json
import shutil

SRC_ROOTS = ['docs/01.学习', 'docs/02.指南']
OUT = r'C:\Users\zzz\AppData\Local\Temp\fulltest'
SKIP_NAMES = {'目录.md'}

TYPE_MAP = {
    'info': 'note', 'note': 'note', 'tip': 'tip',
    'warning': 'caution', 'caution': 'caution',
    'danger': 'danger', 'details': 'note',
}
LABELS = {
    'info': '信息', 'note': '信息', 'tip': '提示',
    'warning': '警告', 'caution': '警告',
    'danger': '危险', 'details': '详细信息',
}

TAG_RE = re.compile(r'[a-zA-Z][a-zA-Z0-9-]*(\s|>|/>)')
AUTOLINK_RE = re.compile(r'<(https?://[^> ]+)>')
GENERIC_RE = re.compile(r'<([A-Z][A-Za-z0-9]*)>')
LONE_LT_RE = re.compile(r'(?<!\\)<')
ALT_BRACE_RE = re.compile(r'(!\[)\{([^}]*)\}')
INTERNAL_LINK_RE = re.compile(r'\]\(/(study|guide)/([^)#]*)\)')


def parse_fm(raw):
    m = re.match(r'^---\r?\n(.*?)\r?\n---\r?\n?', raw, re.S)
    if not m:
        return {}, raw
    data, key = {}, None
    for line in m.group(1).split('\n'):
        if not line.strip():
            continue
        item = re.match(r'^\s+-\s+(.*)$', line)
        if item and key:
            if not isinstance(data.get(key), list):
                data[key] = []
            data[key].append(item.group(1).strip())
            continue
        kv = re.match(r'^([A-Za-z_][\w-]*):\s*(.*)$', line)
        if kv:
            key = kv[1]
            val = kv[2].strip()
            data[key] = [] if val == '' else val
    return data, raw[m.end():]


def derive_description(body, title):
    in_fence = False
    for line in body.split('\n'):
        t = line.strip()
        if t.startswith('```'):
            in_fence = not in_fence
            continue
        if in_fence or not t:
            continue
        if t[0] in '#<:' or t.startswith('![') or t[0] in '-*|>':
            continue
        out = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', t)
        out = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', out)
        out = re.sub(r'`([^`]*)`', r'\1', out)
        out = re.sub(r'\*\*([^*]*)\*\*', r'\1', out).replace('*', '')
        out = re.sub(r'\s+', ' ', out).strip()
        if len(out) < 10:
            continue
        return out[:157] + '...' if len(out) > 160 else out
    return title[:160]


def escape_lone_lt(seg):
    """把纯文本里的裸 < 转成 &lt;，合法 HTML 标签（如 <br/>）保留。"""
    positions = []
    for m in LONE_LT_RE.finditer(seg):
        if TAG_RE.match(seg, m.end()):
            continue
        positions.append((m.start(), m.end()))
    for st, en in reversed(positions):
        seg = seg[:st] + '&lt;' + seg[en:]
    return seg


def fix_mdx_syntax(body):
    out_lines = []
    in_fence = False
    for line in body.split('\n'):
        if line.strip().startswith('```'):
            in_fence = not in_fence
            out_lines.append(line)
            continue
        if in_fence:
            out_lines.append(line)
            continue

        line = ALT_BRACE_RE.sub(r'\1', line)
        line = AUTOLINK_RE.sub(lambda m: '[' + m.group(1) + '](' + m.group(1) + ')', line)

        # 行内代码内不动，其余片段处理
        parts = re.split(r'(`[^`]*`)', line)
        for i in range(0, len(parts), 2):
            seg = parts[i]
            if '{' in seg or '}' in seg:
                seg = seg.replace('{', '\\{').replace('}', '\\}')
            seg = GENERIC_RE.sub(lambda m: '`' + m.group(0) + '`', seg)
            seg = escape_lone_lt(seg)
            parts[i] = seg
        out_lines.append(''.join(parts))
    return '\n'.join(out_lines)


def convert_containers(body):
    out, in_fence, stack = [], False, []
    for line in body.split('\n'):
        t = line.strip()
        if t.startswith('```'):
            in_fence = not in_fence
        if not in_fence:
            opened = re.match(r'^:::\s*([a-zA-Z]+)\s*(.*)$', t)
            closed = re.match(r'^:::\s*$', t)
            if opened:
                kind = opened.group(1).lower()
                custom = opened.group(2).strip()
                out += ['', '<Aside type="%s" title="%s">' % (
                    TYPE_MAP.get(kind, 'note'), custom or LABELS.get(kind, kind)), '']
                stack.append(kind)
                continue
            if closed and stack:
                stack.pop()
                out += ['', '</Aside>', '']
                continue
        out.append(line)
    return '\n'.join(out)


def strip_leading_h1(body):
    lines = body.split('\n')
    i = 0
    while i < len(lines) and not lines[i].strip():
        i += 1
    if i < len(lines) and re.match(r'^#\s+', lines[i]):
        lines.pop(i)
        return '\n'.join(lines).lstrip('\n')
    return body


def collect_files():
    files = []
    for root in SRC_ROOTS:
        for p in glob.glob(root + '/**/*.md', recursive=True):
            if os.path.basename(p) in SKIP_NAMES:
                continue
            files.append(p)
    return files


def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)

    files = collect_files()
    slugs = {}

    for path in files:
        raw = open(path, encoding='utf-8').read()
        data, body = parse_fm(raw)
        title = data.get('title', 'Untitled')
        permalink = data.get('permalink', '')
        slug = permalink.split('/')[-1] if permalink else os.path.basename(path)[:-3]

        tags = data.get('tags')
        if not isinstance(tags, list):
            tags = [tags] if tags else []

        body = strip_leading_h1(body)
        body = fix_mdx_syntax(body)
        body = convert_containers(body)
        body = INTERNAL_LINK_RE.sub(lambda m: '](/blog/' + m.group(2) + ')', body)

        if '<Aside' in body:
            body = "import { Aside } from 'astro-pure/user'\n\n" + body

        fm = [
            '---',
            'title: ' + json.dumps(title, ensure_ascii=False),
            'description: ' + json.dumps(derive_description(body, title), ensure_ascii=False),
            'publishDate: ' + str(data.get('date', '2026-01-01')),
        ]
        if tags:
            fm.append('tags:')
            fm += ['  - ' + json.dumps(t, ensure_ascii=False) for t in tags]
        else:
            fm.append('tags: []')
        fm.append('---')

        target = os.path.join(OUT, slug)
        os.makedirs(target, exist_ok=True)
        content = '\n'.join(fm) + '\n\n' + body.strip() + '\n'
        open(os.path.join(target, 'index.mdx'), 'w', encoding='utf-8').write(content)

        if permalink:
            slugs[permalink] = slug

    print('生成 %d 篇 -> %s' % (len(files), OUT))


if __name__ == '__main__':
    main()
