'use strict';
const $=id=>document.getElementById(id),glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟\uFE0E','.':''};
const dirs={n:[-33,-31,-18,-14,14,18,31,33],b:[-17,-15,15,17],r:[-16,-1,1,16],k:[-17,-16,-15,-1,1,15,16,17]},on=i=>i>=0&&i<128&&!(i&0x88),side=p=>!p||p==='.'?0:p===p.toUpperCase()?1:-1,sq=i=>'abcdefgh'[i&7]+(8-(i>>4)),index=s=>(8-Number(s[1]))*16+'abcdefgh'.indexOf(s[0]),key=m=>sq(m[0])+sq(m[1])+m[2];
const startFen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function parseFen(fen){const f=fen.trim().split(/\s+/),b=Array(128).fill('.');f[0].split('/').forEach((row,r)=>{let c=0;for(const p of row){if(/[1-8]/.test(p))c+=Number(p);else b[r*16+c++]=p;}});return{b,t:f[1]==='w'?1:-1,c:(f[2].includes('K')?1:0)|(f[2].includes('Q')?2:0)|(f[2].includes('k')?4:0)|(f[2].includes('q')?8:0),ep:f[3]==='-'?-1:index(f[3]),half:Number(f[4]||0),full:Number(f[5]||1)};}
function attacked(s,target,by){for(let f=0;f<128;f++){if(!on(f)||side(s.b[f])!==by)continue;const p=s.b[f].toLowerCase();if(p==='p'){if(target===f-16*by-1||target===f-16*by+1)return true;continue;}for(const d of dirs[p]||dirs.k)for(let t=f+d;on(t);t+=d){if(t===target)return true;if(s.b[t]!=='.'||p==='n'||p==='k')break;}}return false;}
const checked=(s,color=s.t)=>attacked(s,s.b.indexOf(color===1?'K':'k'),-color);
function apply(s,m){const[f,t,promo,flag]=m,b=s.b.slice(),piece=b[f],captured=b[t];let c=s.c;b[f]='.';b[t]=promo?(s.t===1?promo.toUpperCase():promo):piece;if(flag==='ep')b[t+16*s.t]='.';if(flag==='castle'){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rt]=b[rf];b[rf]='.';}if(piece==='K')c&=~3;if(piece==='k')c&=~12;const rookBit={119:1,112:2,7:4,0:8};if(piece.toLowerCase()==='r')c&=~(rookBit[f]||0);if(captured.toLowerCase()==='r')c&=~(rookBit[t]||0);return{b,t:-s.t,c,ep:piece.toLowerCase()==='p'&&Math.abs(t-f)===32?(t+f)/2:-1,half:piece.toLowerCase()==='p'||captured!=='.'||flag==='ep'?0:s.half+1,full:s.full+(s.t===-1?1:0)};}
function pseudo(s){const out=[];for(let f=0;f<128;f++){if(!on(f)||side(s.b[f])!==s.t)continue;const p=s.b[f].toLowerCase(),add=(t,flag='')=>{if(s.b[t].toLowerCase()==='k')return;if(p==='p'&&((t>>4)===0||(t>>4)===7))for(const q of ['q','r','b','n'])out.push([f,t,q,flag]);else out.push([f,t,'',flag]);};if(p==='p'){const t=f-16*s.t;if(on(t)&&s.b[t]==='.'){add(t);const u=t-16*s.t;if((f>>4)===(s.t===1?6:1)&&s.b[u]==='.')add(u);}for(const d of[-1,1]){const u=t+d;if(!on(u))continue;if(side(s.b[u])===-s.t)add(u);else if(u===s.ep&&s.b[u]==='.'&&s.b[u+16*s.t]===(s.t===1?'p':'P'))add(u,'ep');}}else{for(const d of dirs[p]||dirs.k)for(let t=f+d;on(t);t+=d){if(side(s.b[t])===s.t)break;add(t);if(s.b[t]!=='.'||p==='n'||p==='k')break;}const home=s.t===1?116:4,rook=s.t===1?'R':'r',bits=s.t===1?[1,2]:[4,8];if(p==='k'&&f===home&&!checked(s)){if((s.c&bits[0])&&s.b[f+3]===rook&&s.b[f+1]==='.'&&s.b[f+2]==='.'&&!attacked(s,f+1,-s.t)&&!attacked(s,f+2,-s.t))add(f+2,'castle');if((s.c&bits[1])&&s.b[f-4]===rook&&s.b[f-1]==='.'&&s.b[f-2]==='.'&&s.b[f-3]==='.'&&!attacked(s,f-1,-s.t)&&!attacked(s,f-2,-s.t))add(f-2,'castle');}}}return out;}
const legal=s=>pseudo(s).filter(m=>!checked(apply(s,m),s.t));
function san(s,m){const[f,t,promo,flag]=m,p=s.b[f].toUpperCase(),capture=s.b[t]!=='.'||flag==='ep';let text='';if(flag==='castle')text=t>f?'O-O':'O-O-O';else{if(p!=='P'){text=p;const other=legal(s).filter(x=>x[0]!==f&&x[1]===t&&s.b[x[0]]===s.b[f]);if(other.length)text+=!other.some(x=>(x[0]&7)===(f&7))?sq(f)[0]:!other.some(x=>(x[0]>>4)===(f>>4))?sq(f)[1]:sq(f);}else if(capture)text=sq(f)[0];text+=(capture?'x':'')+sq(t)+(promo?'='+promo.toUpperCase():'');}const next=apply(s,m);return text+(checked(next)?legal(next).length?'+':'#':'');}
const positionKey=s=>s.b.join('')+':'+s.t+':'+s.c+':'+(s.ep>=0&&legal(s).some(m=>m[3]==='ep')?s.ep:-1);
function insufficient(s){const ps=[];for(let i=0;i<128;i++)if(on(i)&&s.b[i]!=='.'&&s.b[i].toLowerCase()!=='k')ps.push([s.b[i].toLowerCase(),((i>>4)+(i&7))%2]);return !ps.length||(ps.length===1&&['b','n'].includes(ps[0][0]))||(ps.every(p=>p[0]==='b')&&new Set(ps.map(p=>p[1])).size===1);}
function gameStatus(h){const s=h.at(-1),moves=legal(s),check=checked(s),k=positionKey(s),repeats=h.filter(p=>positionKey(p)===k).length;if(!moves.length)return{done:true,text:check?'Checkmate — '+(s.t===1?'Black':'White')+' wins!':'Draw — stalemate.'};if(insufficient(s))return{done:true,text:'Draw — insufficient material.'};if(s.half>=150||repeats>=5)return{done:true,text:'Draw — '+(s.half>=150?'75-move rule.':'fivefold repetition.')};return{done:false,text:(s.t===1?'White':'Black')+' to move'+(check?' · Check':''),claim:repeats>=3?'threefold repetition':s.half>=100?'50-move rule':''};}
// Original vector artwork, independent of external piece packs.
const shapes={p:'<circle cx="25" cy="14" r="7"/><path d="M19 22 Q25 25 31 22 L34 36 H16 Z"/>',r:'<path d="M12 9 H19 V15 H22 V9 H28 V15 H31 V9 H38 V21 L33 25 L35 36 H15 L17 25 L12 21 Z"/>',n:'<path d="M14 37 Q14 27 23 23 L17 25 L10 22 L20 11 L22 5 L28 10 Q39 12 39 36 Z"/><circle cx="23" cy="15" r="1.7" fill="var(--ink)" stroke="none"/><path d="M28 15 Q33 20 32 29" fill="none"/>',b:'<path d="M25 5 Q42 18 34 27 Q30 30 25 29 Q13 29 14 20 Q16 12 25 5 Z"/><path d="M28 11 L22 20" fill="none" stroke-width="2.8"/><path d="M19 29 H31 L35 36 H15 Z"/>',q:'<circle cx="9" cy="11" r="3"/><circle cx="20" cy="8" r="3"/><circle cx="30" cy="8" r="3"/><circle cx="41" cy="11" r="3"/><path d="M10 15 L17 34 H33 L40 15 L31 23 L29 12 L25 23 L21 12 L19 23 Z"/>',k:'<path d="M25 4 V15 M19 9 H31" fill="none" stroke-width="3.5"/><path d="M25 18 Q15 8 11 19 Q8 25 18 30 L17 36 H33 L32 30 Q42 25 39 19 Q35 8 25 18 Z"/><path d="M19 29 H31" fill="none"/>'};
function pieceSVG(p){const white=side(p)===1,fill=white?'#fffef7':'#333633',stroke=white?'#424940':'#101510',ink=white?'#424940':'#e6e9df';return `<svg viewBox="0 0 50 50" style="--ink:${ink}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shapes[p.toLowerCase()]}<path d="M15 35 H35 L38 40 H12 Z"/><rect x="9" y="40" width="32" height="5" rx="2"/><path d="M14 39 H36" stroke="${white?'#b8bfb2':'#697169'}" fill="none"/></g></svg>`;}
const edits={ep:{name:'En passant',title:'GHOST CAPTURE',voice:'En passant!',detail:'The phantom pawn strike',color:'#67e8f9',icon:'♟',piece:'P'},fork:{name:'Royal fork',title:'ROYAL FORK',voice:'Double attack!',detail:'King and queen attacked',color:'#c4a4ff',icon:'♞',piece:'N'},rookmate:{name:'Rook checkmate',title:'THE ROOK!',voice:'The rook!',detail:'The final blow',color:'#ffbb63',icon:'♜',piece:'R'},mate:{name:'Checkmate',title:'CHECKMATE',voice:'Game over!',detail:'No escape',color:'#ff646d',icon:'♚',piece:'K'},promo:{name:'Promotion',title:'ASCENSION',voice:'Promotion!',detail:'A new piece enters the game',color:'#ffe07a',icon:'♛',piece:'Q'},opera:{name:'Morphy’s Opera Game',title:'IMMORTAL ROOK',voice:'The rook!',detail:'Paul Morphy · Opera Game finish',color:'#ffb96a',icon:'♜',piece:'R'},sac:{name:'Opera queen sacrifice',title:'QUEEN SACRIFICE',voice:'The queen!',detail:'Morphy’s famous queen offer',color:'#ff7dd7',icon:'♛',piece:'Q'}};
Object.assign(edits,{
 brilliant:{name:'Brilliant move !!',title:'BRILLIANT !!',voice:'Brilliant!',detail:'A sacrifice with a proven tactical payoff',color:'#26a9cf',icon:'!!',piece:'Q'},
 legaltrap:{name:'Légal’s trap',title:'THE QUEEN BAIT',voice:'Queen bait!',detail:'Légal’s famous mating trap',color:'#b8a0ff',icon:'♞',piece:'N'},
 smother:{name:'Smothered mate setup',title:'PHILIDOR’S LEGACY',voice:'Smothered mate!',detail:'Queen sacrifice sets up the knight',color:'#ffbb63',icon:'♞',piece:'Q'}
});
const checkmateSource='checkmate.mp4';
const brilliantSource='brilliant.m4a';
const builtinVideos={mate:checkmateSource,rookmate:checkmateSource,opera:checkmateSource,sac:'morphy.mp4',legaltrap:'legal-trap.mp4',smother:'smothered.mp4'};
const legalLine=['e2e4','e7e5','g1f3','d7d6','f1c4','c8g4','b1c3','g7g6','f3e5','g4d1','c4f7','e8e7','c3d5'];
const smotherFen='5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1';
const opera=['e2e4','e7e5','g1f3','d7d6','d2d4','c8g4','d4e5','g4f3','d1f3','d6e5','f1c4','g8f6','f3b3','d8e7','b1c3','c7c6','c1g5','b7b5','c3b5','c6b5','c4b5','b8d7','e1c1','a8d8','d1d7','d8d7','h1d1','e7e6','b5d7','f6d7','b3b8','d7b8','d1d8'];
const challenges=[{name:'The Opera Game',icon:'♜',hint:'Rd8# — rook finish',moves:opera.slice(0,-1),test:'d1d8',event:'opera'},{name:'Queen sacrifice',icon:'♛',hint:'Qb8+ — Morphy’s queen offer',moves:opera.slice(0,-3),test:'b3b8',event:'sac'},{name:'Royal fork',icon:'♞',hint:'Nc7+ — attack king and queen',fen:'q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',test:'b5c7',event:'fork'},{name:'Ghost capture',icon:'♟',hint:'exd6 — en passant',moves:['e2e4','a7a6','e4e5','d7d5'],test:'e5d6',event:'ep'},{name:'Promotion',icon:'♛',hint:'a8=Q — promote your pawn',fen:'7k/P7/8/8/8/8/8/7K w - - 0 1',test:'a7a8q',event:'promo'},{name:'Fool’s mate',icon:'♚',hint:'Qh4# — finish as Black',moves:['f2f3','e7e5','g2g4'],test:'d8h4',event:'mate'}];
challenges.push({name:'Légal’s trap',icon:'♞',hint:'Nxe5 — offer the queen',moves:legalLine.slice(0,8),test:'f3e5',event:'legaltrap'}, {name:'Philidor’s legacy',icon:'♞',hint:'Qg8+ — queen sacrifice, then Nf7#',fen:smotherFen,test:'b3g8',event:'smother'});
// A conservative tactical classifier, not Chess.com Game Review.
const material={p:1,n:3,b:3,r:5,q:9,k:100,'.':0};
function balance(s,color){let n=0;for(let i=0;i<128;i++)if(on(i)&&s.b[i]!=='.'&&s.b[i].toLowerCase()!=='k')n+=material[s.b[i].toLowerCase()]*side(s.b[i])*color;return n;}
function isBrilliant(s,m,next){
  const color=s.t,initial=balance(s,color),replies=legal(next);
  if(!replies.some(r=>{const v=material[next.b[r[1]].toLowerCase()];return v>=3&&v<100&&balance(apply(next,r),color)<initial-0.5;}))return false;
  // Require a genuine new offer: the moved piece, or a previously safe piece exposed by the move.
  const oldCaptures=new Set(legal({...s,t:-color,ep:-1}).filter(r=>side(s.b[r[1]])===color).map(r=>r[1]));
  const offers=replies.filter(r=>{
    const target=r[1],v=material[next.b[target].toLowerCase()];
    if(v<3||v>=100||(target!==m[1]&&oldCaptures.has(target)))return false;
    const accepted=apply(next,r);
    if(balance(accepted,color)>=initial-0.5)return false;
    // Ordinary trades or immediately profitable recaptures are not sacrifices.
    return !legal(accepted).some(x=>x[1]===target&&balance(apply(accepted,x),color)>=initial-0.5);
  });
  if(!offers.length)return false;
  let budget=22000;
  function mateProof(pos,plies){
    if(--budget<0)return false;
    const moves=legal(pos);if(!moves.length)return checked(pos)&&pos.t!==color;
    if(!plies)return false;
    if(pos.t===color)return moves.some(x=>{const n=apply(pos,x);return checked(n)&&mateProof(n,plies-1);});
    return moves.every(x=>mateProof(apply(pos,x),plies-1));
  }
  if(mateProof(next,4))return true;
  // Also recognize tactical material-winning sacrifices, with every legal defence considered.
  // Require a two-pawn net gain after the opponent's last reply, not just a hanging piece.
  budget=10000;
  function materialProof(pos,plies){
    if(--budget<0)return false;
    const moves=legal(pos);if(!moves.length)return checked(pos)&&pos.t!==color;
    if(!plies)return balance(pos,color)>=initial+2&&!checked(pos);
    const value=x=>material[pos.b[x[1]].toLowerCase()]+(x[2]?material[x[2]]-1:0);
    moves.sort((a,b)=>value(b)-value(a));
    if(pos.t!==color)return moves.every(x=>materialProof(apply(pos,x),plies-1));
    return moves.some(x=>{const n=apply(pos,x);return (value(x)>0||x[3]==='ep'||checked(n))&&materialProof(n,plies-1);});
  }
  return materialProof(next,5);
}
function detect(s,m,next,ks){const p=s.b[m[0]].toLowerCase(),out=[];if(m[3]==='ep')out.push('ep');if(m[2])out.push('promo');if(p==='n'){const a=dirs.n.map(d=>m[1]+d).filter(on).map(i=>next.b[i]).filter(x=>side(x)===next.t).map(x=>x.toLowerCase());if(a.includes('k')&&a.includes('q'))out.push('fork');}if(checked(next)&&!legal(next).length)out.push(p==='r'?'rookmate':'mate');if(isBrilliant(s,m,next))out.push('brilliant');if(ks.join(' ')===legalLine.slice(0,9).join(' '))out.push('legaltrap');if(s.b.join('')===parseFen(smotherFen).b.join('')&&key(m)==='b3g8')out.push('smother');if(ks.join(' ')===opera.slice(0,-2).join(' '))out.push('sac');if(ks.join(' ')===opera.join(' '))out.push('opera');return out;}
let hist=[parseFen(startFen)],records=[],baseline=1,selected=-1,pending=null,claimed='',flipped=false,sound=true,effects=true,hint='Play a legal move.',audioCtx=null,activeAudio=null,reactionTimer=0,mode='local',peer=null,conn=null,room='',mySide=1,ready=false,netEpoch=0,awaiting=false;const media={};
const state=()=>hist.at(-1),canPlay=()=>!gameStatus(hist).done&&!claimed&&(mode==='local'||(mode==='practice'&&!practiceBusy&&!practiceDone&&state().t===practiceSide)||(mode==='online'&&ready&&!awaiting&&state().t===mySide));
let brilliantAudio=null,brilliantAudioEpoch=0;
function stopBrilliantSound(){brilliantAudioEpoch++;if(brilliantAudio){brilliantAudio.pause();brilliantAudio=null;}$('brilliantReplay').hidden=true;}
function playBrilliantSound(){
  stopBrilliantSound();if(!sound)return;
  const audio=new Audio(media.brilliant?.audio?.url||brilliantSource),epoch=brilliantAudioEpoch;
  brilliantAudio=audio;audio.volume=1;audio.preload='auto';
  const attempt=()=>{audio.play().then(()=>{if(epoch===brilliantAudioEpoch)$('brilliantReplay').hidden=true;}).catch(()=>{if(epoch===brilliantAudioEpoch)$('brilliantReplay').hidden=false;});};
  audio.onended=()=>{if(epoch===brilliantAudioEpoch)stopBrilliantSound();};
  $('brilliantReplay').onclick=attempt;attempt();
}
function reset(fen=startFen){$('impactLayer').replaceChildren();stopBrilliantSound();closeMovie();stopReaction();hist=[parseFen(fen)];records=[];baseline=1;selected=-1;pending=null;claimed='';hint='Play a legal move.';}
let movieEpoch=0;
function closeMovie(){if(activeAudio){activeAudio.pause();activeAudio=null;}movieEpoch++;const v=$('movieVideo');v.pause();$('movie').hidden=true;$('moviePlay').hidden=true;}
function showMovie(type,brilliant=false){const m=media[type]||{},source=m.clip?.type.startsWith('video/')?m.clip.url:builtinVideos[type];if(!source)return false;stopReaction();closeMovie();const seq=movieEpoch,v=$('movieVideo');$('movieLabel').textContent=(brilliant?'BRILLIANT !!  /  ':'')+edits[type].title;v.src=source;v.muted=!sound||!!m.audio||brilliant;$('movie').hidden=false;$('moviePlay').hidden=true;v.onended=()=>{if(seq===movieEpoch)closeMovie();};v.onerror=()=>{if(seq===movieEpoch){closeMovie();reaction(type,true,brilliant);}};const play=()=>{v.play().then(()=>{if(seq!==movieEpoch)return;$('moviePlay').hidden=true;if(m.audio&&sound&&!brilliant){activeAudio=new Audio(m.audio.url);activeAudio.play().catch(()=>{});}}).catch(()=>{if(seq===movieEpoch)$('moviePlay').hidden=false;});};$('moviePlay').onclick=play;play();return true;}
function stopReaction(){clearTimeout(reactionTimer);$('reaction').classList.remove('show');$('wrap').classList.remove('shake');$('clipVideo').pause();$('clipVideo').hidden=true;$('clipImage').hidden=true;if(activeAudio){activeAudio.pause();activeAudio=null;}if('speechSynthesis' in window)speechSynthesis.cancel();}
function unlockAudio(){if(!sound)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});}catch{}}
function tone(f,end,offset,duration,type='triangle',volume=.1){if(!sound||!audioCtx)return;const t=audioCtx.currentTime+offset,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+duration+.01);}
function impactNoise(offset=0,duration=.18,volume=.12){if(!sound||!audioCtx)return;const n=Math.floor(audioCtx.sampleRate*duration),b=audioCtx.createBuffer(1,n,audioCtx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;const s=audioCtx.createBufferSource(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();f.type='lowpass';f.frequency.value=1300;s.buffer=b;g.gain.value=volume;s.connect(f).connect(g).connect(audioCtx.destination);s.start(audioCtx.currentTime+offset);}
function synth(type){unlockAudio();if(!sound)return;switch(type){case 'fork':tone(390,720,0,.13,'square',.07);tone(720,1100,.15,.13,'square',.06);tone(160,45,.29,.45,'sawtooth',.16);break;case 'ep':tone(1500,100,0,.38,'sine',.14);impactNoise(.25,.22,.17);break;case 'promo':[262,330,392,523,784].forEach((f,i)=>tone(f,f,i*.08,.42,'triangle',.07));break;case 'brilliant':tone(440,880,0,.24,'triangle',.13);tone(880,1320,.22,.3,'triangle',.11);tone(110,35,.33,.6,'sine',.22);break;case 'legaltrap':case 'smother':case 'sac':tone(420,65,0,.6,'sawtooth',.1);tone(60,30,.32,.5,'sine',.22);impactNoise(.32);break;case 'opera':case 'rookmate':tone(130,38,0,.5,'sawtooth',.15);impactNoise(.02,.28,.2);tone(523,523,.24,.25,'triangle',.08);tone(784,784,.35,.4,'triangle',.07);break;default:tone(85,30,0,.6,'sine',.24);impactNoise(0,.35,.2);tone(200,40,.14,.5,'sawtooth',.08);}}
function say(type){if(sound&&$('voice').checked&&'speechSynthesis'in window){const u=new SpeechSynthesisUtterance(edits[type].voice);u.rate=.86;u.pitch=.74;u.volume=.9;speechSynthesis.speak(u);}}
function reaction(type,skipMovie=false,brilliant=false){if(!effects)return;if(type==='brilliant'&&!brilliant){playBrilliantSound();brilliant=true;}if(!skipMovie&&showMovie(type,brilliant))return;stopReaction();const e=edits[type],r=$('reaction'),m=media[type]||{};$('wrap').style.setProperty('--fx',e.color);$('reactKicker').textContent=e.name;$('reactTitle').textContent=e.title;$('reactDetail').textContent=e.detail;$('reactionArt').innerHTML=pieceSVG(e.piece);if(m.clip){if(m.clip.type.startsWith('video/')){const v=$('clipVideo');v.src=m.clip.url;v.hidden=false;v.muted=!sound||!!m.audio||brilliant;v.currentTime=0;v.play().catch(()=>{v.hidden=true;});}else{$('clipImage').src=m.clip.url;$('clipImage').hidden=false;}}if(!brilliant){if(m.audio&&sound){activeAudio=new Audio(m.audio.url);activeAudio.play().catch(()=>synth(type));}else if(!m.clip?.type.startsWith('video/')){synth(type);say(type);}}void r.offsetWidth;r.classList.add('show');$('wrap').classList.add('shake');reactionTimer=setTimeout(stopReaction,1700);}
function burstAt(i,type){if(!effects)return;const j=displayIndex(i),el=$('particles');$('wrap').style.setProperty('--fx',type?edits[type].color:'#e4eacb');for(let k=0;k<(type?24:9);k++){const p=document.createElement('i'),a=k*2.39996,r=30+Math.random()*95;p.className='particle';p.style.left=((j%8+.5)*12.5)+'%';p.style.top=((Math.floor(j/8)+.5)*12.5)+'%';p.style.setProperty('--dx',Math.cos(a)*r+'px');p.style.setProperty('--dy',Math.sin(a)*r+'px');el.append(p);setTimeout(()=>p.remove(),750);}}
const displayIndex=i=>flipped?63-((i>>4)*8+(i&7)):(i>>4)*8+(i&7);
function slide(m,captured,type){const dest=$('board').querySelector(`[data-square="${m[1]}"] .piece`);if(!dest)return;const f=displayIndex(m[0]),t=displayIndex(m[1]),dx=(f%8-t%8)*100/(Number($('pieceSize').value)/100),dy=(Math.floor(f/8)-Math.floor(t/8))*100/(Number($('pieceSize').value)/100);const anim=dest.animate([{transform:`translate(${dx}%,${dy}%)`},{transform:'translate(0,0)'}],{duration:180,easing:'cubic-bezier(.15,.75,.3,1)'});anim.onfinish=()=>{if(type&&effects&&dest.isConnected)dest.classList.add('special',type);};if(captured!=='.'&&effects){const ghost=document.createElement('div'),c=displayIndex(m[3]==='ep'?m[1]-16*state().t:m[1]);ghost.className='capture-ghost';ghost.style.cssText=`width:12.5%;height:12.5%;left:${c%8*12.5}%;top:${Math.floor(c/8)*12.5}%`;ghost.innerHTML=pieceSVG(captured);$('particles').append(ghost);setTimeout(()=>ghost.remove(),400);}}

function cinematicImpact(m,type,captured,inCheck){if(!effects||(!type&&captured==='.'&&!inCheck))return;const layer=$('impactLayer'),a=displayIndex(m[0]),b=displayIndex(m[1]),x=(b%8+.5)*12.5,y=(Math.floor(b/8)+.5)*12.5,fromX=(a%8+.5)*12.5,fromY=(Math.floor(a/8)+.5)*12.5,quality=$('intensity').value;layer.replaceChildren();const color=type?edits[type].color:inCheck?'#ff646d':'#fff0c1';layer.style.setProperty('--impact',color);const spawn=(className,style)=>{const e=document.createElement('i');e.className=className;Object.assign(e.style,style);layer.append(e);setTimeout(()=>e.remove(),1800);return e;};const pos={left:x+'%',top:y+'%'};const dx=x-fromX,dy=y-fromY;const trail=spawn('fx-trail',{left:fromX+'%',top:fromY+'%',width:Math.hypot(dx,dy)+'%',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});for(let n=0;n<(quality==='maximum'?4:quality==='subtle'?1:3);n++){const r=spawn('fx-ring',pos);r.style.animationDelay=n*95+'ms';}if(quality!=='subtle'){for(let n=0;n<(quality==='maximum'?42:22);n++){const a=n*2.39996;const streak=spawn('fx-streak',pos);streak.style.setProperty('--angle',a+'rad');streak.style.setProperty('--distance',(35+Math.random()*110)+'px');streak.style.animationDelay=(n%5)*20+'ms';}spawn('fx-vignette',{});if(type==='brilliant'||type==='sac'||type==='smother'||type==='fork'){const b=document.createElement('div');b.className='fx-banner';b.textContent=type==='brilliant'?'!!  BRILLIANT MOVE':edits[type].title;layer.append(b);setTimeout(()=>b.remove(),1750);}}}

function commit(m,quiet=false){const s=state(),next=apply(s,m),notation=san(s,m),captured=m[3]==='ep'?(s.t===1?'p':'P'):s.b[m[1]],ks=[...records.map(r=>r.key),key(m)],ev=quiet?[]:detect(s,m,next,ks);hist.push(next);records.push({m,key:key(m),label:s.full+(s.t===1?'. ':'... ')+notation,san:notation,number:s.full,color:s.t,captured,ev});selected=-1;pending=null;claimed='';if(!quiet){hint='';render();const brilliant=ev.includes('brilliant'),e=ev.at(-1);slide(m,captured,brilliant?'brilliant':e);cinematicImpact(m,brilliant?'brilliant':e,captured,checked(next));if(brilliant){playBrilliantSound();if(effects){burstAt(m[1],'brilliant');if(e!=='brilliant')reaction(e,false,true);}}else if(e&&effects){burstAt(m[1],e);if(checked(next)&&!legal(next).length){stopBrilliantSound();reaction('mate');}else reaction(e);}else if(sound&&!brilliantAudio){unlockAudio();tone(captured!=='.'?180:290,captured!=='.'?65:160,0,.075,'triangle',.10);if(captured!=='.')impactNoise(0,.12,.1);}if(captured!=='.'&&!e)burstAt(m[1]);}}
function play(m){if(!canPlay())return;const found=legal(state()).find(x=>key(x)===key(m));if(!found)return;unlockAudio();if(mode==='practice'){practicePlay(found);return;}if(mode==='local'){commit(found);return;}if(mySide===1){const ply=records.length;commit(found);send({type:'move',ply,move:key(found)});}else{awaiting=true;selected=-1;pending=null;send({type:'request',ply:records.length,move:key(found)});render();}}
function choose(i){if(!canPlay()||pending)return;const s=state();if(side(s.b[i])===s.t){selected=selected===i?-1:i;render();return;}const choices=legal(s).filter(m=>m[0]===selected&&m[1]===i);if(choices.length>1){pending=choices;render();}else if(choices.length===1)play(choices[0]);else{selected=-1;render();}}
function loadChallenge(c){if(mode!=='local')return;reset(c.fen||startFen);for(const k of c.moves||[]){const m=legal(state()).find(x=>key(x)===k);if(!m){hint='Invalid training position.';render();return;}commit(m,true);}baseline=hist.length;flipped=state().t===-1;hint=c.hint;render();}
function render(){const s=state(),status=gameStatus(hist),last=records.at(-1),allowed=!status.done&&!claimed&&(mode==='local'||(mode==='practice'&&!practiceBusy&&!practiceDone&&s.t===practiceSide)||(mode==='online'&&ready&&!awaiting&&s.t===mySide)),targets=allowed?legal(s).filter(m=>m[0]===selected).map(m=>m[1]):[],check=checked(s);$('board').replaceChildren();for(let j=0;j<64;j++){const v=flipped?63-j:j,i=(v>>3)*16+(v&7),p=s.b[i],b=document.createElement('button');b.type='button';b.dataset.square=i;b.className='square'+(((j>>3)+(j&7))%2?' dark':'')+(last&&last.m.slice(0,2).includes(i)?' last':'')+(selected===i?' selected':'')+(targets.includes(i)?' target':'')+(p!=='.'?' occupied':'')+(check&&i===s.b.indexOf(s.t===1?'K':'k')?' check':'');b.setAttribute('aria-label',sq(i)+' '+(p==='.'?'empty':(side(p)===1?'white ':'black ')+({k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'})[p.toLowerCase()]));b.onclick=()=>choose(i);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(!canPlay())return;const raw=e.dataTransfer.getData('text/plain');if(!/^\d+$/.test(raw))return;const f=Number(raw);if(on(f)&&side(s.b[f])===s.t){selected=f;choose(i);}};if(p!=='.'){const span=document.createElement('span');span.className='piece';span.innerHTML=pieceSVG(p);span.draggable=allowed&&side(p)===s.t;span.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';};b.append(span);}if(last?.ev.includes('brilliant')&&last.m[1]===i){const badge=document.createElement('span');badge.className='brilliant-badge';badge.textContent='!!';badge.title='Brilliant move';badge.setAttribute('aria-label','Brilliant move');b.append(badge);b.classList.add('brilliant-square');}if(j%8===0){const t=document.createElement('span');t.className='coord rank';t.textContent=8-(i>>4);b.append(t);}if(j>>3===7){const t=document.createElement('span');t.className='coord file';t.textContent=sq(i)[0];b.append(t);}$('board').append(b);}
$('status').textContent=claimed||status.text;$('hint').textContent=mode==='online'&&!ready?'Waiting for a connection…':awaiting?'Confirming move…':hint||'Find the next tactic.';$('lastMove').textContent=last?last.san+(last.ev.includes('brilliant')?' !!':''):'—';$('lastMove').classList.toggle('brilliant-text',!!last?.ev.includes('brilliant'));$('count').textContent=records.reduce((n,r)=>n+r.ev.length,0)+' edits';$('undo').disabled=mode!=='local'||hist.length<=baseline;$('claim').hidden=mode==='practice'||!status.claim||!!claimed||status.done||(mode==='online'&&(!ready||s.t!==mySide));$('claim').textContent='Claim draw'+(status.claim?' · '+status.claim:'');$('resign').disabled=mode==='practice'||!!claimed||status.done||(mode==='online'&&!ready);const bottom=flipped?-1:1,top=-bottom;for(const [prefix,color] of [['top',top],['bottom',bottom]]){$(prefix+'Name').textContent=(color===1?'White':'Black')+(mode==='online'?(color===mySide?' · You':' · Opponent'):'');$(prefix+'Turn').textContent=s.t===color&&!claimed&&!status.done?'TO MOVE':'WAITING';$(prefix+'Turn').classList.toggle('active',s.t===color&&!claimed&&!status.done);$(prefix+'Caps').textContent=records.filter(r=>r.color===color&&r.captured!=='.').map(r=>glyph[r.captured]).join(' ');}
$('moves').replaceChildren();const groups=new Map();for(const r of records){if(!groups.has(r.number))groups.set(r.number,['','']);groups.get(r.number)[r.color===1?0:1]=r.san+(r.ev.includes('brilliant')?' !!':'');}for(const [n,p]of groups){const d=document.createElement('div');d.className='move-row';for(const val of [n+'.',p[0],p[1]]){const sp=document.createElement('span');sp.textContent=val;if(val.endsWith(' !!'))sp.classList.add('brilliant-text');d.append(sp);}$('moves').append(d);}if(!records.length){const d=document.createElement('div');d.className='empty';d.textContent='Your move history appears here.';$('moves').append(d);}$('moves').scrollTop=$('moves').scrollHeight;$('events').replaceChildren();for(const r of records.slice().reverse()){for(const e of r.ev.slice().reverse()){const d=document.createElement('div');d.className='event';const a=document.createElement('b'),b=document.createElement('span');a.textContent=edits[e].icon+' '+edits[e].name;b.textContent=r.san;d.append(a,b);$('events').append(d);}}$('promote').hidden=!pending;$('promotionButtons').replaceChildren();if(pending){for(const m of pending){const b=document.createElement('button');b.textContent=glyph[s.t===1?m[2].toUpperCase():m[2]];b.onclick=()=>play(m);$('promotionButtons').append(b);}const b=document.createElement('button');b.textContent='Cancel';b.onclick=()=>{pending=null;render();};$('promotionButtons').append(b);}document.querySelectorAll('.challenge button').forEach(b=>b.disabled=mode!=='local');}

const immortal=['e2e4','e7e5','f2f4','e5f4','f1c4','d8h4','e1f1','b7b5','c4b5','g8f6','g1f3','h4h6','d2d3','f6h5','f3h4','h6g5','h4f5','c7c6','g2g4','h5f6','h1g1','c6b5','h2h4','g5g6','h4h5','g6g5','d1f3','f6g8','c1f4','g5f6','b1c3','f8c5','c3d5','f6b2','f4d6','c5g1','e4e5','b2a1','f1e2','b8a6','f5g7','e8d8','f3f6','g8f6','d6e7'];
const puzzles=[
 {name:'Morphy’s Opera Game',moves:opera.slice(0,-3),line:opera.slice(-3),clue:'Offer your queen to divert the knight from d7.',finish:'The knight is deflected, opening the d-file for the rook.'},
 {name:'Philidor’s smothered mate',fen:smotherFen,line:['b3g8','f8g8','h6f7'],clue:'Force the rook onto g8, trapping its own king.',finish:'The knight delivers mate while the king is boxed in by its own pieces.'},
 {name:'The Immortal Game',moves:immortal.slice(0,-3),line:immortal.slice(-3),clue:'Offer your queen to pull the knight away from g8.',finish:'The bishop gives mate after the knight takes the queen.'},
 {name:'Boden’s mate · training position',fen:'5bk1/8/8/q4b2/8/8/PP1N4/2KR4 b - - 0 1',line:['a5c3','b2c3','f8a3'],clue:'Open the diagonal to the white king with a queen offer.',finish:'Two bishops crossfire the king after its pawn is forced away.'},
 {name:'Smothered mate · Black',fen:'6k1/8/1q6/8/8/7n/6PP/5R1K b - - 0 1',line:['b6g1','f1g1','h3f2'],clue:'Use your queen to make the white rook block the king’s escape.',finish:'The black knight delivers the smothered mate.'}
];
let practiceIndex=0,practicePly=0,practiceSide=1,practiceBusy=false,practiceDone=false,practiceHintLevel=0,practiceEpoch=0,practiceTimer=0,solved=new Set();
function cancelPractice(){practiceEpoch++;clearTimeout(practiceTimer);practiceBusy=false;practiceDone=false;practicePly=0;practiceHintLevel=0;}
function practiceUI(){if(mode!=='practice')return;const p=puzzles[practiceIndex];$('practiceSelect').value=String(practiceIndex);$('practiceTitle').textContent=p.name;$('practiceScore').textContent=solved.size+' / '+puzzles.length;$('practiceProgress').style.width=(solved.size/puzzles.length*100)+'%';$('practiceTask').textContent=practiceDone?'✓ Combination complete!':practiceBusy?'Opponent is preparing a reply…':practicePly===0?(practiceSide===1?'White':'Black')+' to play — find the brilliant sacrifice.':'Finish the combination with checkmate.';$('practiceHint').disabled=practiceBusy||practiceDone;$('practiceNext').disabled=false;}
function loadPractice(i){cancelPractice();practiceIndex=(i+puzzles.length)%puzzles.length;const p=puzzles[practiceIndex];reset(p.fen||startFen);for(const k of p.moves||[]){const m=legal(state()).find(x=>key(x)===k);if(!m){$('practiceFeedback').textContent='Position unavailable.';return;}commit(m,true);}baseline=hist.length;practiceSide=state().t;flipped=practiceSide===-1;hint='Find the sacrifice. Hints are available.';$('practiceFeedback').textContent='';render();practiceUI();}
function revealPracticeHint(){if(practiceBusy||practiceDone)return;const p=puzzles[practiceIndex],m=legal(state()).find(x=>key(x)===p.line[practicePly]);if(!m)return;practiceHintLevel++;selected=m[0];render();$('practiceFeedback').textContent=practiceHintLevel===1?(practicePly===0?p.clue:'Look for a check that leaves no escape.'):'Play '+san(state(),m)+' ('+sq(m[0])+' → '+sq(m[1])+').';if(practiceHintLevel>1)$('board').querySelector('[data-square="'+m[1]+'"]')?.classList.add('practice-target');}
function practicePlay(m){const p=puzzles[practiceIndex];if(practiceBusy||practiceDone)return;if(key(m)!==p.line[practicePly]){selected=-1;pending=null;render();$('practiceFeedback').textContent='Legal move, but not the combination here. Try another move or use a hint.';return;}practiceHintLevel=0;practicePly++;practiceBusy=true;commit(m);if(practicePly===p.line.length){practiceBusy=false;practiceDone=true;solved.add(practiceIndex);$('practiceFeedback').textContent=p.finish;practiceUI();render();return;}$('practiceFeedback').textContent='Brilliant !! — now watch the forced reply.';practiceUI();const epoch=practiceEpoch;const reply=()=>{if(epoch!==practiceEpoch||mode!=='practice')return;if(!$('movie').hidden){practiceTimer=setTimeout(reply,250);return;}const r=legal(state()).find(x=>key(x)===p.line[practicePly]);if(!r){practiceBusy=false;render();$('practiceFeedback').textContent='Reply unavailable. Retry the puzzle.';return;}practicePly++;commit(r);practiceBusy=false;hint='Finish the tactic!';render();practiceUI();$('practiceFeedback').textContent='Now find the final checkmate.';};practiceTimer=setTimeout(reply,2400);}

// Online: host owns the match, guest sends requests. Both validate every move.
function send(data){if(conn?.open)conn.send(data);}
function netMessage(t){$('netStatus').textContent=t;}
function roomUI(){const active=mode==='online',pr=mode==='practice';$('localTab').classList.toggle('active',mode==='local');$('practiceTab').classList.toggle('active',pr);$('practicePanel').hidden=!pr;$('onlineTab').classList.toggle('active',active);$('localPanel').hidden=mode!=='local';$('onlinePanel').hidden=!active;$('roomInfo').hidden=!room;$('roomCode').textContent=room;$('createRoom').disabled=!!peer;$('joinRoom').disabled=!!peer;$('roomInput').disabled=!!peer;$('modeBadge').textContent=active?(ready?'● Online match':'○ Online lobby'):pr?'◆ Brilliant practice':'● Local game';}
function disconnect(){stopBrilliantSound();closeMovie();netEpoch++;const c=conn,p=peer;conn=null;peer=null;room='';ready=false;awaiting=false;if(c)c.close();if(p)p.destroy();}
function switchMode(next){if(mode===next)return;cancelPractice();disconnect();mode=next;flipped=false;mySide=1;reset();netMessage('');roomUI();if(next==='practice')loadPractice(practiceIndex);else render();}
function failNetwork(message){disconnect();netMessage(message);roomUI();render();}
function randomCode(){const a=new Uint32Array(2);crypto.getRandomValues(a);return (a[0].toString(36)+a[1].toString(36)).toUpperCase().slice(0,10);}
function hostCode(code){return 'chessedit-v5-'+code.toLowerCase();}
function beginRoom(isHost,code){if(peer)return;unlockAudio();if(typeof Peer==='undefined'){netMessage('PeerJS failed to load. Check your internet connection.');return;}const generation=++netEpoch;room=code;mySide=isHost?1:-1;flipped=!isHost;reset();netMessage(isHost?'Creating room…':'Connecting to room…');try{peer=isHost?new Peer(hostCode(code)):new Peer();}catch(e){failNetwork('Could not start online play.');return;}roomUI();render();const live=()=>generation===netEpoch;const timeout=setTimeout(()=>{if(live()&&!ready&&(!isHost||!peer?.open))failNetwork('Connection timed out. Check the code or try a different network.');},25000);
peer.on('open',()=>{if(!live())return;if(isHost)netMessage('Share this code. Waiting for Black…');else attach(peer.connect(hostCode(code),{reliable:true,serialization:'json'}),false,generation);});
peer.on('connection',c=>{if(!live()||!isHost||conn){c.close();return;}attach(c,true,generation);});peer.on('error',e=>{if(!live())return;clearTimeout(timeout);if(ready){netMessage('Signaling error: '+(e.type||'network error')+'. Current connection may still work.');return;}failNetwork(e.type==='peer-unavailable'?'Room not found. Ask your friend to create a new room.':e.type==='unavailable-id'?'Room code already exists. Create another room.':'Online connection failed: '+(e.type||'network error'));});peer.on('disconnected',()=>{if(live()&&!ready)failNetwork('Signaling disconnected. Please retry.');});}
function attach(c,isHost,generation){conn=c;const live=()=>generation===netEpoch&&conn===c;c.on('open',()=>{if(!live())return;if(isHost){ready=true;send({type:'start',version:2});netMessage('Opponent connected. You are White.');}else netMessage('Waiting for match start…');roomUI();render();});c.on('data',d=>{if(!live()||!d||typeof d!=='object')return;if(d.type==='start'&&!isHost&&!ready&&d.version===2){ready=true;reset();netMessage('Connected. You are Black.');roomUI();render();return;}if(!ready)return;if(d.type==='move'&&!isHost){const m=d.ply===records.length&&typeof d.move==='string'?legal(state()).find(x=>key(x)===d.move):null;if(!m||gameStatus(hist).done||claimed){failNetwork('Move sync failed. Start a new room.');return;}awaiting=false;commit(m);return;}if(d.type==='request'&&isHost){const m=d.ply===records.length&&state().t===-1&&!claimed&&!gameStatus(hist).done&&typeof d.move==='string'?legal(state()).find(x=>key(x)===d.move):null;if(!m){send({type:'reject'});return;}const ply=records.length;commit(m);send({type:'move',ply,move:key(m)});return;}if(d.type==='reject'&&!isHost){awaiting=false;netMessage('Move rejected. Try again.');render();return;}if(d.type==='resign'&&!claimed&&!gameStatus(hist).done){claimed=(mySide===1?'Black':'White')+' resigned — you win.';selected=-1;pending=null;render();return;}if(d.type==='draw'&&!claimed&&!gameStatus(hist).done&&gameStatus(hist).claim&&state().t===-mySide){claimed='Draw — '+gameStatus(hist).claim;selected=-1;pending=null;render();}});c.on('close',()=>{if(live())failNetwork('Opponent disconnected. Match stopped.');});c.on('error',()=>{if(live())failNetwork('Peer connection failed. Try another room or network.');});}
function init(){for(let i=0;i<puzzles.length;i++){const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+puzzles[i].name;$('practiceSelect').append(o);}$('practiceTab').onclick=()=>switchMode('practice');$('practiceSelect').onchange=e=>loadPractice(Number(e.target.value));$('practiceHint').onclick=revealPracticeHint;$('practiceRetry').onclick=()=>loadPractice(practiceIndex);$('practiceNext').onclick=()=>loadPractice(practiceIndex+1);$('intensity').onchange=e=>document.documentElement.dataset.intensity=e.target.value;$('movieSkip').onclick=closeMovie;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('movie').hidden)closeMovie();});$('pieceSize').oninput=e=>document.documentElement.style.setProperty('--piece-size',e.target.value+'%');for(const c of challenges){const d=document.createElement('div');d.className='challenge';const i=document.createElement('span');i.className='ico';i.textContent=c.icon;const t=document.createElement('div');t.className='desc';const title=document.createElement('strong');title.textContent=c.name;const h=document.createElement('small');h.textContent=c.hint;t.append(title,h);const b=document.createElement('button');b.textContent='Try';b.onclick=()=>loadChallenge(c);d.append(i,t,b);$('challenges').append(d);}for(const [k,e]of Object.entries(edits)){const o=document.createElement('option');o.value=k;o.textContent=e.name;$('triggerSelect').append(o);}$('newGame').onclick=()=>{reset();flipped=false;render();};$('undo').onclick=()=>{if(mode==='local'&&hist.length>baseline){stopBrilliantSound();stopReaction();hist.pop();records.pop();selected=-1;pending=null;claimed='';render();}};$('flip').onclick=()=>{flipped=!flipped;render();};$('sound').onclick=()=>{sound=!sound;$('sound').textContent='♪ Sound '+(sound?'on':'off');if(sound)unlockAudio();else{stopBrilliantSound();stopReaction();}$('movieVideo').muted=!sound||$('movieLabel').textContent.startsWith('BRILLIANT');};$('effects').onclick=()=>{effects=!effects;$('effects').textContent='✦ Edits '+(effects?'on':'off');if(!effects){stopReaction();closeMovie();$('impactLayer').replaceChildren();$('particles').replaceChildren();}};$('localTab').onclick=()=>switchMode('local');$('onlineTab').onclick=()=>switchMode('online');$('createRoom').onclick=()=>beginRoom(true,randomCode());$('joinRoom').onclick=()=>{const c=$('roomInput').value.trim().toUpperCase();if(!/^[A-Z0-9]{6,12}$/.test(c)){netMessage('Enter the room code.');return;}beginRoom(false,c);};$('roomInput').onkeydown=e=>{if(e.key==='Enter')$('joinRoom').click();};$('leaveRoom').onclick=()=>{disconnect();reset();netMessage('Room closed.');roomUI();render();};$('copyRoom').onclick=async()=>{try{await navigator.clipboard.writeText(room);netMessage('Room code copied.');}catch{netMessage('Copy the displayed room code manually.');}};$('resign').onclick=()=>{if(!confirm('Resign this game?'))return;const color=mode==='online'?mySide:state().t;claimed=(color===1?'White':'Black')+' resigned — '+(color===1?'Black':'White')+' wins.';selected=-1;pending=null;if(mode==='online')send({type:'resign'});render();};$('claim').onclick=()=>{const s=gameStatus(hist);if(!s.claim||s.done)return;claimed='Draw — '+s.claim;selected=-1;pending=null;if(mode==='online')send({type:'draw'});render();};$('studioNav').onclick=()=>{$('studio').open=true;$('studio').scrollIntoView({behavior:'smooth'});};$('help').onclick=()=>$('helpDialog').showModal();function mediaLabel(){const m=media[$('triggerSelect').value]||{};$('mediaStatus').textContent=(m.clip?'Clip: '+m.clip.name:(builtinVideos[$('triggerSelect').value]?'Built-in video':'Default graphic'))+' · '+(m.audio?'Sound: '+m.audio.name:$('triggerSelect').value==='brilliant'?'Your built-in brilliant sound':'Default sound');}$('triggerSelect').onchange=mediaLabel;for(const [id,type]of [['clipFile','clip'],['audioFile','audio']]){$(id).onchange=()=>{const f=$(id).files[0],k=$('triggerSelect').value;if(!f)return;closeMovie();stopReaction();media[k]||={};if(media[k][type])URL.revokeObjectURL(media[k][type].url);media[k][type]={url:URL.createObjectURL(f),type:f.type,name:f.name};$(id).value='';mediaLabel();};}$('clearMedia').onclick=()=>{stopReaction();const k=$('triggerSelect').value;for(const f of Object.values(media[k]||{}))URL.revokeObjectURL(f.url);delete media[k];mediaLabel();};$('preview').onclick=()=>{unlockAudio();reaction($('triggerSelect').value);};document.addEventListener('pointerdown',unlockAudio,{once:true});window.addEventListener('beforeunload',()=>{if(peer)peer.destroy();});mediaLabel();roomUI();render();}
// === Auth, ELO, Death Note, Challenges ===
const USERS_KEY = "chessedit_v5_users";
let currentUser = null;
let deathNoteMode = false;
let currentKira = null;
let botThinking = false;
const kiras = {
  higuchi: {name: "Kyosuke Higuchi", elo: 1400, strength: 1, icon: "💼"},
  misa: {name: "Misa Amane", elo: 1800, strength: 2, icon: "🎀"},
  mikami: {name: "Teru Mikami", elo: 2400, strength: 3, icon: "📓"},
  light: {name: "Light Yagami", elo: 2800, strength: 4, icon: "🍎"}
};
function loadUsers(){try{return JSON.parse(localStorage.getItem(USERS_KEY)||"{}");}catch{return {};}}
function saveUsers(u){localStorage.setItem(USERS_KEY, JSON.stringify(u));}
function simpleHash(p){return btoa(unescape(encodeURIComponent(p)));}
function updateAuthUI(){
  const form = $("authForm"), info = $("userInfo");
  if(currentUser){
    form.hidden = true; info.hidden = false;
    $("userName").textContent = currentUser.username;
    $("userElo").textContent = currentUser.elo;
    $("eloDisplay").textContent = "ELO " + currentUser.elo;
  }else{
    form.hidden = false; info.hidden = true;
    $("eloDisplay").textContent = "ELO —";
  }
}
function register(){
  const user = $("authUser").value.trim(), pass = $("authPass").value;
  if(!user || !pass){$("authStatus").textContent = "Enter username and password."; return;}
  const users = loadUsers();
  if(users[user.toLowerCase()]){$("authStatus").textContent = "Username already taken."; return;}
  users[user.toLowerCase()] = {username: user, hash: simpleHash(pass), elo: 1200, games: 0};
  saveUsers(users);
  currentUser = users[user.toLowerCase()];
  $("authStatus").textContent = "Registered!";
  updateAuthUI();
}
function login(){
  const user = $("authUser").value.trim(), pass = $("authPass").value;
  const users = loadUsers();
  const u = users[user.toLowerCase()];
  if(!u || u.hash !== simpleHash(pass)){$("authStatus").textContent = "Invalid username or password."; return;}
  currentUser = u;
  $("authStatus").textContent = "";
  updateAuthUI();
}
function logout(){currentUser = null; updateAuthUI();}
function updateElo(opponentElo, win){
  if(!currentUser) return;
  const K = 32;
  const expected = 1 / (1 + Math.pow(10, (opponentElo - currentUser.elo) / 400));
  const score = win ? 1 : 0;
  currentUser.elo = Math.round(currentUser.elo + K * (score - expected));
  currentUser.games = (currentUser.games||0) + 1;
  const users = loadUsers();
  users[currentUser.username.toLowerCase()] = currentUser;
  saveUsers(users);
  updateAuthUI();
}
function playDelete(){
  if(!sound) return;
  unlockAudio();
  const u = new SpeechSynthesisUtterance("DELETE");
  u.rate = 0.7; u.pitch = 0.5; u.volume = 1;
  if("speechSynthesis" in window) speechSynthesis.speak(u);
  tone(80, 30, 0, 0.9, "sawtooth", 0.35);
  impactNoise(0.1, 0.4, 0.3);
}
function showDnCutscene(name){
  const img = $("dnImage");
  if(currentKira function showDnCutscene(name){function showDnCutscene(name){ currentKira.name.includes("Light")) img.src = "imagine_images/5605dfc2-bb5c-4ceb-8717-a92a9648b578.jpg";
  else if(currentKira function showDnCutscene(name){function showDnCutscene(name){ currentKira.name.includes("Mikami")) img.src = "imagine_images/109ff5ff-b381-4532-8158-886b6ef9f239.jpg";
  else img.src = "imagine_images/5605dfc2-bb5c-4ceb-8717-a92a9648b578.jpg";
  const el = $("dnCutscene"), text = $("dnBloodText"), char = $("dnChar");
  text.textContent = name || "YOU";
  char.textContent = (currentKira ? currentKira.name : "The Death Note") + " writes your name in blood...";
  el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 4500);
}
function botChooseMove(strength){
  const moves = legal(state());
  if(!moves.length) return null;
  const scored = moves.map(m => {
    const next = apply(state(), m);
    let score = Math.random() * (6 - strength);
    if(checked(next) && !legal(next).length) score += 10000;
    else if(checked(next)) score += 300 + strength * 50;
    const cap = state().b[m[1]];
    if(cap !== ".") score += (material[cap.toLowerCase()] || 0) * (8 + strength);
    if(m[2]) score += 20;
    return {m, score};
  }).sort((a,b) => b.score - a.score);
  return scored[0].m;
}
function startDeathNoteGame(kiraKey){
  currentKira = kiras[kiraKey];
  deathNoteMode = true;
  document.body.classList.add("deathnote");
  mode = "local";
  reset();
  flipped = false;
  hint = "Challenge " + currentKira.name + " (ELO " + currentKira.elo + "). You are White.";
  $("modeBadge").textContent = "☠ Death Note · " + currentKira.name;
  render();
  // Bot plays as Black, so after white move, bot responds
}
function afterMoveDn(){
  if(!deathNoteMode || botThinking || gameStatus(hist).done) return;
  if(state().t === -1){
    botThinking = true;
    setTimeout(() => {
      if(!deathNoteMode) { botThinking = false; return; }
      const m = botChooseMove(currentKira.strength);
      if(m) commit(m);
      botThinking = false;
      const st = gameStatus(hist);
      if(st.done && st.text.includes("Checkmate") && st.text.includes("Black wins")){
        showDnCutscene(currentUser ? currentUser.username : "You");
        if(currentUser) updateElo(currentKira.elo, false);
      } else if(st.done && st.text.includes("Checkmate") && st.text.includes("White wins")){
        if(currentUser) updateElo(currentKira.elo, true);
      }
    }, 600 + Math.random()*800);
  }
}
// Hook into commit for DN effects
const originalCommit = commit;
commit = function(m, quiet=false){
  const captured = m[3]==="ep" ? (state().t===1?"p":"P") : state().b[m[1]];
  originalCommit(m, quiet);
  if(!quiet && deathNoteMode && captured !== ".") playDelete();
  afterMoveDn();
};
// Death Note button
$("deathNoteBtn").onclick = () => {
  if(deathNoteMode){
    deathNoteMode = false;
    document.body.classList.remove("deathnote");
    currentKira = null;
    $("modeBadge").textContent = "● Local game";
    reset(); render();
    return;
  }
  const choice = prompt("Choose a Kira to challenge:\n1. Higuchi (1400)\n2. Misa (1800)\n3. Mikami (2400)\n4. Light Yagami (2800)", "4");
  const map = {"1":"higuchi","2":"misa","3":"mikami","4":"light"};
  const key = map[choice] || "light";
  startDeathNoteGame(key);
};
// Auth buttons
$("loginBtn").onclick = login;
$("registerBtn").onclick = register;
$("logoutBtn").onclick = logout;
// Challenge button (basic - creates room and shows code for now, or tries peer)
$("challengeBtn").onclick = () => {
  const target = $("challengeUser").value.trim();
  if(!target) { netMessage("Enter a username."); return; }
  if(!currentUser) { netMessage("Login first to challenge."); return; }
  netMessage("Looking up " + target + "... (PeerJS presence requires both online)");
  // For full implementation, connect to peer ID ce-user-target
  // Prototype: create a room and share
  const code = randomCode();
  beginRoom(true, code);
  netMessage("Challenge sent. Share this code with " + target + ": " + code);
};
updateAuthUI();

if(typeof document!=='undefined')init();
