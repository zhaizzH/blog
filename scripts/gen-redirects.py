#!/usr/bin/env python3
"""从旧站 sitemap 生成「旧文章 URL -> 新站 URL」映射，供 Astro 原生 redirects 使用。

旧站因为 cleanUrls: true 忽略了 permalink，文章真实地址是源文件路径，
例如 /01.学习/02.笔记/01.Git/01.git。
新站地址是 /blog/<permalink 末段>。
"""
import glob
import json
import os
import re
from urllib.parse import unquote

REPO = r'C:\workspace\blog'
SITEMAP = r'C:\Users\zzz\AppData\Local\Temp\old-sitemap.xml'
OUT = r'C:\Users\zzz\AppData\Local\Temp\redirects.json'


def normalize(p):
    return p.replace('\\', '/')


def main():
    xml = open(SITEMAP, encoding='utf-8').read()
    locs = re.findall(r'<loc>([^<]+)</loc>', xml)

    # 源文件 -> permalink
    src_to_perm = {}
    for path in glob.glob(os.path.join(REPO, 'docs/**/*.md'), recursive=True):
        text = open(path, encoding='utf-8').read()
        m = re.search(r'^permalink:\s*(\S+)', text, re.M)
        if m:
            rel = normalize(os.path.relpath(path, REPO))
            src_to_perm[rel] = m.group(1)

    mapping = {}
    missing = []
    for loc in locs:
        old = unquote(loc).replace('https://blog.zhaizz.top', '')
        if '/@pages/' in old or not old:
            continue
        src = normalize('docs' + old + '.md')
        perm = src_to_perm.get(src)
        if not perm:
            missing.append((old, src))
            continue
        mapping[old] = '/blog/' + perm.split('/')[-1]

    bad = [
        (o, n) for o, n in mapping.items()
        if not os.path.isdir(os.path.join(REPO, 'astro/src/content/blog', n.replace('/blog/', '')))
    ]

    print('可映射: %d | 无法映射: %d | 目标缺失: %d' % (len(mapping), len(missing), len(bad)))
    for item in missing[:5]:
        print('  缺失:', item)
    for item in bad[:5]:
        print('  目标无对应文章:', item)

    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(mapping, f, ensure_ascii=False, indent=1)
    print('写入', OUT)
    for k, v in list(mapping.items())[:3]:
        print('  %s -> %s' % (k, v))


if __name__ == '__main__':
    main()
