// ---------- Lucas: every typed spelling test uses words of 5 letters or fewer (he can't spell longer ones yet).
// Long words are dropped and each test is topped up with short words from his spelling ladder.
(function(){
 const fit=w=>typeof w==='string'&&!w.includes(' ')&&w.length<=5;
 const short=[...new Set([].concat(JOIN_T[1],JOIN_T[2],JOIN_T[3]).filter(w=>fit(w)&&w.length>=3))];
 const topUp=(list,n)=>{ const out=list.filter(fit); const extra=shuffle(short.filter(w=>!out.includes(w))); while(out.length<n&&extra.length) out.push(extra.pop()); return out; };
 if(typeof Y2!=='undefined'&&Y2.READ_W){ for(const k in Y2.READ_W) Y2.READ_W[k]=topUp(Y2.READ_W[k],10); }
 if(typeof Y2!=='undefined'&&Y2.READ_HARD){ for(const k in Y2.READ_HARD) Y2.READ_HARD[k]=Y2.READ_HARD[k].filter(fit); }
 // Year 3 "fix the spelling": short look-alike mistakes he can fix
 const FIX_S=[['ket','cat'],['dogg','dog'],['sunn','sun'],['fesh','fish'],['bok','book'],['mune','moon'],['starr','star'],['shipp','ship'],['caik','cake'],['frogg','frog'],['hatt','hat'],['cupp','cup'],['bel','bell'],['nset','nest'],['lammp','lamp'],['swimm','swim'],['brav','brave'],['smil','smile'],['clowd','cloud'],['majic','magic'],['spel','spell'],['tre','tree'],['gren','green'],['blu','blue'],['bote','boat'],['rane','rain'],['snoe','snow']].filter(p=>p.length===2&&fit(p[1]));
 if(typeof Y3!=='undefined'&&Y3.FIX){ const ks=Object.keys(Y3.FIX); ks.forEach((k,i)=>{ const keep=Y3.FIX[k].filter(p=>fit(p[1])); const add=shuffle(FIX_S.filter((p,j)=>j%ks.length===i||ks.length*6>FIX_S.length)).filter(p=>!keep.some(q=>q[1]===p[1])); while(keep.length<6&&add.length) keep.push(add.pop()); Y3.FIX[k]=keep; }); }
 // Year 4 backwards words
 if(typeof Y4!=='undefined'&&Y4.BACK){ Y4.BACK=topUp(Y4.BACK,10); }
})();
