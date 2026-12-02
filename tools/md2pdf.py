# Tiny markdown to PDF converter (headings, lists, tables, bold, code) using headless Chrome. No dependencies.
import re, sys, subprocess, html, pathlib
def inline(t):
    t=html.escape(t)
    t=re.sub(r'`([^`]+)`',r'<code>\1</code>',t); t=re.sub(r'\*\*([^*]+)\*\*',r'<b>\1</b>',t); t=re.sub(r'\*([^*]+)\*',r'<i>\1</i>',t)
    return t
def convert(md):
    out=[]; lines=md.split('\n'); i=0; inlist=None
    def close():
        nonlocal inlist
        if inlist: out.append(f'</{inlist}>'); inlist=None
    while i<len(lines):
        l=lines[i]
        if l.startswith('|') and i+1<len(lines) and re.match(r'^\|[\s:|-]+\|$',lines[i+1]):
            close(); head=[c.strip() for c in l.strip('|').split('|')]; out.append('<table><tr>'+''.join(f'<th>{inline(c)}</th>' for c in head)+'</tr>'); i+=2
            while i<len(lines) and lines[i].startswith('|'):
                out.append('<tr>'+''.join(f'<td>{inline(c.strip())}</td>' for c in lines[i].strip('|').split('|'))+'</tr>'); i+=1
            out.append('</table>'); continue
        m=re.match(r'^(#{1,3}) (.*)',l)
        if m: close(); out.append(f'<h{len(m.group(1))}>{inline(m.group(2))}</h{len(m.group(1))}>')
        elif re.match(r'^[-*] ',l):
            if inlist!='ul': close(); out.append('<ul>'); inlist='ul'
            out.append(f'<li>{inline(l[2:])}</li>')
        elif re.match(r'^\d+\. ',l):
            if inlist!='ol': close(); out.append('<ol>'); inlist='ol'
            item=re.sub(r"^\d+\. ","",l); out.append(f'<li>{inline(item)}</li>')
        elif l.strip()=='' : close()
        elif l.strip()=='---': close(); out.append('<hr>')
        else: close(); out.append(f'<p>{inline(l)}</p>')
        i+=1
    close(); return '\n'.join(out)
CSS='@page{size:A4;margin:16mm}body{font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;font-size:11.5px;line-height:1.5;color:#1d2433}h1{font-size:22px;color:#14233a}h2{font-size:15px;color:#14233a;border-bottom:2px solid #1f5fd1;padding-bottom:3px;margin-top:16px}h3{font-size:12.5px;color:#1f5fd1}table{border-collapse:collapse;width:100%;margin:6px 0}th{background:#14233a;color:#fff;text-align:left;padding:4px 7px}td{border-bottom:1px solid #dde2ea;padding:4px 7px;vertical-align:top}code{background:#f1f3f7;padding:0 3px}p{margin:0 0 6px}ul,ol{margin:0 0 6px;padding-left:18px}'
src,dst=sys.argv[1],sys.argv[2]
body=convert(open(src).read())
tmp=pathlib.Path('/tmp/md2pdf_tmp.html'); tmp.write_text(f'<!doctype html><meta charset="utf-8"><style>{CSS}</style>{body}')
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--disable-gpu','--no-pdf-header-footer',f'--print-to-pdf={dst}',f'file://{tmp}'],capture_output=True)
import fitz
d=fitz.open(dst); d.set_metadata({}); d.save(dst+'.tmp',garbage=4,deflate=True); d.close(); pathlib.Path(dst+'.tmp').replace(dst)
print(dst,len(fitz.open(dst)),'pages')
