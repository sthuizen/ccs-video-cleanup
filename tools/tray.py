#!/usr/bin/python3
"""Linux desktop controller, independent of browser windows."""
import ctypes
import ctypes.util
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import threading
import urllib.request

ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT))
if os.environ.get('CCS_SERVER_SERVICE')=='ccs-video-cleanup-packaged.service':
    os.environ.setdefault('CCS_DATA_DIR',str(Path(os.environ.get('XDG_DATA_HOME',str(Path.home()/'.local/share')))/'ccs-video-cleanup'))
from ccs.common import DATA_ROOT, file_lock, LockBusy

SERVICE=os.environ.get('CCS_SERVER_SERVICE','ccs-video-cleanup.service')
DESKTOP=SERVICE=='ccs-sermon-desktop.service'
APP_TITLE='Christ Church Sermon Desktop' if DESKTOP else 'Christ Church Video Cleanup'
INDICATOR_ID=b'ccs-sermon-desktop' if DESKTOP else b'ccs-video-cleanup'
STARTUP_PREFERENCE=DATA_ROOT/'.tools/login-startup.json'
URL=os.environ.get('CCS_APP_URL','http://127.0.0.1:8765')

from ccs.tray_feedback import latest_exports
from ccs import startup

def stop_server(force=False):
    """Idle stops take the media lock; systemd stops all server children."""
    from ccs.common import LOCK
    if force:
        subprocess.run(['systemctl','--user','stop',SERVICE],check=True,timeout=30)
    else:
        with file_lock(LOCK):
            subprocess.run(['systemctl','--user','stop',SERVICE],check=True,timeout=30)

class Controller:
    def __init__(self):
        import gi
        gi.require_version('Gtk','3.0')
        from gi.repository import Gtk,GLib
        self.Gtk,self.GLib=Gtk,GLib
        if not Gtk.init_check()[0]:raise RuntimeError('A desktop session is required for the tray.')
        self.stopping=False;self.checking=False;self.latest_busy=None
        # Use the installed Ayatana C library; no extra Python package is needed.
        self.lib=ctypes.CDLL(ctypes.util.find_library('ayatana-appindicator3'))
        functions={
            'app_indicator_new':([ctypes.c_char_p,ctypes.c_char_p,ctypes.c_int],ctypes.c_void_p),
            'app_indicator_set_status':([ctypes.c_void_p,ctypes.c_int],None),
            'app_indicator_set_menu':([ctypes.c_void_p,ctypes.c_void_p],None),
            'app_indicator_set_title':([ctypes.c_void_p,ctypes.c_char_p],None),
            'app_indicator_set_label':([ctypes.c_void_p,ctypes.c_char_p,ctypes.c_char_p],None),
        }
        for name,(args,result) in functions.items():
            function=getattr(self.lib,name);function.argtypes=args;function.restype=result
        self.indicator=self.lib.app_indicator_new(INDICATOR_ID,str(ROOT/'assets/ccs-tray.svg').encode(),0)
        self.lib.app_indicator_set_title(self.indicator,APP_TITLE.encode())
        self.menu=Gtk.Menu()
        self.status=Gtk.MenuItem(label='Checking service…');self.status.set_sensitive(False);self.menu.append(self.status)
        self.feedback={}
        for key in ('title','detail','timing'):
            item=Gtk.MenuItem(label='');item.set_sensitive(False);self.menu.append(item);self.feedback[key]=item
        self.menu.append(Gtk.SeparatorMenuItem())
        self.paths={}
        self.previous_paths={}
        self.actions={}
        for label,handler in [
            ('Open '+APP_TITLE,self.open_app),
            ('Open saved services folder',lambda *_: self.open_file(DATA_ROOT/'jobs')),
        ]:
            item=Gtk.MenuItem(label=label)
            item.connect('activate',handler)
            self.menu.append(item)
        self.exports_title=Gtk.MenuItem(label='Latest exports')
        self.exports_title.set_sensitive(False)
        self.menu.append(self.exports_title)
        for key,label in [('video','Play video'),('podcast','Play podcast'),('folder','Show export folder')]:
            item=Gtk.MenuItem(label=label)
            item.connect('activate',lambda _,k=key: self.open_file(self.paths.get(k)))
            self.menu.append(item)
            self.actions[key]=item
        self.menu.append(Gtk.SeparatorMenuItem())
        self.startup_item=Gtk.CheckMenuItem(label='Start automatically at login')
        try:
            startup.initialize(SERVICE,STARTUP_PREFERENCE)
            self.startup_item.set_active(startup.enabled(SERVICE))
        except (OSError,subprocess.SubprocessError):
            self.startup_item.set_sensitive(False)
            self.startup_item.set_tooltip_text('Login startup requires installed systemd user services.')
        self.startup_item.connect('toggled',self.toggle_startup)
        self.menu.append(self.startup_item)
        item=Gtk.MenuItem(label='Quit and stop services')
        item.connect('activate',self.quit)
        self.menu.append(item)
        self.menu.show_all()
        capsule=ctypes.pythonapi.PyCapsule_GetPointer
        capsule.argtypes=[ctypes.py_object,ctypes.c_char_p];capsule.restype=ctypes.c_void_p
        self.lib.app_indicator_set_menu(self.indicator,capsule(self.menu.__gpointer__,None))
        self.lib.app_indicator_set_status(self.indicator,1)
        GLib.timeout_add_seconds(4,self.poll);self.poll()
        GLib.unix_signal_add(GLib.PRIORITY_DEFAULT,signal.SIGTERM,self.signal_quit)
        GLib.unix_signal_add(GLib.PRIORITY_DEFAULT,signal.SIGINT,self.signal_quit)
        GLib.unix_signal_add(GLib.PRIORITY_DEFAULT,signal.SIGHUP,self.reload)

    def reload(self):
        # Replace only the tray process, leaving the server and workers running.
        os.execv(sys.executable,[sys.executable,str(Path(__file__).resolve())])

    def poll(self):
        if self.checking or self.stopping:return True
        self.checking=True
        def fetch():
            try:
                with urllib.request.urlopen(URL+'/api/tray',timeout=2) as response:
                    state=json.load(response)
                busy=state['busy']
                feedback=state['feedback']
            except (OSError,ValueError,KeyError):
                busy=None
                feedback=dict(task='Status unavailable · open app to check',title='',detail='',timing='',badge='')
            title,paths=latest_exports(DATA_ROOT/'jobs')
            def update():
                self.paths=paths
                self.exports_title.set_label('Latest · '+title[:48] if paths else 'No finished exports yet')
                for key,action in self.actions.items():
                    action.set_visible(key in paths)
                if self.latest_busy and busy is False and paths and paths!=self.previous_paths:
                    try:
                        subprocess.Popen(['notify-send','--','Christ Church · Exports ready',title])
                    except OSError:
                        pass
                self.previous_paths=paths
                self.checking=False;self.latest_busy=busy;self.status.set_label(feedback['task'])
                for key,item in self.feedback.items():
                    item.set_label(feedback[key] or '');item.set_visible(bool(feedback[key]))
                self.lib.app_indicator_set_label(self.indicator,feedback['badge'].encode(),b'100%')
                self.lib.app_indicator_set_title(self.indicator,(APP_TITLE+' · '+feedback['task']).encode())
                return False
            self.GLib.idle_add(update)
        threading.Thread(target=fetch,daemon=True).start();return True

    def open_file(self,path):
        if path and path.exists():
            subprocess.Popen(['xdg-open',str(path)])
        else:
            self.message('File unavailable','Open the app to check saved services.')

    def open_app(self,*args):
        command=os.environ.get('CCS_TRAY_OPEN')
        subprocess.Popen([command,'--open'] if command else [str(ROOT/'open-cleanup')],cwd=ROOT)

    def toggle_startup(self,item):
        item.set_sensitive(False)
        value=item.get_active()
        def work():
            error=None
            try:startup.set_enabled(SERVICE,value,STARTUP_PREFERENCE)
            except Exception as exc:error=str(exc)
            actual=startup.enabled(SERVICE)
            def update():
                item.handler_block_by_func(self.toggle_startup)
                item.set_active(actual)
                item.handler_unblock_by_func(self.toggle_startup)
                item.set_sensitive(True)
                if error:self.message('Could not change login startup',error)
                return False
            self.GLib.idle_add(update)
        threading.Thread(target=work,daemon=True).start()

    def message(self,title,text,question=False):
        Gtk=self.Gtk
        dialog=Gtk.MessageDialog(message_type=Gtk.MessageType.QUESTION if question else Gtk.MessageType.ERROR,
                                 buttons=Gtk.ButtonsType.NONE,text=title)
        dialog.format_secondary_text(text)
        if question:
            dialog.add_button('Keep processing',Gtk.ResponseType.CANCEL)
            dialog.add_button('Stop services and quit',Gtk.ResponseType.OK)
            dialog.set_default_response(Gtk.ResponseType.CANCEL)
        else:dialog.add_button('Close',Gtk.ResponseType.CLOSE)
        response=dialog.run();dialog.destroy();return response==Gtk.ResponseType.OK

    def quit(self,*args):
        if self.stopping:return
        from ccs.common import busy
        force=False
        if busy():
            if not self.message('A video is still processing',
                'Stopping now interrupts the current job. The source and saved analysis remain, but unfinished output may need to be recreated.',True):return
            force=True
        self.shutdown(force)

    def shutdown(self,force=False):
        self.stopping=True;self.status.set_label('Stopping services…')
        def work():
            try:stop_server(force)
            except Exception as exc:
                message=str(exc)
                def failed():
                    self.stopping=False;self.message('Could not stop services',message);return False
                self.GLib.idle_add(failed);return
            self.GLib.idle_add(self.Gtk.main_quit)
        threading.Thread(target=work,daemon=True).start()

    def signal_quit(self):
        if DESKTOP:
            # Stopping the indicator alone must not interrupt the media worker.
            self.Gtk.main_quit()
        else:
            self.shutdown(True)
        return False

def main():
    try:
        with file_lock(DATA_ROOT/'.tools/tray.lock'):
            app=Controller();app.Gtk.main()
    except LockBusy:pass

if __name__=='__main__':main()
