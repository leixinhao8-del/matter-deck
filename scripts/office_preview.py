"""Render a local PPTX in a fresh preview directory using installed fonts."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET

def preview(source, dest, fonts):
    source = source.resolve(strict=True)
    if source.suffix.lower() != '.pptx':
        raise ValueError('Expected .pptx')
    dest = dest.resolve()
    dest.mkdir(parents=True, exist_ok=True)
    output = dest / (source.stem + '.pdf')
    if output.exists():
        raise FileExistsError(f'Choose a fresh preview directory. Already exists: {output}')
    env = os.environ.copy()
    with tempfile.TemporaryDirectory(prefix='matter-office-') as tmp:
        root = Path(tmp)
        if fonts:
            directory = root/'fonts'
            directory.mkdir()
            cache = root/'cache'
            cache.mkdir()
            config = ET.Element('fontconfig')
            ET.SubElement(config,'dir').text = str(directory)
            ET.SubElement(config,'cachedir').text = str(cache)
            conf = root/'fonts.conf'
            ET.ElementTree(config).write(conf, encoding='UTF-8',xml_declaration=True)
            env.update(FONTCONFIG_FILE=str(conf), SAL_FONTPATH_PRIVATE=str(directory))
            for n, face in enumerate(fonts):
                f = subprocess.check_output(['fc-match','-f','%{file}',face],text=True,env={**os.environ,'XDG_CACHE_HOME':str(cache)})
                target = Path(f).resolve(strict=True)
                if not f or not target.is_file():
                    raise ValueError(f'No match for {face}')
                print(face,'->',target.name)
                (directory / f'{n}-{target.name}').symlink_to(target)
        binary = shutil.which('soffice') or '/Applications/LibreOffice.app/Contents/MacOS/soffice'
        subprocess.run([binary,'-env:UserInstallation='+(root/'profile').as_uri(),'--headless','--convert-to','pdf','--outdir',str(dest),str(source)],check=True,env=env,timeout=180)
    if not output.is_file():
        raise RuntimeError('No PDF was exported')
    print(output)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pptx',type=Path)
    parser.add_argument('directory',type=Path)
    parser.add_argument('fonts',nargs='*')
    args=parser.parse_args()
    preview(args.pptx, args.directory, args.fonts)
