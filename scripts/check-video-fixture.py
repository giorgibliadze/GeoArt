"""Verify supported URLs with temporary sample videos; restore production JSON."""
import json
import subprocess
from pathlib import Path
root = Path(__file__).resolve().parent.parent
source = root / 'data/videos.json'
original = source.read_bytes()
try:
    values = json.loads(original)
    values += [
        {'title': 'სატესტო ვიდეო — სრული ბმული', 'description': 'დროებითი ჩანაწერი პლეერის შესამოწმებლად.', 'youtubeUrl': 'https://www.youtube.com/watch?v=M7lc1UVf-VE'},
        {'title': 'სატესტო ვიდეო — მოკლე ბმული', 'youtubeUrl': 'https://youtu.be/M7lc1UVf-VE'},
        {'title': 'სატესტო ვიდეო — Shorts', 'description': '', 'youtubeUrl': 'https://www.youtube.com/shorts/M7lc1UVf-VE'},
        {'title': 'არასწორი ბმული', 'youtubeUrl': 'https://example.com/watch?v=M7lc1UVf-VE'},
        {'title': 'არასწორი იდენტიფიკატორი', 'youtubeUrl': 'https://youtu.be/bad'},
        None,
    ]
    source.write_text(json.dumps(values, ensure_ascii=False, indent=2)+'\n')
    subprocess.run(['npm','run','build'],cwd=root,check=True)
    subprocess.run(['npx','playwright','test','tests/videos.spec.ts'],cwd=root,check=True)
    subprocess.run(['node','scripts/check-live-video.mjs'],cwd=root,check=True)
finally:
    source.write_bytes(original)
    subprocess.run(['npm','run','build'],cwd=root,check=True)
