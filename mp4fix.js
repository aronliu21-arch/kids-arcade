/* Kids Arcade · mp4fix: repack a browser-recorded (fragmented) MP4 into a standard MP4.
   Google Photos refuses or never finishes processing fragmented MP4s, which is what
   MediaRecorder makes on Safari and Chrome. No re-encoding: the same video and sound
   bytes are copied, only the index (moov) is rebuilt and moved to the front.
     KAmp4.fix(blob) -> Promise<Blob>   (returns the input unchanged if it isn't fragmented)
*/
(function(){
  const u32=(d,o)=>((d[o]<<24)>>>0)+(d[o+1]<<16)+(d[o+2]<<8)+d[o+3];
  const s32=(d,o)=>(d[o]<<24)|(d[o+1]<<16)|(d[o+2]<<8)|d[o+3];
  const u64=(d,o)=>u32(d,o)*4294967296+u32(d,o+4);
  const typ=(d,o)=>String.fromCharCode(d[o],d[o+1],d[o+2],d[o+3]);
  // list child boxes in d[start,end)
  function kids(d,start,end){const out=[];let o=start;while(o+8<=end){let sz=u32(d,o),h=8;const t=typ(d,o+4);
    if(sz===1){sz=u64(d,o+8);h=16}else if(sz===0)sz=end-o;if(sz<h||o+sz>end)break;out.push({t,o,sz,h,b:o+h,e:o+sz});o+=sz}return out}
  const find=(d,box,t)=>kids(d,box.b,box.e).find(k=>k.t===t);
  // writer helpers
  const cat=parts=>{let n=0;parts.forEach(p=>n+=p.length);const r=new Uint8Array(n);let o=0;parts.forEach(p=>{r.set(p,o);o+=p.length});return r};
  const be32=v=>new Uint8Array([v>>>24&255,v>>>16&255,v>>>8&255,v&255]);
  const be64=v=>cat([be32(Math.floor(v/4294967296)),be32(v>>>0)]);
  const tag=t=>new Uint8Array([...t].map(c=>c.charCodeAt(0)));
  const box=(t,...p)=>{const body=cat(p);return cat([be32(body.length+8),tag(t),body])};
  const full=(t,v,f,...p)=>box(t,new Uint8Array([v,f>>16&255,f>>8&255,f&255]),...p);
  const raw=(d,k)=>d.subarray(k.o,k.e);
  // patch a duration field inside a copy of mvhd/tkhd/mdhd
  function withDur(d,k,dur){const c=raw(d,k).slice(),v=c[k.h],off={mvhd:[16,24],tkhd:[24,28],mdhd:[16,24]}[k.t][v?1:0]+k.h;
    if(v)c.set(be64(dur),off);else c.set(be32(Math.min(dur,4294967295)),off);return c}

  async function fix(blob){
    if(!blob||!/mp4/.test(blob.type||'')&&blob.type)return blob;
    const d=new Uint8Array(await blob.arrayBuffer()),top=kids(d,0,d.length);
    const moov=top.find(k=>k.t==='moov'),ftyp=top.find(k=>k.t==='ftyp');
    if(!moov||!top.some(k=>k.t==='moof'))return blob; // already standard
    const mvhd=find(d,moov,'mvhd'),movieTS=u32(d,mvhd.b+(d[mvhd.b]?20:12));
    const trex={};const mvex=find(d,moov,'mvex');if(mvex)kids(d,mvex.b,mvex.e).filter(k=>k.t==='trex').forEach(k=>{trex[u32(d,k.b+4)]={dur:u32(d,k.b+12),size:u32(d,k.b+16),flags:u32(d,k.b+20)}});
    const traks=kids(d,moov.b,moov.e).filter(k=>k.t==='trak').map(k=>{const tk=find(d,k,'tkhd'),id=u32(d,tk.b+(d[tk.b]?20:12));
      const mdia=find(d,k,'mdia'),mdhd=find(d,mdia,'mdhd'),hdlr=find(d,mdia,'hdlr');
      return{k,id,mdia,mdhd,ts:u32(d,mdhd.b+(d[mdhd.b]?20:12)),vide:typ(d,hdlr.b+8)==='vide',s:[],t:0}});
    const byId={};traks.forEach(t=>byId[t.id]=t);
    // walk the fragments; samples are taken in file order so sound and picture stay interleaved
    const order=[];
    for(const mf of top.filter(k=>k.t==='moof'))for(const tf of kids(d,mf.b,mf.e).filter(k=>k.t==='traf')){
      const th=find(d,tf,'tfhd');if(!th)continue;const fl=u32(d,th.b)&0xffffff,id=u32(d,th.b+4),T=byId[id];if(!T)continue;const tx=trex[id]||{dur:0,size:0,flags:0};
      let o=th.b+8,base=mf.o;if(fl&1){base=u64(d,o);o+=8}if(fl&2)o+=4;let dDur=tx.dur,dSize=tx.size,dFl=tx.flags;
      if(fl&8){dDur=u32(d,o);o+=4}if(fl&0x10){dSize=u32(d,o);o+=4}if(fl&0x20){dFl=u32(d,o);o+=4}
      // honour the fragment's start time (tfdt) so gaps in the recording keep their timing
      const tdt=find(d,tf,'tfdt');if(tdt){const t0=d[tdt.b]?u64(d,tdt.b+4):u32(d,tdt.b+4);if(T.s.length){const L=T.s[T.s.length-1],gap=t0-T.t;if(L.du+gap>0){L.du+=gap;T.t=t0}}else T.t=t0}
      let pos=null;
      for(const tr of kids(d,tf.b,tf.e).filter(k=>k.t==='trun')){const v=d[tr.b],f=u32(d,tr.b)&0xffffff,n=u32(d,tr.b+4);let q=tr.b+8,first=null;
        if(f&1){pos=base+s32(d,q);q+=4}else if(pos===null)pos=base;if(f&4){first=u32(d,q);q+=4}
        for(let i=0;i<n;i++){let du=dDur,sz=dSize,sf=i===0&&first!==null?first:dFl,ct=0;
          if(f&0x100){du=u32(d,q);q+=4}if(f&0x200){sz=u32(d,q);q+=4}if(f&0x400){sf=u32(d,q);q+=4}if(f&0x800){ct=v?s32(d,q):u32(d,q);q+=4}
          if(pos+sz>d.length)throw new Error('mp4fix: sample outside file');
          const S={pos,sz,du,ct,sync:!(sf&0x10000)};T.s.push(S);T.t+=du;order.push(S);pos+=sz}}}
    if(!order.length)return blob;
    // new mdat payload position for every sample (relative to the start of its data)
    let rel=0;order.forEach(S=>{S.rel=rel;rel+=S.sz});
    const stbl=(T,base)=>{const s=T.s,st=[];s.forEach(x=>{const l=st[st.length-1];if(l&&l[1]===x.du)l[0]++;else st.push([1,x.du])});
      const stsd=raw(d,find(d,find(d,find(d,T.mdia,'minf'),'stbl'),'stsd'));
      const parts=[stsd,full('stts',0,0,be32(st.length),...st.map(([c,du])=>cat([be32(c),be32(du)])))];
      if(s.some(x=>x.ct)){const neg=s.some(x=>x.ct<0),ct=[];s.forEach(x=>{const l=ct[ct.length-1];if(l&&l[1]===x.ct)l[0]++;else ct.push([1,x.ct])});
        parts.push(full('ctts',neg?1:0,0,be32(ct.length),...ct.map(([c,v])=>cat([be32(c),be32(v>>>0)]))))}
      parts.push(full('stsc',0,0,be32(1),be32(1),be32(1),be32(1)));
      parts.push(full('stsz',0,0,be32(0),be32(s.length),...s.map(x=>be32(x.sz))));
      parts.push(big?full('co64',0,0,be32(s.length),...s.map(x=>be64(base+x.rel))):full('stco',0,0,be32(s.length),...s.map(x=>be32(base+x.rel))));
      if(T.vide&&s.some(x=>!x.sync)){const ix=[];s.forEach((x,i)=>{if(x.sync)ix.push(be32(i+1))});parts.push(full('stss',0,0,be32(ix.length),...ix))}
      return box('stbl',...parts)};
    const big=rel+8>4294967295;
    const buildMoov=base=>{let movieDur=0;const tr=traks.filter(T=>T.s.length).map(T=>{const md=T.s.reduce((a,x)=>a+x.du,0),mv=Math.round(md*movieTS/T.ts);movieDur=Math.max(movieDur,mv);
        const minf=find(d,T.mdia,'minf'),minfKids=kids(d,minf.b,minf.e).map(k=>k.t==='stbl'?stbl(T,base):raw(d,k));
        const mdiaKids=kids(d,T.mdia.b,T.mdia.e).map(k=>k.t==='mdhd'?withDur(d,k,md):k.t==='minf'?box('minf',...minfKids):raw(d,k));
        return box('trak',...kids(d,T.k.b,T.k.e).filter(k=>k.t!=='edts').map(k=>k.t==='tkhd'?withDur(d,k,mv):k.t==='mdia'?box('mdia',...mdiaKids):raw(d,k)))});
      return box('moov',withDur(d,mvhd,movieDur),...tr,...kids(d,moov.b,moov.e).filter(k=>k.t!=='mvhd'&&k.t!=='trak'&&k.t!=='mvex').map(k=>raw(d,k)))};
    // always a plain 'isom' brand: Google refuses files still labelled iso5/iso6 (the fragmented brands)
    const head=box('ftyp',tag('isom'),be32(512),tag('isomiso2avc1mp41'));
    const moovLen=buildMoov(0).length,mdatHead=big?16:8,newMoov=buildMoov(head.length+moovLen+mdatHead);
    const out=new Uint8Array(head.length+newMoov.length+mdatHead+rel);let o=0;out.set(head,o);o+=head.length;out.set(newMoov,o);o+=newMoov.length;
    if(big){out.set(be32(1),o);out.set(tag('mdat'),o+4);out.set(be64(rel+16),o+8)}else{out.set(be32(rel+8),o);out.set(tag('mdat'),o+4)}o+=mdatHead;
    order.forEach(S=>{out.set(d.subarray(S.pos,S.pos+S.sz),o+S.rel)});
    return new Blob([out],{type:'video/mp4'})}
  if(typeof window!=='undefined')window.KAmp4={fix};
  if(typeof module!=='undefined')module.exports={fix};
})();
