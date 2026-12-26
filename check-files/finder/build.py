"""Rebuild the two Finder searches in both languages, without installing them."""
from pathlib import Path
import plistlib
import zipfile

here = Path(__file__).resolve().parent
base = '(kMDItemContentTypeTree == "public.data") && (kMDItemFSContentChangeDate >= $time.today(-6))'
types = ' || '.join('(kMDItemFSName == "*.'+suffix+'"c)' for suffix in ('jpg','jpeg','png','webp','gif'))
photos = base+' && (kMDItemFSSize > 10485760) && (kMDItemFSSize <= 31457280) && ('+types+')'
oversize = base+' && (kMDItemFSSize > 31457280)'


def search(query):
    scopes = ['kMDQueryScopeMyFiles']
    rule = dict(criteria=['com_apple_RawQueryAttribute', 104],
                displayValues=['Raw query', query], rowType=0, subrows=[])
    return plistlib.dumps(dict(
        CompatibleVersion=1, RawQuery=query,
        RawQueryDict=dict(FinderFilesOnly=True, RawQuery=query, SearchScopes=scopes, UserFilesOnly=True),
        SearchCriteria=dict(AnyAttributeContains='', CurrentFolderPath=['/Users'],
                            FXCriteriaSlices=[rule], FXScope=1396925814, FXScopeArrayOfPaths=scopes)
    ))


def build():
    with zipfile.ZipFile(here/'05-Worker-Finder.zip','w') as archive:
        def add(name, data):
            entry=zipfile.ZipInfo('Worker-Finder/'+name)
            entry.external_attr=0o100644 << 16
            archive.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED)
        for folder, first, second in [
            ('English','01 Images to send as files','02 Files over 30 MiB'),
            ('简体中文','01 建议改发附件的图片','02 超过 30 MiB 的文件')]:
            for title, query in [(first,photos),(second,oversize)]:
                add(folder+'/'+title+'.savedSearch',search(query))
        add('README.txt',(here/'README.md').read_bytes())
        add('LICENSE.txt',(here.parents[1]/'LICENSE').read_bytes())


if __name__=='__main__':
    build()
