#!/data/data/com.termux/files/usr/bin/python3
"""Portable web-update. Git/SSH authentication is configured outside this project."""
import argparse
import datetime
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import posixpath
from urllib.parse import urlsplit

VERSION = '2.3.0 (one-command GitHub sync)'
class Failure(Exception):
    def __init__(self, code, message): self.code, self.message = code, message

def fail(code, message): raise Failure(code, message)
def git(repo, *args, ok=(0,)):
    env = os.environ.copy()
    env.update(GIT_TERMINAL_PROMPT='0', GIT_TRACE='0', GIT_TRACE_PACKET='0',
               GIT_TRACE_CURL='0', GIT_CURL_VERBOSE='0', GIT_TRACE2='0', GIT_TRACE2_EVENT='0', GIT_TRACE2_PERF='0')
    r = subprocess.run(['git', '-C', str(repo), *args], env=env, capture_output=True)
    if r.returncode not in ok:
        # Never echo Git stderr: helpers, hooks, URLs or servers may include secrets.
        fail('E_GIT', 'Git operation failed (exit %s). Inspect locally with Git; no credentials were logged.' % r.returncode)
    return r

def clean_url(url):
    if re.fullmatch(r'git@[^\s:/]+:[^\s]+', url): return True
    p = urlsplit(url)
    return p.scheme in ('https','ssh') and bool(p.hostname) and not p.password and not p.query and not p.fragment and (p.username is None or (p.scheme=='ssh' and p.username=='git'))

def load(args):
    path = Path(args.config).expanduser()
    try: c = json.loads(path.read_text())
    except (OSError, ValueError): fail('E_CONFIG', 'Missing or invalid configuration; run install_web_update.sh with --project.')
    if set(c)-{'project_dir','remote','branch','expected_url','credential_file','scopes','default_scope'}: fail('E_CONFIG','Unknown configuration key.')
    if not all(isinstance(c.get(k),str) and c[k] for k in ('project_dir','remote','branch','expected_url')): fail('E_CONFIG','Required configuration is incomplete.')
    if not clean_url(c['expected_url']): fail('E_CONFIG','Expected remote must be a credential-free HTTPS or SSH URL.')
    if not re.fullmatch(r'[A-Za-z0-9_.-]+',c['remote']) or c['remote'].startswith('-'): fail('E_CONFIG','Invalid remote name.')
    scopes=c.get('scopes',{})
    if not isinstance(scopes,dict): fail('E_CONFIG','Scopes must map names to path lists.')
    for name,paths in scopes.items():
        if not isinstance(name,str) or not re.fullmatch(r'[A-Za-z0-9_.-]+',name) or not isinstance(paths,list) or not paths:
            fail('E_CONFIG','Each scope must have a valid name and non-empty path list.')
        for item in paths:
            normalized=posixpath.normpath(item) if isinstance(item,str) else ''
            if not isinstance(item,str) or not item or item.startswith('/') or normalized in ('.','..') or normalized.startswith('../') or normalized!=item.rstrip('/'):
                fail('E_CONFIG','Scope paths must be normalized repository-relative paths.')
    default_scope=c.get('default_scope')
    if default_scope is not None and (not isinstance(default_scope,str) or default_scope not in scopes):
        fail('E_CONFIG','Default scope must name a configured scope.')
    repo=Path(args.project or c['project_dir']).expanduser().resolve()
    if not ((repo/'package.json').is_file() or (repo/'index.html').is_file()): fail('E_PROJECT','Project root must contain package.json or index.html.')
    git(repo,'check-ref-format','--branch',c['branch'])
    top=Path(git(repo,'rev-parse','--show-toplevel').stdout.decode().strip()).resolve()
    if top!=repo: fail('E_PROJECT','Project must be the Git working-tree root.')
    return path,c,repo

def path_in_scope(name, paths):
    return any(name==prefix.rstrip('/') or name.startswith(prefix.rstrip('/')+'/') for prefix in paths)

def changed_paths(repo):
    tracked=git(repo,'diff','--name-only','-z','HEAD','--diff-filter=ACMRTD').stdout.split(b'\0')
    untracked=git(repo,'ls-files','--others','--exclude-standard','-z').stdout.split(b'\0')
    return sorted({x.decode('utf-8','surrogateescape') for x in tracked+untracked if x})

def site_metadata(c,repo,scope=None):
    roots={'ima':'.','corporate':'corporate','fathom':'fathom','shared':'deployment','website':'.'}
    root=repo/roots.get(scope,'.')
    package={}
    if (repo/'package.json').is_file():
        try: package=json.loads((repo/'package.json').read_text())
        except (OSError,ValueError): package={}
    if scope=='website':
        project_type='multi-site'
        build={'command':package.get('scripts',{}).get('build:cloudflare') or package.get('scripts',{}).get('build'),
               'output_directory':'.open-next' if (repo/'open-next.config.ts').exists() or (repo/'wrangler.jsonc').exists() else None,
               'static_roots':['corporate','fathom']}
    elif scope in ('corporate','fathom') and (root/'index.html').is_file():
        project_type='static-html'
        build={'command':None,'output_directory':'.'}
    elif scope=='ima' or (scope is None and (repo/'app').is_dir() and (repo/'package.json').is_file()):
        project_type='nextjs'
        build={'command':package.get('scripts',{}).get('build:cloudflare') or package.get('scripts',{}).get('build'),'output_directory':'.open-next' if (repo/'open-next.config.ts').exists() or (repo/'wrangler.jsonc').exists() else None}
    elif (root/'index.html').is_file():
        project_type='static-html'
        build={'command':None,'output_directory':'.'}
    else:
        project_type='repository'
        build={'command':None,'output_directory':None}
    deployment={}
    config_path=repo/'deployment/cloudflare/projects.json'
    if scope and config_path.is_file():
        try:
            projects=json.loads(config_path.read_text()).get('sites',{})
            selected=projects.get(scope,{})
            deployment={key:selected[key] for key in ('platform','project_name','hostname','root_directory','build_command','output_directory','production_branch','watch_include') if key in selected}
        except (OSError,ValueError,AttributeError): deployment={}
    if project_type=='nextjs':
        script=package.get('scripts',{}).get('build:cloudflare') or package.get('scripts',{}).get('build')
        command=deployment.get('build_command') or ('npm run build:cloudflare' if package.get('scripts',{}).get('build:cloudflare') else 'npm run build')
        build={'command':command,'script':script,'output_directory':deployment.get('output_directory') or ('.open-next' if (repo/'open-next.config.ts').exists() or (repo/'wrangler.jsonc').exists() else None)}
    return {'scope':scope,'project_type':project_type,'site_root':str(root.resolve()),'build_config':build,'deployment_config':deployment}

def apply_scope(state,c,repo,scope):
    if scope is None: state.update(site_metadata(c,repo));return state
    paths=c.get('scopes',{}).get(scope)
    if paths is None: fail('E_SCOPE','Unknown or unconfigured scope.')
    all_changes=changed_paths(repo)
    state.update(site_metadata(c,repo,scope))
    state['changes']=all_changes
    state['selected_changes']=[name for name in all_changes if path_in_scope(name,paths)]
    state['out_of_scope_changes']=[name for name in all_changes if not path_in_scope(name,paths)]
    return state

def validate_unpublished_scope(repo,remote,scope,paths):
    if scope is None:return
    commits=git(repo,'rev-list',remote+'..HEAD').stdout.decode().splitlines()
    for commit in commits:
        names=git(repo,'diff-tree','--root','--no-commit-id','--name-only','-r','-z',commit).stdout.split(b'\0')
        outside=[raw.decode('utf-8','surrogateescape') for raw in names if raw and not path_in_scope(raw.decode('utf-8','surrogateescape'),paths)]
        if outside:fail('E_SCOPE_COMMIT','Unpublished commits contain changes outside the selected scope.')

def inspect(c,repo):
    branch=git(repo,'symbolic-ref','--short','HEAD',ok=(0,1)).stdout.decode().strip()
    urls=git(repo,'remote','get-url','--push','--all',c['remote']).stdout.decode().splitlines()
    fetch_urls=git(repo,'remote','get-url','--all',c['remote']).stdout.decode().splitlines()
    if urls!=[c['expected_url']] or fetch_urls!=[c['expected_url']]: fail('E_REMOTE','Fetch/push remote does not match the configured credential-free URL.')
    gd=Path(git(repo,'rev-parse','--absolute-git-dir').stdout.decode().strip())
    unfinished=[m for m in ('MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply') if (gd/m).exists()]
    if git(repo,'ls-files','-u').stdout: unfinished.append('unmerged-index')
    return {'project_dir':str(repo),'branch':branch,'expected_branch':c['branch'],
            'head':git(repo,'rev-parse','HEAD').stdout.decode().strip(),
            'changes':git(repo,'status','--porcelain=v1','--untracked-files=all').stdout.decode(errors='replace').splitlines(),
            'unfinished_operations':unfinished,'remote':c['remote'],'remote_matches':True},gd

SECRET = re.compile(rb'gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----|https?://[^\s/]+:[^\s/@]+@|(?i:authorization\s*[:=]\s*["\x27]?(?:bearer|basic)\s+[A-Za-z0-9+/=_-]{16,})')
def validate_paths(repo, paths, staged=False):
    for name in paths:
        validate_name(name)
        if staged:
            b=git(repo,'show',':'+name).stdout
        else:
            f=repo/name
            if not f.is_file():continue
            if f.is_symlink():fail('E_SENSITIVE','Changed symbolic links require manual review.')
            b=f.read_bytes()
        if SECRET.search(b):fail('E_SENSITIVE','Potential credentials found in changed content; publication blocked.')


def remote_head(c,repo):
    ref='refs/remotes/'+c['remote']+'/'+c['branch']
    r=git(repo,'rev-parse','--verify',ref,ok=(0,1,128))
    return r.stdout.decode().strip() if r.returncode==0 else None

def validate_unpublished(repo,remote):
    # Every unpublished commit is pushed, including intermediate commits whose
    # sensitive content was later removed. Check each committed tree change.
    commits=git(repo,'rev-list',remote+'..HEAD').stdout.decode().splitlines()
    for commit in commits:
        parents=git(repo,'rev-list','--parents','-n','1',commit).stdout.decode().split()
        if len(parents)>2:fail('E_SENSITIVE','Unpublished merge commits require manual review.')
        if SECRET.search(git(repo,'log','-1','--format=%B',commit).stdout):fail('E_SENSITIVE','Potential credentials in unpublished commit metadata.')
        paths=git(repo,'diff-tree','--root','--no-commit-id','--name-only','-r','-z',commit).stdout.split(b'\0')
        for raw in (x for x in paths if x):
            name=raw.decode('utf-8','surrogateescape')
            validate_name(name)
            entry=git(repo,'ls-tree',commit,'--',name).stdout
            if not entry:continue  # deleted path; the path itself was checked
            if entry.startswith(b'120000 '):fail('E_SENSITIVE','Unpublished symbolic links require manual review.')
            blob=git(repo,'show',commit+':'+name).stdout
            if SECRET.search(blob):fail('E_SENSITIVE','Potential credentials in unpublished history; publication blocked.')
    return len(commits)

def validate_name(name):
    parts=[x.lower() for x in Path(name).parts]
    if any(x.startswith('.env') or x in ('credentials','.git-credentials','.npmrc','.netrc','.pypirc','id_rsa','id_ed25519','reference','creator_data','drafts') or x.endswith(('.pem','.key','.p12','.pfx','.sqlite','.sqlite3','.db')) for x in parts):
        fail('E_SENSITIVE','A changed path may contain private information; review and exclude it before publishing.')

def validate_local(c,repo,state=None,scope=None):
    if state is None:state,_=inspect(c,repo)
    if state['branch']!=c['branch']:fail('E_BRANCH','Switch to the configured branch before validation.')
    if state['unfinished_operations']:fail('E_CONFLICT','Finish the pending Git operation before validation.')
    remote=remote_head(c,repo)
    if not remote:fail('E_REMOTE_STATE','No local remote-tracking baseline; fetch separately before validation.')
    if git(repo,'merge-base','--is-ancestor',remote,'HEAD',ok=(0,1)).returncode:
        fail('E_DIVERGED','Local remote-tracking branch is not an ancestor of HEAD.')
    names=changed_paths(repo)
    paths=c.get('scopes',{}).get(scope,[]) if scope else None
    if scope and paths is None:fail('E_SCOPE','Unknown or unconfigured scope.')
    selected=[name for name in names if paths is None or path_in_scope(name,paths)]
    validate_paths(repo,selected)
    pending=validate_unpublished(repo,remote)
    validate_unpublished_scope(repo,remote,scope,paths or [])
    return {'ok':True,'network_used':False,'remote_head':remote,'unpublished_commits_checked':pending,
            'scope':scope,'selected_changes':selected,
            'out_of_scope_changes':[name for name in names if name not in selected]}

def configure_auth(c,repo):
    auth=[]
    if c.get('credential_file'):
        credential=Path(c['credential_file']).expanduser().resolve()
        if credential.is_relative_to(repo):fail('E_CONFIG','Credential store must be outside the website directory.')
        if not credential.is_file() or credential.stat().st_mode & 0o077:fail('E_AUTH','Credential store must exist and have private permissions (0600).')
        import shlex
        auth=['-c','credential.helper=','-c','credential.helper=store --file='+shlex.quote(str(credential)),'-c','credential.useHttpPath=true']
    return auth

def remote_head_on_server(c,repo,auth):
    rows=git(repo,*auth,'ls-remote','--heads',c['remote'],c['branch']).stdout.decode().splitlines()
    return rows[0].split()[0] if rows else None

def publish(c,repo,scope=None):
    state,gd=inspect(c,repo)
    with (gd/'web-update.lock').open('a') as lock:
        try: fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError: fail('E_BUSY','Another web-update is running.')
        state,gd=inspect(c,repo)
        if state['branch']!=c['branch']:fail('E_BRANCH','Switch to the configured branch before updating.')
        if state['unfinished_operations']:fail('E_CONFLICT','Finish the pending Git operation before updating.')
        paths=c.get('scopes',{}).get(scope,[]) if scope else None
        if scope and paths is None:fail('E_SCOPE','Unknown or unconfigured scope.')
        auth=configure_auth(c,repo)
        expected_remote=remote_head(c,repo)
        if not expected_remote:fail('E_REMOTE_STATE','No local remote-tracking baseline. Run `git fetch origin main` once, then retry.')
        git(repo,*auth,'fetch','--no-tags',c['remote'],c['branch'])
        ancestry=git(repo,'merge-base','--is-ancestor','FETCH_HEAD','HEAD',ok=(0,1))
        if ancestry.returncode: fail('E_DIVERGED','Remote has commits missing locally. Reconcile the branch before retrying; no files were staged.')
        fetched=git(repo,'rev-parse','FETCH_HEAD').stdout.decode().strip()
        if fetched!=expected_remote and git(repo,'merge-base','--is-ancestor',fetched,'HEAD',ok=(0,1)).returncode:
            fail('E_DIVERGED','GitHub main changed and is not included locally. Reconcile the branch before retrying; no files were staged.')
        validate_unpublished(repo,fetched)
        validate_unpublished_scope(repo,fetched,scope,paths or [])
        names=changed_paths(repo)
        selected=[name for name in names if paths is None or path_in_scope(name,paths)]
        validate_paths(repo,selected)
        if paths is None:git(repo,'add','-A')
        elif paths:git(repo,'add','-A','--',*paths)
        names=git(repo,'diff','--cached','--name-only','-z','--diff-filter=ACMRT').stdout.split(b'\0')
        if paths is not None and any(not path_in_scope(raw.decode('utf-8','surrogateescape'),paths) for raw in names if raw):
            fail('E_SCOPE_STAGED','Index contains staged changes outside the selected scope.')
        validate_paths(repo,[x.decode() for x in names if x],staged=True)
        diff=git(repo,'diff','--cached','--quiet',ok=(0,1))
        if diff.returncode:
            message='Sync website folder - '+datetime.datetime.now().astimezone().strftime('%Y-%m-%d %H:%M:%S %z')
            git(repo,'commit','-q','-m',message)
        head=git(repo,'rev-parse','HEAD').stdout.decode().strip()
        try:git(repo,*auth,'push',c['remote'],c['branch']+':'+c['branch'])
        except Failure:
            try:server_head=remote_head_on_server(c,repo,auth)
            except Failure:fail('E_PUSH_UNKNOWN','GitHub could not confirm the push result. Your local commit is intact; rerun `web-update` to safely check and retry.')
            if server_head==head:
                print('GitHub sync complete: '+c['branch']+' @ '+head[:7])
                return
            if server_head!=fetched:
                fail('E_PUSH_DIVERGED','GitHub main changed during the sync. Your local work is intact; fetch and reconcile before retrying.')
            fail('E_PUSH_FAILED','GitHub did not accept the sync. Your local work is intact; check the stored GitHub credential and main-branch permissions, then rerun `web-update`.')
        try:server_head=remote_head_on_server(c,repo,auth)
        except Failure:fail('E_PUSH_UNKNOWN','GitHub accepted the push but final verification failed. Rerun `web-update` to verify the branch.')
        if server_head!=head:fail('E_PUSH_VERIFY','The push returned successfully, but GitHub main does not match the local commit. Your local work is intact.')
        print('GitHub sync complete: '+c['branch']+' @ '+head[:7])

def build_parser():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--config',default=os.environ.get('WEB_UPDATE_CONFIG',str(Path(os.environ.get('XDG_CONFIG_HOME',str(Path.home()/'.config')))/'web-update/config.json')))
    p.add_argument('--project',help='Override configured project directory')
    p.add_argument('--scope',help='Override the configured default scope')
    p.add_argument('--version',action='version',version=VERSION)
    p.add_argument('operation',nargs='?',choices=['update','status','preview','validate','logs','credentials','help'],default='update')
    return p

def main():
    os.umask(0o077)
    parser=build_parser()
    args=parser.parse_args()
    if args.operation=='help':parser.print_help();return
    if args.operation=='credentials':
        print('Configure Git credential helper, SSH agent, or gh auth setup-git separately. Never place tokens in remotes or project files. Optional credential_file in private config can reuse a 0600 legacy store.');return
    if not shutil.which('git'):fail('E_DEPENDENCY','Git is required.')
    path,c,repo=load(args)
    scope=args.scope or c.get('default_scope')
    if scope and scope not in c.get('scopes',{}):fail('E_SCOPE','Unknown or unconfigured scope.')
    if args.operation=='logs':
        log=path.parent/'portable-update.log'
        if log.exists():
            for line in log.read_text().splitlines()[-100:]:
                try:
                    row=json.loads(line)
                    if row.get('event')=='push_succeeded' and re.fullmatch('[0-9a-f]{40,64}',row.get('commit','')):print(json.dumps({k:row[k] for k in ('event','commit')}))
                except (ValueError,KeyError):pass
        return
    if args.operation in ('status','preview','validate'):
        state,_=inspect(c,repo);state=apply_scope(state,c,repo,scope);state.update(ok=True,operation=args.operation,network_used=False,would_stage_all_changes=args.operation=='preview' and scope is None)
        if args.operation=='preview' and scope:state['would_stage_selected_changes']=state['selected_changes']
        if args.operation=='validate':state['validation']=validate_local(c,repo,state,scope)
        print(json.dumps(state,indent=2));return
    publish(c,repo,scope)

if __name__=='__main__':
    try:main()
    except Failure as e:print('web-update: '+e.message,file=sys.stderr);sys.exit(1)
    except KeyboardInterrupt:print('{"ok":false,"error":{"code":"E_CANCELLED","message":"Cancelled; inspect local Git status before retrying."}}',file=sys.stderr);sys.exit(130)
    except (OSError,ValueError,UnicodeError):print('{"ok":false,"error":{"code":"E_RUNTIME","message":"Local operation failed; verify paths, permissions, configuration and dependencies."}}',file=sys.stderr);sys.exit(1)
