set -e
node server.js & pid=$!
trap 'kill $pid' EXIT
sleep .4
for i in ema?q=lunsumio fda?q=mosunetuzumab~761263~0 drugs?q=CD20;do curl -s "http://localhost:8787/api/$i" > /tmp/rc${i%%\?*} & done
sleep 15
python - <<'PY'
import json,urllib.request
for k in ['fda','ema']:
 r=json.load(open('/tmp/rc'+k))
 docs=r['docs'] if k=='ema' else [y for x in r['rows'] for s in x['sub'] for d in s['docs'] for y in d.get('children',[])]
 print(k,len(docs),[d['type'] for d in docs][:4],flush=True)
 for d in docs:
  if 'quality' in d['type'].lower() or 'public assessment' in d['type']:
   v=json.load(urllib.request.urlopen('http://localhost:8787/api/pdf?q='+d['token']))
   print(len(v['hits']),v['hits'][:1],flush=True)
   break
PY
