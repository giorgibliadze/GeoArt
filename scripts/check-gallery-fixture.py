"""Temporarily test all JSON galleries. Stock fixtures are NEVER company work.
Always restore supplied data/assets and rebuild a clean production version.
"""
import json
import shutil
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent.parent
services = ['construction', 'structural-design', 'architecture', 'documentation']
files = [root / 'data/projects' / (service + '.json') for service in services]
originals = {path: path.read_bytes() for path in files}
created = []
try:
    for service, path in zip(services, files):
        slug = 'gallery-test-fixture'
        directory = root / 'public/projects' / service / slug
        if directory.exists():
            raise RuntimeError('Refusing to overwrite existing project directory: ' + str(directory))
        directory.mkdir(parents=True)
        created.append(directory)
        shutil.copyfile(root / 'public/images/architecture.jpg', directory / 'cover.jpg')
        shutil.copyfile(root / 'public/images/structure.jpg', directory / 'detail.jpg')
        prefix = '/projects/' + service + '/' + slug + '/'
        fixture = {
            'isDemo': False, 'slug': slug, 'title': 'სატესტო ილუსტრაცია — ' + service,
            'shortDescription': 'მხოლოდ ავტომატური შემოწმებისთვის განკუთვნილი ჩანაწერი; კომპანიის ნამუშევარს არ წარმოადგენს.',
            'coverImage': {'src': prefix + 'cover.jpg', 'alt': 'სახლის სატესტო საილუსტრაციო ფოტო'},
            'images': [] if service == 'documentation' else [{'src': prefix + 'detail.jpg', 'alt': 'შენობების სატესტო საილუსტრაციო ფოტო'}],
        }
        data = json.loads(originals[path])
        data.append(fixture)
        if service == 'construction':
            data.append({**fixture, 'slug': 'gallery-test-second', 'title': 'მეორე სატესტო ჩანაწერი',
                         'coverImage': {'src': '/projects/construction/gallery-test-second/cover.jpg', 'alt': fixture['coverImage']['alt']}, 'images': []})
            second = directory.parent / 'gallery-test-second'
            if second.exists():
                raise RuntimeError('Refusing to overwrite ' + str(second))
            second.mkdir()
            created.append(second)
            shutil.copyfile(root / 'public/images/architecture.jpg', second / 'cover.jpg')
        for item in data:
            if 'translations' not in item:
                text = {'title': item.pop('title'), 'shortDescription': item.pop('shortDescription'),
                        'coverImageAlt': item['coverImage'].pop('alt'),
                        'imageAlts': [image.pop('alt') for image in item['images']]}
                item['translations'] = {locale: text.copy() for locale in ['ka', 'en', 'ru']}
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    subprocess.run(['npm', 'run', 'build'], cwd=root, check=True)
    subprocess.run(['npx', 'playwright', 'test'], cwd=root, check=True)
finally:
    for path, content in originals.items():
        path.write_bytes(content)
    for directory in created:
        shutil.rmtree(directory)
    subprocess.run(['npm', 'run', 'build'], cwd=root, check=True)
