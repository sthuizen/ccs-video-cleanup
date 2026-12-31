"""Filesystem and service isolation for the separate Linux desktop edition."""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

if sys.platform.startswith('linux'):
    from desktop import install


@unittest.skipUnless(sys.platform.startswith('linux'), 'Linux systemd installer')
class DesktopInstallation(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.root, self.units, self.entry = install.locations(self.home)
        self.root.mkdir(parents=True)
        (self.root/install.MARKER).touch()

    def test_copy_keeps_local_state_private_and_preserves_existing_jobs(self):
        install.copy_app(self.root)
        for folder in ('jobs','.tools','.models','.venv','.git','assets/church-logo.png'):
            self.assertFalse((self.root/folder).exists())
        self.assertTrue(os.access(self.root/'ccs-cleanup',os.X_OK))
        self.assertTrue((self.root/'ccs/index.html').is_file())
        self.assertTrue((self.root/'assets/bible/engwebp_vpl.txt').is_file())
        job = self.root/'jobs/example'
        job.mkdir(parents=True)
        (job/'review.json').write_text('saved')
        install.copy_app(self.root)
        self.assertEqual((job/'review.json').read_text(),'saved')

    @unittest.skipUnless(shutil.which('desktop-file-validate'), 'desktop-file-utils required')
    def test_registration_and_removal_are_scoped_to_desktop(self):
        install.register(self.home)
        old = self.units/'ccs-video-cleanup.service'
        old.write_text('existing')
        self.assertIn(str(self.root), self.entry.read_text())
        self.assertNotIn('@ROOT@',self.entry.read_text())
        for unit in install.UNITS:
            self.assertIn(install.NAME,(self.units/unit).read_text())
        with patch.object(Path,'home',return_value=self.home), patch.object(os,'geteuid',return_value=1000), \
             patch.object(sys,'argv',['install.py','--uninstall']), \
             patch.object(subprocess,'run',return_value=subprocess.CompletedProcess([],3)):
            install.main()
        self.assertTrue(self.root.is_dir())
        self.assertFalse(self.entry.exists())
        self.assertEqual(old.read_text(),'existing')
        self.assertFalse(any((self.units/unit).exists() for unit in install.UNITS))

    def test_upgrade_refuses_running_services(self):
        with patch.object(Path,'home',return_value=self.home), patch.object(os,'geteuid',return_value=1000), \
             patch.object(sys,'argv',['install.py']), \
             patch.object(subprocess,'run',return_value=subprocess.CompletedProcess([],0)), \
             self.assertRaisesRegex(SystemExit,'Quit Sermon Desktop'):
            install.main()
