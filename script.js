
let current="p1",giftOpened=false,candleDone=false,micStream=null,audioCtx=null,analyser=null,micTimer=null;

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);

for(let i=0;i<65;i++){
 let s=document.createElement("span");
 s.style.left=Math.random()*100+"%";
 s.style.top=Math.random()*100+"%";
 s.style.width=s.style.height=(2+Math.random()*4)+"px";
 s.style.animationDelay=Math.random()*3+"s";
 $("#stars").appendChild(s);
}

function nextPage(id,e){
 if(e)e.stopPropagation();
 document.getElementById(current).classList.remove("active");
 current=id;
 document.getElementById(id).classList.add("active");
 if(id==="p5")initBalloons();
 if(id==="p6")initPuzzle();
 if(id==="p7")initScratch();
}

function updateAgeCounter(){
 const birth=new Date(2004,11,29);
 const now=new Date();
 const years=now.getFullYear()-birth.getFullYear()-((now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))?1:0);
 const days=Math.floor((now-birth)/86400000);
 const hours=Math.floor((now-birth)/3600000);
 const minutes=Math.floor((now-birth)/60000);

 [["yearsCount",years],["daysCount",days.toLocaleString("en-IN")],["hoursCount",hours.toLocaleString("en-IN")],["minutesCount",minutes.toLocaleString("en-IN")]].forEach(([id,v])=>{
  const el=document.getElementById(id);
  if(el)el.textContent=v;
 });
}

updateAgeCounter();

function openGift(){
 if(giftOpened)return;
 giftOpened=true;

 const scene=$("#giftScene");
 scene.classList.add("opening");
 $("#giftText").textContent="A little magic just for you… 💫";

 const symbols=["💖","💕","💗","✨","🌸","💝","⭐"];

 for(let i=0;i<26;i++){
  const bit=document.createElement("span");
  bit.className="giftConfetti";
  bit.textContent=symbols[Math.floor(Math.random()*symbols.length)];
  bit.style.setProperty("--x",`${Math.random()*300-150}px`);
  bit.style.setProperty("--y",`${-70-Math.random()*250}px`);
  bit.style.setProperty("--spin",`${Math.random()*100-50}deg`);
  bit.style.animationDelay=`${Math.random()*.35}s`;
  scene.appendChild(bit);
  setTimeout(()=>bit.remove(),2600);
 }

 setTimeout(()=>{
  $("#giftReveal").classList.remove("hidden");
  $("#giftReveal").classList.add("showGiftReveal");
  $("#giftText").textContent="Made with lots of love, just for you! 🥰";
 },850);

 setTimeout(()=>$("#giftNext").classList.remove("hidden"),1900);
}

function checkPassword(){
 let p=$("#password").value.trim().toLowerCase();

 if(p==="nikita22"||p==="nikita"){
  $("#passMsg").textContent="🔓 Unlocked!";
  setTimeout(()=>nextPage("p3"),700);
 }else{
  $("#passMsg").textContent="❌ Wrong password. Try again.";
 }
}

$("#password").addEventListener("keydown",e=>{
 if(e.key==="Enter")checkPassword();
});

function blowCandle(){
 finishBlow("👆✨ Candle blown out!");
}

async function startMic(){
 if(candleDone)return;

 if(!navigator.mediaDevices?.getUserMedia){
  $("#candleMsg").textContent="Microphone unavailable — tap either candle 💨";
  return;
 }

 try{
  micStream=await navigator.mediaDevices.getUserMedia({audio:true});
  $("#blowBtn").textContent="🎤 Listening… Blow now!";
  $("#candleMsg").textContent="🎤 Microphone ready — blow toward it";

  audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  await audioCtx.resume();

  analyser=audioCtx.createAnalyser();
  analyser.fftSize=512;

  let src=audioCtx.createMediaStreamSource(micStream);
  src.connect(analyser);

  let d=new Uint8Array(analyser.fftSize),strong=0;

  micTimer=setInterval(()=>{
   analyser.getByteTimeDomainData(d);
   let sum=0,peak=0;

   for(let x of d){
    let v=Math.abs((x-128)/128);
    sum+=v*v;
    peak=Math.max(peak,v);
   }

   let rms=Math.sqrt(sum/d.length);

   if(rms>.045||peak>.2)strong++;
   else strong=Math.max(0,strong-1);

   if(strong>=3)finishBlow("💨✨ Candles blown out!");
  },70);

 }catch(e){
  $("#candleMsg").textContent="Microphone permission failed — tap either candle instead 💨";
 }
}

function finishBlow(msg){
 if(candleDone)return;
 candleDone=true;

 clearInterval(micTimer);
 micStream?.getTracks().forEach(t=>t.stop());
 audioCtx?.close().catch(()=>{});

 $$(".flame").forEach(x=>x.classList.add("out"));
 $$(".sideCandle i").forEach(x=>x.classList.add("out"));

 $("#blowBtn").classList.add("hidden");
 $("#candleMsg").textContent=msg+" Make a wish… ✨";

 setTimeout(()=>$("#cakeNext").classList.remove("hidden"),900);
}

// MEMORY GALLERY
const photos=[
 'her1.jpg','her2.jpg','her3.jpg','her4.jpg',
 'her5.jpg','her6.jpg','her7.jpg','her8.jpg',
 'her9.jpg','her10.jpg','her11.jpg','her12.jpg','her13.jpg'
];

const caps=[
 'A lovely memory ✨',
 'Together is always better 💕',
 'A smile worth remembering 🌸',
 'Beautiful moments, beautiful friends ✨',
 'A memory to keep forever 🌿',
 'Little moments, big memories 💖',
 'Friends make every day brighter 🌷',
 'A special moment together 💗',
 'Smiles that say it all ✨',
 'Forever grateful for these memories 🌼',
 'Good times and great company 💕',
 'A beautiful memory with you 🌸',
 'Keep shining, Nikita! 💖'
];

let mi=0;

function updateMemoryDots(){
 $("#memoryDots").textContent=photos.map((_,i)=>i===mi?"●":"○").join(" ");
}

function nextMemory(){
 if(mi<photos.length-1){
  mi++;

  const img=$("#memoryImage");
  img.classList.remove("memoryChanging");
  void img.offsetWidth;
  img.classList.add("memoryChanging");

  // FIXED: Photos are in the main repository folder.
  img.src=photos[mi];

  $("#memoryCaption").textContent=caps[mi];
  updateMemoryDots();

  if(mi===photos.length-1){
   $("#memoryNextPhoto").classList.add("hidden");
   $("#memoryNext").classList.remove("hidden");
  }
 }
}

updateMemoryDots();

let bs=0;

function initBalloons(){
 if($("#balloons").children.length)return;

 let wishes=[
  "May your smile always stay this beautiful. 💖",
  "May every dream you have come true. ✨",
  "Years may pass, but our friendship will always remain the same. 🫶🏻",
  "May your life be filled with happiness and success. 🌸",
  "Always stay the amazing person you are. 🎂"
 ];

 wishes.forEach((w,i)=>{
  let b=document.createElement("div");
  b.className="balloon";
  b.style.background=["#ff5d77","#8d6bff","#57baff","#a46be8","#6ed878"][i];

  b.onclick=()=>{
   if(b.classList.contains("pop"))return;
   b.classList.add("pop");
   $("#wishBox").textContent=w;
   bs++;
   $("#balloonCount").textContent=`Popped ${bs}/5`;
   if(bs===5)$("#balloonNext").classList.remove("hidden");
  };

  $("#balloons").appendChild(b);
 });
}

// BIRTHDAY PHOTO PUZZLE
let tiles=[],sel=null;

function initPuzzle(){
 if(tiles.length)return;

 let p=[0,1,2,3,4,5,6,7,8];

 do{
  p.sort(()=>Math.random()-.5);
 }while(p.every((v,i)=>v===i));

 tiles=p;
 renderPuzzle();
}

function renderPuzzle(){
 let box=$("#puzzle");
 box.innerHTML="";

 tiles.forEach((v,i)=>{
  let d=document.createElement("div");
  d.className="piece";

  let row=Math.floor(v/3);
  let col=v%3;

  // FIXED: Puzzle image is in the main repository folder.
  d.style.backgroundImage='url("nikita-puzzle.webp")';

  d.style.backgroundSize="300% 300%";
  d.style.backgroundPosition=`${col*50}% ${row*50}%`;

  d.onclick=()=>swapTile(i);
  box.appendChild(d);
 });
}

function swapTile(i){
 if(sel===null){
  sel=i;
  $("#puzzle").children[i].classList.add("selected");
  return;
 }

 if(sel===i){
  sel=null;
  $("#puzzle").children[i].classList.remove("selected");
  return;
 }

 [tiles[sel],tiles[i]]=[tiles[i],tiles[sel]];
 sel=null;
 renderPuzzle();

 if(tiles.every((v,i)=>v===i)){
  $("#puzzleMsg").textContent="🎉 Puzzle complete! You found her photo.";
  $("#puzzleNext").classList.remove("hidden");
 }
}

// SCRATCH CARD
let scInit=false,scCount=0,down=false;

function initScratch(){
 if(scInit)return;
 scInit=true;

 let c=$("#scratchCanvas");
 let r=c.getBoundingClientRect();
 let d=devicePixelRatio||1;

 c.width=r.width*d;
 c.height=r.height*d;

 let x=c.getContext("2d");
 x.scale(d,d);

 x.fillStyle="#d8a936";
 x.fillRect(0,0,r.width,r.height);

 x.fillStyle="#c6a04b";

 for(let i=0;i<50;i++){
  x.beginPath();
  x.arc(Math.random()*r.width,Math.random()*r.height,Math.random()*3,0,7);
  x.fill();
 }

 x.fillStyle="#fff";
 x.font="bold 25px Arial";
 x.textAlign="center";
 x.fillText("Scratch here 🪙",r.width/2,r.height/2);

 x.font="14px Arial";
 x.fillText("drag your finger across the card",r.width/2,r.height/2+28);

 function er(e){
  if(!down)return;

  let p=e.touches?e.touches[0]:e;
  let rr=c.getBoundingClientRect();

  x.globalCompositeOperation="destination-out";
  x.beginPath();
  x.arc(p.clientX-rr.left,p.clientY-rr.top,34,0,7);
  x.fill();

  if(++scCount>70){
   c.style.opacity=0;
   $("#scratchHint").style.display="none";
   $("#scratchNext").classList.remove("hidden");
  }
 }

 c.onpointerdown=()=>down=true;
 c.onpointerup=()=>down=false;
 c.onpointerleave=()=>down=false;
 c.onpointermove=er;

 c.ontouchstart=e=>{
  down=true;
  er(e);
 };

 c.ontouchmove=er;
 c.ontouchend=()=>down=false;
}

// LETTER
const letter=`Happy Birthday, Nikita! 🎂🥳✨

My Dear Nikita ❤️,

Sometimes I think about our diploma days, and honestly, those were some of the best days of our lives. We had so much fun together, and we created so many beautiful memories that I will always cherish.

Do you remember how we used to go downstairs for a little walk every day after having lunch? 😂 And how you always used to say no to Shruti, and then we would just leave her behind and go together! Those little moments might have seemed ordinary at that time, but today they are some of my favourite memories.

And when we reached our final year, the fun didn't stop. Even while working on our projects, we managed to enjoy every moment. There were so many laughs, silly conversations, and unforgettable memories. Somehow, even the busiest days became special because we were together.

I really miss those diploma days. I wish we could go back and live those moments once again, even just for one day.

Thank you for being a part of those beautiful memories. No matter how much time passes or how busy life gets, those days and our friendship will always have a special place in my heart.

I hope we create many more memories together. And I hope your life is always filled with happiness, success, laughter, and everything you deserve.

Once again, Happy Birthday, Nikita! 🎂❤️

With lots of love,
Your forever friend,
Sakshi ❤️`;

let opened=false;

function openLetter(){
 if(opened)return;
 opened=true;

 $("#envelope").classList.add("open");

 setTimeout(()=>{
  $("#envelope").classList.add("hidden");
  $("#letterHint").classList.add("hidden");
  $("#letterPaper").classList.remove("hidden");
  typeLetter();
 },900);
}

function typeLetter(){
 let i=0;
 let e=$("#letterText");

 let t=setInterval(()=>{
  e.textContent+=letter[i++];
  e.parentElement.scrollTop=e.parentElement.scrollHeight;

  if(i>=letter.length){
   clearInterval(t);
   $("#finalNext").classList.remove("hidden");
  }
 },18);
}
