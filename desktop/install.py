#!/usr/bin/env python3
"""Per-user Linux installation for Christ Church Sermon Desktop."""
import argparse
import ctypes.util
import os
from pathlib import Path
import platform
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent
NAME = 'ccs-sermon-desktop'
UNITS = (NAME+'.service', NAME+'-tray.service')
MARKER = '.sermon-desktop-install'


def run(*args, cwd=SOURCE):
    subprocess.run(args, cwd=cwd, check=True)


def locations(home):
    return (home/'.local/share'/NAME, home/'.config/systemd/user',
            home/'.local/share/applications'/f'{NAME}.desktop')


def preflight():
    if os.geteuid() == 0 or platform.system() != 'Linux' or platform.machine() != 'x86_64':
        raise SystemExit('Use a normal desktop account on x86-64 Linux.')
    tools = ['blood', 'uv', 'ffmpeg', 'ffprobe', 'systemctl', 'fc-match',
             'notify-send', 'desktop-file-validate', 'gio']
    missing = [name for name in tools if not shutil.which(name)]
    missing += [name for name in ['/usr/bin/'+s for s in ('curl','python3','systemctl','xdg-open')]
                if not os.access(name, os.X_OK)]
    if not ctypes.util.find_library('ayatana-appindicator3'):
        missing.append('libayatana-appindicator3')
    if missing:
        raise SystemExit('Missing dependencies: '+', '.join(missing))
    run('/usr/bin/python3', '-c', 'import gi; gi.require_version("Gtk","3.0"); from gi.repository import Gtk')
    filters = subprocess.check_output(['ffmpeg','-hide_banner','-filters'],text=True)
    for name in ('vidstabdetect','vidstabtransform','afftdn','loudnorm','agate','alimiter'):
        if name not in filters:
            raise SystemExit('FFmpeg is missing '+name)
    run('systemctl','--user','show','--property=Version','--value')


def copy_app(root):
    """Use an explicit allowlist. A working checkout may contain private material."""
    (root/'tools').mkdir(exist_ok=True)
    (root/'assets/bible').mkdir(parents=True, exist_ok=True)
    (root/'ccs').mkdir(exist_ok=True)
    files = ['ccs-cleanup', 'requirements.txt', 'RIGHTS.md', 'tools/tray.py',
             'assets/ccs-tray.svg', 'assets/SOURCE.md', 'assets/bible/engwebp_vpl.txt',
             'assets/bible/engwebp_about.htm']
    files += [path.relative_to(SOURCE) for path in (SOURCE/'ccs').iterdir()
              if path.suffix in ('.py','.js','.html') and path.is_file()]
    for path in files:
        shutil.copy2(SOURCE/path, root/path)
    shutil.copy2(HERE/'README.md',root/'README.md')


def prepare(root):
    tools = root/'.tools/bin'
    tools.mkdir(parents=True,exist_ok=True)
    for name in ('ffmpeg','ffprobe'):
        target = Path(shutil.which(name)).resolve()
        link = tools/name
        if link == target:
            raise SystemExit(f'Please provide {name} outside this installation.')
        if link.is_symlink():
            link.unlink()
        link.symlink_to(target)
    run('blood','build','-o',tools/NAME,cwd=HERE/'launcher')
    python = root/'.venv/bin/python'
    if not python.exists():
        run('uv','venv','--python','3.12',root/'.venv',cwd=root)
    run('uv','pip','install','--python',python,'-r','requirements.txt','yt-dlp[deno]',cwd=root)
    deno = tools/'deno'
    if deno.is_symlink():
        deno.unlink()
    deno.symlink_to(root/'.venv/bin/deno')
    run(deno,'--version',cwd=root)
    run(python,'-m','ccs.audio_setup','--directory',tools,cwd=root)
    run(python,'-c', 'from rapidocr_onnxruntime import RapidOCR; RapidOCR(); '
        'from faster_whisper import WhisperModel; '
        'WhisperModel("small.en", device="cpu", compute_type="int8", download_root=".models/whisper")',cwd=root)


def register(home):
    root, units, entry = locations(home)
    units.mkdir(parents=True,exist_ok=True)
    entry.parent.mkdir(parents=True,exist_ok=True)
    template = (HERE/'linux'/f'{NAME}.desktop.in').read_text()
    with tempfile.TemporaryDirectory(dir=root) as tmp:
        staged = Path(tmp)/entry.name
        staged.write_text(template.replace('@ROOT@',str(root)))
        run('desktop-file-validate',staged)
        for unit in UNITS:
            shutil.copyfile(HERE/'linux'/unit,units/unit)
        shutil.copyfile(staged,entry)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--uninstall',action='store_true',help='Remove desktop integration, keeping data and runtime')
    parser.add_argument('--check',action='store_true',help='Check system prerequisites only')
    args = parser.parse_args()
    home = Path.home()
    root, units, entry = locations(home)
    if args.check:
        preflight()
        print('Desktop prerequisites available.')
        return
    if os.geteuid()==0:
        raise SystemExit('Do not use sudo.')
    marker = root/MARKER
    if not marker.is_file() and any(path.exists() or path.is_symlink() for path in
                                    [root,entry,*(units/unit for unit in UNITS)]):
        raise SystemExit('Unmanaged installation found. No files changed.')
    for unit in UNITS:
        if subprocess.run(['systemctl','--user','is-active','--quiet',unit]).returncode == 0:
            raise SystemExit('Quit Sermon Desktop from the tray before updating or removing it.')
    if args.uninstall:
        if not marker.is_file():
            raise SystemExit('No managed installation found.')
        if any((units/unit).exists() for unit in UNITS):
            run('systemctl','--user','disable',*UNITS)
        for path in [entry,*(units/unit for unit in UNITS)]:
            path.unlink(missing_ok=True)
        print('Desktop entries removed. Runtime and saved services retained in',root)
    else:
        preflight()
        root.mkdir(parents=True,mode=0o700,exist_ok=True)
        marker.touch()
        copy_app(root)
        prepare(root)
        register(home)
    run('systemctl','--user','daemon-reload')
    if shutil.which('update-desktop-database'):
        run('update-desktop-database',entry.parent)
    if not args.uninstall:
        print('Open Christ Church Sermon Desktop from the application menu.')


if __name__ == '__main__':
    main()
