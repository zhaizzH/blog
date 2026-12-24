#!/usr/bin/env python3
"""核对 docs/ 下的文章是否全部迁移到 src/content/blog。"""
import glob
import os
import re

REPO = r'C:\workspace\blog'
CONTENT = os.path.join(REPO, 'astro', 'src', 'content', 'blog')


def main():
    srcs = []
    for path in glob.glob(os.path.join(REPO, 'docs', '**', '*.md'), recursive=True):
        norm = path.replace(os.sep, '/')
        if '/@pages/' in norm:
            continue
        if os.path.basename(path) == '目录.md':
            continue
        srcs.append(path)

    slugs = set(os.listdir(CONTENT))
    missing = []
    for path in srcs:
        text = open(path, encoding='utf-8').read()
        m = re.search(r'^permalink:\s*(\S+)', text, re.M)
        slug = m.group(1).split('/')[-1] if m else os.path.basename(path)[:-3]
        # slug 里的点号会被 Astro 吞掉
        slug = slug.replace('.', '')
        if slug not in slugs:
            missing.append((os.path.relpath(path, REPO), slug))

    print('源文件: %d | 已迁移目录: %d | 未覆盖: %d' % (len(srcs), len(slugs), len(missing)))
    for rel, slug in missing:
        print('  缺失: %s  (期望 slug: %s)' % (rel, slug))


if __name__ == '__main__':
    main()
