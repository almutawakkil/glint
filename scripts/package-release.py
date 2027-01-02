#!/usr/bin/env python3
"""Rebuild, test and package the canonical release; never publish anything."""
from pathlib import Path
import hashlib, http.server, json, re, shutil, subprocess, tempfile, threading, urllib.request, zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / 'glint-revision-release'
EXCLUDED = {'.git','node_modules','test-results','browser-report','playwright-report'}
def project_files(root):
    return [f for f in sorted(root.rglob('*')) if f.is_file() and not EXCLUDED.intersection(f.relative_to(root).parts)]

def run(args, cwd=ROOT):
    result = subprocess.run(args, cwd=cwd, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError(' '.join(args) + '\n' + result.stdout + result.stderr)
    return result.stdout

def digest(data):
    return hashlib.sha256(data).hexdigest()

def generated(root):
    return {str(f.relative_to(root)): f.read_bytes() for f in [root/'Glint.html', root/'examples/social-demo.html', *sorted((root/'dist').rglob('*'))] if f.is_file()}

run(['node', 'scripts/build.cjs'])
tests = run(['node', '--test', *[str(f.relative_to(ROOT)) for f in sorted((ROOT/'tests').glob('*.test.cjs'))]])
(ROOT/'docs/TEST-RESULTS.txt').write_text(tests)
passed = int(re.search(r'(?:ℹ|#) pass (\d+)', tests)[1])
failed = int(re.search(r'(?:ℹ|#) fail (\d+)', tests)[1])
assert failed == 0
(ROOT/'docs/CONTENT-VALIDATION.txt').write_text(run(['node', 'scripts/validate-content.cjs']))
# Root and repository-subpath HTTP checks are real HTTP, not browser/offline tests.
class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, url):
        rel = url.split('?', 1)[0].lstrip('/')
        if rel.startswith('glint/'):
            rel = rel[len('glint/'):]
        return str(ROOT/'dist'/rel)
    def log_message(self, *args):
        pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
http_checks = []
try:
    for mount in ['', 'glint/']:
        for f in sorted((ROOT/'dist').rglob('*')):
            if not f.is_file():
                continue
            route = '/' + mount + f.relative_to(ROOT/'dist').as_posix()
            with urllib.request.urlopen('http://127.0.0.1:' + str(server.server_port) + route) as response:
                assert response.read() == f.read_bytes()
                http_checks.append(route + ': 200, exact bytes, ' + response.headers.get_content_type())
        with urllib.request.urlopen('http://127.0.0.1:' + str(server.server_port) + '/' + mount) as response:
            assert response.read() == (ROOT/'dist/index.html').read_bytes()
finally:
    server.shutdown()
    server.server_close()
(ROOT/'docs/HTTP-CHECK.txt').write_text('Actual local HTTP checks; not browser offline verification.\n'+'\n'.join(http_checks)+'\n')

expected = generated(ROOT)
# Verify the deliverable's source builds independently of this workspace.
with tempfile.TemporaryDirectory(prefix='glint-release-check-') as directory:
    verification_zip = Path(directory)/'candidate.zip'
    with zipfile.ZipFile(verification_zip, 'w', zipfile.ZIP_DEFLATED) as archive:
        for f in project_files(ROOT):
            if f.is_file():
                archive.write(f, 'Glint/'+f.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(verification_zip) as archive:
        archive.extractall(Path(directory)/'extracted')
    extracted = Path(directory)/'extracted/Glint'
    run(['node', 'scripts/build.cjs'], extracted)
    rebuilt = generated(extracted)
    assert rebuilt == expected, 'Extracted archive does not rebuild byte-identically.'
    extracted_tests = run(['node', '--test', *[str(f.relative_to(extracted)) for f in sorted((extracted/'tests').glob('*.test.cjs'))]], extracted)
    assert int(re.search(r'(?:ℹ|#) pass (\d+)', extracted_tests)[1]) == passed
    (ROOT/'docs/EXTRACTED-TEST-RESULTS.txt').write_text(extracted_tests)

sources = {f.relative_to(ROOT).as_posix(): digest(f.read_bytes()) for folder in ['src', 'assets'] for f in sorted((ROOT/folder).rglob('*')) if f.is_file()}
implementation = digest(json.dumps(sources, sort_keys=True, separators=(',', ':')).encode())
report = {
    'version': json.loads((ROOT/'package.json').read_text())['version'],
    'dataSchema': 6,
    'implementationSha256': implementation,
    'sourceHashes': sources,
    'generatedHashes': {name: digest(data) for name, data in expected.items()},
    'canonicalTestsPassed': passed,
    'extractedArchiveTestsPassed': passed,
    'failed': failed,
    'extractedArchiveRebuild': 'Byte-identical standalone, static distribution and isolated demo',
    'allArchiveFilesComparedToCanonical': True,
    'deliveredStandaloneComparedToArchive': True,
    'httpRootAndSubpathChecks': len(http_checks),
    'browserVerification': json.loads((ROOT/'previews/browser-verification.json').read_text()),
    'visualVerification': json.loads((ROOT/'previews/visual-audit.json').read_text()),
    'published': False
}
(ROOT/'docs/RELEASE-CONSISTENCY.json').write_text(json.dumps(report, indent=2)+'\n')
audit = json.loads((ROOT/'docs/RELEASE-AUDIT.json').read_text())
audit['packaging'] = {'extractedRebuild':'byte-identical', 'extractedTestsPassed':passed, 'implementationSha256':implementation, 'details':'RELEASE-CONSISTENCY.json'}
(ROOT/'docs/RELEASE-AUDIT.json').write_text(json.dumps(audit, indent=2)+'\n')
inventory = [{'path':f.relative_to(ROOT).as_posix(), 'bytes':f.stat().st_size, 'sha256':digest(f.read_bytes())} for f in project_files(ROOT) if f.name!='BUILD-INVENTORY.json']
(ROOT/'docs/BUILD-INVENTORY.json').write_text(json.dumps({'release':report['version'], 'schema':6, 'files':inventory}, indent=2)+'\n')

OUT.mkdir(exist_ok=True)
shutil.copyfile(ROOT/'Glint.html', OUT/'Glint.html')
with zipfile.ZipFile(OUT/'Glint-project.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for f in project_files(ROOT):
        if f.is_file():
            archive.write(f, 'Glint/'+f.relative_to(ROOT).as_posix())
with zipfile.ZipFile(OUT/'Glint-project.zip') as archive:
    assert archive.testzip() is None
    for f in project_files(ROOT):
        if f.is_file():
            assert archive.read('Glint/'+f.relative_to(ROOT).as_posix()) == f.read_bytes()
    assert archive.read('Glint/Glint.html') == (OUT/'Glint.html').read_bytes()
(OUT/'SHA256SUMS.txt').write_text(''.join(digest((OUT/name).read_bytes())+'  '+name+'\n' for name in ['Glint-project.zip','Glint.html']))
print(f'Canonical tests: {passed} passed; extracted-source tests: {passed} passed.')
print('Extracted rebuild and all packaged files match byte for byte.')
print('Implementation SHA-256: '+implementation)
print('Verified outputs: '+str(OUT))
