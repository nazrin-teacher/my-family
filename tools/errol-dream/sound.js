/* ================= sound ================= */
/* Recorded voices: Errol (child voice) and Monty (deep, friendly). VOICE maps "e|line" / "m|line" to an mp3.
   Lines without a recording fall back to the device's English voice. */
const VOICE=/*VOICE*/{}/*/VOICE*/;
let voice=null,curAudio=null,sayTok=0;
function pickVoice(){try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]GB/i.test(v.lang)&&/female|Libby|Sonia|Kate|Serena|Hazel|Google UK English Female/i.test(v.name))||vs.find(v=>/en[-_]GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}catch(e){}}
pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function clipFor(t,who){return VOICE[(who==='monty'?'m|':'e|')+t]||null}
function say(t,who,onend){
  const my=++sayTok;let ended=false;const end=()=>{if(ended||my!==sayTok)return;ended=true;if(onend)onend()};
  if(!S.sound||!t){if(onend)setTimeout(end,700);return}
  hush(true);
  const f=clipFor(t,who);
  if(f){try{const a=new Audio(f);curAudio=a;a.onended=end;a.onerror=()=>{if(curAudio===a){curAudio=null;tts(t,who,end)}};const p=a.play();if(p&&p.catch)p.catch(()=>{if(curAudio===a){curAudio=null;tts(t,who,end)}});return}catch(e){}}
  tts(t,who,end);
}
function tts(t,who,end){try{if(!('speechSynthesis' in window)){setTimeout(end,900);return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/Errol/g,'Errel'));if(voice)u.voice=voice;u.lang=voice?voice.lang:'en-GB';u.rate=.82;u.pitch=who==='monty'?.7:1.25;u.onend=end;u.onerror=end;speechSynthesis.speak(u)}catch(e){setTimeout(end,900)}}
function hush(keepTok){if(!keepTok)sayTok++;try{speechSynthesis.cancel()}catch(e){}if(curAudio){try{curAudio.onended=null;curAudio.onerror=null;curAudio.pause()}catch(e){}curAudio=null}}
