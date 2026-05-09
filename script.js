/* ============================================================================
 * CYBER SLICE - Full Featured Fruit Ninja with Webcam Hand Tracking
 * ============================================================================
 */

// ------------------------- SOUND ENGINE -------------------------
class SoundEngine {
    constructor() {
        this.audioCtx = null;
        this.enabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not available');
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    playSlice(pitch = 800) {
        if (!this.enabled || !this.audioCtx) return;
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const bufferSize = Math.floor(ctx.sampleRate * 0.08);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = pitch;
        bandpass.Q.value = 1.5;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        noise.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.15);
    }

    playCombo(comboLevel) {
        if (!this.enabled || !this.audioCtx) return;
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const basePitch = 600 + comboLevel * 150;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = basePitch;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
        const osc2 = ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.value = basePitch * 1.5;
        const gain2 = ctx.createGain();
        gain2.gain.setValueAtTime(0.12, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.18);
    }

    playLoseLife() {
        if (!this.enabled || !this.audioCtx) return;
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.4);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        filter.frequency.exponentialRampToValueAtTime(50, now + 0.4);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
    }

    playGameOver() {
        if (!this.enabled || !this.audioCtx) return;
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        [400, 300, 200, 100, 60].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            osc.type = 'square';
            osc.frequency.value = freq;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.2, now + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.3);
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = freq * 2;
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 0.35);
        });
    }

    playLaunch() {
        if (!this.enabled || !this.audioCtx) return;
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }
}

// ------------------------- PARTICLE -------------------------
class Particle {
    constructor(x, y, color, glowColor) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.glowColor = glowColor;
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 2;
        this.life = 1.0;
        this.decay = 0.015 + Math.random() * 0.035;
        this.size = 2 + Math.random() * 5;
        this.gravity = 0.15;
    }
    update() { this.x += this.vx; this.y += this.vy; this.vy += this.gravity; this.life -= this.decay; this.size *= 0.995; }
    get isAlive() { return this.life > 0; }
    draw(ctx) {
        ctx.save(); ctx.globalAlpha = this.life;
        ctx.shadowColor = this.glowColor; ctx.shadowBlur = 8;
        ctx.fillStyle = this.glowColor; ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0; ctx.fillStyle = this.color; ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

// ------------------------- FRUIT -------------------------
class Fruit {
    constructor(x, y, vx, vy, type, visual) {
        this.x = x; this.y = y; this.vx = vx; this.vy = vy;
        this.type = type; this.visual = visual; this.radius = visual.size;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.12;
        this.sliced = false; this.missed = false;
        this.gravity = 0.3; this.age = 0;
    }
    update() {
        if (this.sliced) return;
        this.vy += this.gravity; this.x += this.vx; this.y += this.vy;
        this.rotation += this.rotationSpeed; this.age++;
    }
    isBelowScreen(h) { return this.y - this.radius > h + 30; }
    isAboveScreen() { return this.y + this.radius < -50; }
    draw(ctx) {
        if (this.sliced) return;
        ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rotation);
        const r = this.radius;
        ctx.shadowColor = this.visual.glowColor; ctx.shadowBlur = 15;
        ctx.fillStyle = this.visual.color; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        const gradient = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
        gradient.addColorStop(0, 'rgba(255,255,255,0.5)'); gradient.addColorStop(0.5, 'rgba(255,255,255,0.1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.15)'); ctx.fillStyle = gradient;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        this._drawDetails(ctx, r); ctx.restore();
    }
    _drawDetails(ctx, r) {
        switch (this.type) {
            case 'apple': ctx.fillStyle='#5D3A1A'; ctx.fillRect(-2,-r-8,4,10); ctx.fillStyle='#2ECC40'; ctx.beginPath(); ctx.ellipse(6,-r-2,8,3,0.5,0,Math.PI*2); ctx.fill(); break;
            case 'banana': ctx.strokeStyle='rgba(255,255,200,0.4)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-r*0.2,-r*0.3,r*0.7,-0.8,0.8); ctx.stroke(); break;
            case 'kiwi': ctx.fillStyle='#5D3A1A'; for(let i=0;i<8;i++){let a=i/8*Math.PI*2; ctx.beginPath(); ctx.arc(Math.cos(a)*r*0.85,Math.sin(a)*r*0.85,r*0.12,0,Math.PI*2); ctx.fill();} break;
            case 'orange': ctx.fillStyle='#FFB347'; ctx.beginPath(); ctx.arc(0,r*0.3,r*0.2,0,Math.PI*2); ctx.fill(); break;
            case 'watermelon': ctx.strokeStyle='rgba(0,80,0,0.5)'; ctx.lineWidth=r*0.3; for(let i=-2;i<=2;i++){ctx.beginPath(); ctx.arc(i*r*0.4,0,r*0.9,-0.5,0.5); ctx.stroke();} break;
            case 'pineapple': ctx.strokeStyle='rgba(139,90,43,0.5)'; ctx.lineWidth=1; for(let i=-3;i<=3;i++){ctx.beginPath(); ctx.moveTo(i*r*0.25,-r); ctx.lineTo(i*r*0.25+r*0.3,r); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i*r*0.25,r); ctx.lineTo(i*r*0.25-r*0.3,-r); ctx.stroke();} ctx.fillStyle='#2ECC40'; for(let i=-2;i<=2;i++){ctx.beginPath(); ctx.ellipse(i*r*0.25,-r-4,r*0.22,r*0.5,0,0,Math.PI*2); ctx.fill();} break;
            case 'peach': ctx.strokeStyle='rgba(180,60,60,0.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-r*0.8); ctx.quadraticCurveTo(r*0.3,0,0,r*0.9); ctx.stroke(); break;
            case 'pomegranate': ctx.fillStyle='#8B0000'; ctx.beginPath(); for(let i=0;i<5;i++){let a=-Math.PI/2+(i-2)*0.25; ctx.lineTo(Math.cos(a)*r*0.7,-r+Math.sin(a)*r*0.5);} ctx.closePath(); ctx.fill(); break;
        }
    }
    intersectsSegment(x1,y1,x2,y2) {
        if(this.sliced) return false;
        const dx=this.x-x1, dy=this.y-y1, segDx=x2-x1, segDy=y2-y1, segLenSq=segDx*segDx+segDy*segDy;
        if(segLenSq===0) return dx*dx+dy*dy<=this.radius*this.radius;
        let t=(dx*segDx+dy*segDy)/segLenSq; t=Math.max(0,Math.min(1,t));
        const cx=x1+t*segDx, cy=y1+t*segDy, distX=this.x-cx, distY=this.y-cy;
        return distX*distX+distY*distY<=this.radius*this.radius;
    }
}

// ------------------------- SLASH TRAIL -------------------------
class SlashTrail {
    constructor(max=30) { this.points=[]; this.max=max; }
    addPoint(x,y,vel) { this.points.push({x,y,vel,age:0}); if(this.points.length>this.max) this.points.shift(); }
    update() { for(let i=this.points.length-1;i>=0;i--){ this.points[i].age++; if(this.points[i].age>this.max) this.points.splice(i,1); } }
    clear() { this.points=[]; }
    draw(ctx) {
        if(this.points.length<2) return;
        ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
        const layers=[ {w:14,color:'rgba(0,240,255,0.15)',blur:25},{w:8,color:'rgba(0,240,255,0.35)',blur:15},{w:3,color:'rgba(180,255,255,0.7)',blur:6},{w:1.5,color:'rgba(255,255,255,0.9)',blur:0} ];
        for(let l of layers){ ctx.shadowColor=l.color; ctx.shadowBlur=l.blur; ctx.strokeStyle=l.color; ctx.lineWidth=l.w; ctx.beginPath();
            if(this.points.length>=3){ ctx.moveTo(this.points[0].x,this.points[0].y); for(let i=1;i<this.points.length-1;i++){ const mX=(this.points[i].x+this.points[i+1].x)/2, mY=(this.points[i].y+this.points[i+1].y)/2; ctx.quadraticCurveTo(this.points[i].x,this.points[i].y,mX,mY); } ctx.lineTo(this.points[this.points.length-1].x,this.points[this.points.length-1].y); }
            else if(this.points.length===2){ ctx.moveTo(this.points[0].x,this.points[0].y); ctx.lineTo(this.points[1].x,this.points[1].y); } ctx.stroke(); }
        if(this.points.length>0){ const tip=this.points[this.points.length-1]; ctx.shadowColor='rgba(255,255,255,0.9)'; ctx.shadowBlur=20; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(tip.x,tip.y,4,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
    }
    getRecentSegments(count=6) { const segs=[]; const pts=this.points.slice(-count); for(let i=1;i<pts.length;i++) segs.push({x1:pts[i-1].x,y1:pts[i-1].y,x2:pts[i].x,y2:pts[i].y}); return segs; }
}

// ------------------------- GAME -------------------------
class Game {
    constructor(canvas, video) {
        this.canvas=canvas; this.ctx=canvas.getContext('2d'); this.video=video;
        this.sound=new SoundEngine();
        this.state='MENU'; // MENU | PLAYING | GAME_OVER
        this.score=0; this.lives=3; this.combo=0; this.comboTimer=0; this.maxCombo=0;
        this.bestScore=parseInt(localStorage.getItem('cyberSliceBest')||'0');
        this.difficulty='normal';
        this.loadDifficulty();
        this.gameTime=0; this.spawnTimer=0;
        this.fruits=[]; this.particles=[]; this.scorePopups=[]; this.slashTrail=new SlashTrail(30);
        this.handX=null; this.handY=null; this.targetX=null; this.targetY=null;
        this.prevX=null; this.prevY=null; this.handVel=0; this.handDetected=false; this.handLost=0;
        this.smoothing=0.45; this.isSlashing=false;
        this.width=0; this.height=0;
        this.resize();
        // UI elements
        this.startScreen=document.getElementById('start-screen');
        this.gameOverScreen=document.getElementById('game-over-screen');
        this.startBtn=document.getElementById('start-btn');
        this.restartBtn=document.getElementById('restart-btn');
        this.menuBtn=document.getElementById('menu-btn');
        this.soundToggle=document.getElementById('sound-toggle');
        this.diffBtns=document.querySelectorAll('.diff-btn');
        this.menuHighScore=document.getElementById('menu-high-score');
        this.finalScoreEl=document.getElementById('final-score');
        this.bestScoreEl=document.getElementById('best-score');
        this.setupUI();
        this._loop=this._loop.bind(this);
        requestAnimationFrame(this._loop);
    }

    loadDifficulty() {
        const saved=localStorage.getItem('cyberSliceDifficulty');
        if(saved) this.difficulty=saved;
        document.querySelectorAll('.diff-btn').forEach(b=>{
            if(b.dataset.difficulty===this.difficulty) b.classList.add('selected');
            else b.classList.remove('selected');
        });
    }

    saveDifficulty() { localStorage.setItem('cyberSliceDifficulty', this.difficulty); }

    get spawnInterval() {
        if(this.difficulty==='easy') return Math.max(25, 65 - this.difficultyLevel*2);
        if(this.difficulty==='hard') return Math.max(12, 40 - this.difficultyLevel*3);
        return Math.max(18, 55 - this.difficultyLevel*2.5); // normal
    }
    get difficultyLevel() { return 1 + Math.floor(this.gameTime/600); }

    setupUI() {
        this.startBtn.addEventListener('click', ()=> this.startGame());
        this.restartBtn.addEventListener('click', ()=> this.restart());
        this.menuBtn.addEventListener('click', ()=> this.backToMenu());
        this.soundToggle.addEventListener('click', ()=>{
            const on=this.sound.toggle();
            this.soundToggle.textContent=on?'♪':'🔇';
            this.soundToggle.classList.toggle('muted',!on);
        });
        this.diffBtns.forEach(btn=>{
            btn.addEventListener('click', ()=>{
                this.difficulty=btn.dataset.difficulty;
                this.saveDifficulty();
                this.diffBtns.forEach(b=>b.classList.remove('selected'));
                btn.classList.add('selected');
            });
        });
        window.addEventListener('resize', ()=> this.resize());
        document.addEventListener('click', ()=> this.sound.init(), {once:true});
    }

    resize() { this.canvas.width=window.innerWidth; this.canvas.height=window.innerHeight; this.width=this.canvas.width; this.height=this.canvas.height; }

    startGame() {
        this.state='PLAYING';
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.remove('active');
        this.resetGame();
        this.sound.init();
        this.spawnInitial();
    }

    backToMenu() {
        this.state='MENU';
        this.startScreen.classList.remove('hidden');
        this.gameOverScreen.classList.remove('active');
        this.updateMenuScore();
    }

    resetGame() {
        this.score=0; this.lives=3; this.combo=0; this.comboTimer=0; this.maxCombo=0;
        this.gameTime=0; this.spawnTimer=0;
        this.fruits=[]; this.particles=[]; this.scorePopups=[]; this.slashTrail.clear();
    }

    restart() { this.resetGame(); this.state='PLAYING'; this.gameOverScreen.classList.remove('active'); this.spawnInitial(); }

    spawnInitial() { for(let i=0;i<3;i++) setTimeout(()=>{ if(this.state==='PLAYING') this.spawnFruit(); }, i*400); }

    spawnFruit() {
        const m=this.width*0.1, x=m+Math.random()*(this.width-2*m), y=this.height+30;
        const vx=(Math.random()-0.5)*3, vy=-16-this.difficultyLevel*0.4-Math.random()*2;
        const types=['apple','banana','kiwi','orange','watermelon','pineapple','peach','pomegranate'];
        const type=types[Math.floor(Math.random()*types.length)];
        const visual=this.getVisual(type); visual.size=Math.max(18,Math.min(40,this.width*0.045));
        this.fruits.push(new Fruit(x,y,vx,vy,type,visual));
        this.sound.playLaunch();
    }

    getVisual(t) {
        const v={apple:{c:'#E74C3C',g:'#FF6B6B'},banana:{c:'#F9E076',g:'#FFFACD'},kiwi:{c:'#7DCE82',g:'#A0E8A0'},
            orange:{c:'#FF8C00',g:'#FFB347'},watermelon:{c:'#2D8B2D',g:'#4CAF50'},pineapple:{c:'#DAA520',g:'#F0C040'},
            peach:{c:'#FFB7B2',g:'#FFD1DC'},pomegranate:{c:'#C0392B',g:'#E74C3C'}};
        return {color:v[t].c,glowColor:v[t].g,size:30};
    }

    updateHand(normX,normY,detected) {
        if(detected) {
            this.targetX=(1-normX)*this.width; this.targetY=normY*this.height;
            this.handDetected=true; this.handLost=0;
        } else {
            this.handLost++; if(this.handLost>15) { this.handDetected=false; this.targetX=null; this.targetY=null; this.slashTrail.clear(); }
        }
        if(this.state==='PLAYING' || this.state==='GAME_OVER') this.smoothHand();
    }

    smoothHand() {
        if(this.targetX===null) return;
        if(this.handX===null) { this.handX=this.targetX; this.handY=this.targetY; }
        else { this.handX+=(this.targetX-this.handX)*this.smoothing; this.handY+=(this.targetY-this.handY)*this.smoothing; }
        if(this.prevX!==null) { const dx=this.handX-this.prevX, dy=this.handY-this.prevY; this.handVel=Math.sqrt(dx*dx+dy*dy); this.isSlashing=this.handVel>8; }
        if(this.handDetected) this.slashTrail.addPoint(this.handX,this.handY,this.handVel);
        this.prevX=this.handX; this.prevY=this.handY;
    }

    update() {
        this.smoothHand();
        if(this.state!=='PLAYING') { this.slashTrail.update(); this.updateParticles(); return; }
        this.gameTime++;
        this.spawnTimer++;
        if(this.spawnTimer>=this.spawnInterval) { this.spawnTimer=0; this.spawnFruit(); }
        if(this.comboTimer>0) { this.comboTimer--; if(this.comboTimer<=0) this.combo=0; }
        this.slashTrail.update();
        this.fruits.forEach(f=>f.update());
        if(this.handDetected&&this.isSlashing) this.checkCollisions();
        this.fruits.forEach(f=>{ if(!f.sliced&&!f.missed&&f.isBelowScreen(this.height)) this.missFruit(f); });
        this.cleanup();
        this.updateParticles();
        this.scorePopups.forEach(p=>{ p.life++; p.y-=1.5; });
        this.scorePopups=this.scorePopups.filter(p=>p.life<p.maxLife);
    }

    checkCollisions() {
        const segs=this.slashTrail.getRecentSegments(8);
        if(!segs.length) return;
        for(let f of this.fruits) {
            if(f.sliced||f.missed) continue;
            for(let s of segs) if(f.intersectsSegment(s.x1,s.y1,s.x2,s.y2)) { this.sliceFruit(f,(s.x1+s.x2)/2,(s.y1+s.y2)/2); break; }
        }
    }

    sliceFruit(f,x,y) {
        if(f.sliced) return; f.sliced=true;
        this.comboTimer=25; this.combo++;
        if(this.combo>this.maxCombo) this.maxCombo=this.combo;
        const mult=Math.min(this.combo,10); const pts=10*mult; this.score+=pts;
        for(let i=0;i<15+this.combo*3;i++) this.particles.push(new Particle(x,y,f.visual.color,f.visual.glowColor));
        const txt=this.combo>=3?`COMBO x${mult}! +${pts}`:this.combo===2?`DOUBLE! +${pts}`:`+${pts}`;
        this.scorePopups.push({x,y,text:txt,life:0,maxLife:45,color:this.combo>=3?'#FFD700':'#FFF'});
        if(this.combo>=3) this.sound.playCombo(this.combo); else this.sound.playSlice(600+Math.random()*400);
    }

    missFruit(f) {
        if(f.missed) return; f.missed=true; this.lives--; this.combo=0; this.comboTimer=0;
        for(let i=0;i<8;i++) { let p=new Particle(f.x,this.height-20,'#F33','#F00'); p.vy=-3-Math.random()*5; p.vx=(Math.random()-0.5)*6; this.particles.push(p); }
        this.sound.playLoseLife();
        if(this.lives<=0) this.gameOver();
    }

    gameOver() { this.state='GAME_OVER'; this.sound.playGameOver(); if(this.score>this.bestScore){ this.bestScore=this.score; localStorage.setItem('cyberSliceBest',this.bestScore); } this.finalScoreEl.textContent=this.score; this.bestScoreEl.textContent=`BEST: ${this.bestScore}`; this.gameOverScreen.classList.add('active'); }

    updateParticles() { for(let i=this.particles.length-1;i>=0;i--){ this.particles[i].update(); if(!this.particles[i].isAlive) this.particles.splice(i,1); } }

    cleanup() {
        this.fruits=this.fruits.filter(f=>!(f.sliced&&f.age>5)&&!(f.missed&&f.age>2)&&!(f.isBelowScreen(this.height)&&f.age>3)&&!(f.isAboveScreen()&&f.age>120));
        if(this.particles.length>200) this.particles.splice(0,this.particles.length-200);
    }

    updateMenuScore() { this.menuHighScore.textContent=`BEST: ${this.bestScore}`; }

    render() {
        const ctx=this.ctx, w=this.width, h=this.height;
        ctx.clearRect(0,0,w,h);
        if(this.video.readyState>=2) { ctx.save(); ctx.scale(-1,1); ctx.drawImage(this.video,-w,0,w,h); ctx.restore(); ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(0,0,w,h); }
        else { ctx.fillStyle='#0a0a0f'; ctx.fillRect(0,0,w,h); }
        // Draw grid lines for cyberpunk style
        ctx.strokeStyle='rgba(0,240,255,0.08)'; ctx.lineWidth=1;
        for(let i=0;i<w;i+=60) { ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i,h); ctx.stroke(); }
        for(let i=0;i<h;i+=60) { ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(w,i); ctx.stroke(); }
        // Draw slash trail & fruits & particles
        this.slashTrail.draw(ctx);
        this.fruits.forEach(f=>f.draw(ctx));
        this.particles.forEach(p=>p.draw(ctx));
        this.scorePopups.forEach(p=>{
            const prog=p.life/p.maxLife, alpha=prog<0.3?prog/0.3:1-(prog-0.3)/0.7;
            ctx.save(); ctx.globalAlpha=alpha; ctx.font=`bold ${16+(1-prog)*14}px 'Segoe UI', sans-serif`; ctx.textAlign='center';
            ctx.shadowColor=p.color; ctx.shadowBlur=15; ctx.fillStyle=p.color; ctx.fillText(p.text,p.x,p.y); ctx.restore();
        });
        this.drawUI(ctx);
        if(this.state==='PLAYING'&&this.handDetected&&this.handX!==null) {
            ctx.save(); ctx.globalAlpha=0.7; ctx.strokeStyle='#0ff'; ctx.lineWidth=1.5; ctx.shadowColor='#0ff'; ctx.shadowBlur=10;
            ctx.beginPath(); ctx.arc(this.handX,this.handY,12,0,Math.PI*2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(this.handX-18,this.handY); ctx.lineTo(this.handX-8,this.handY);
            ctx.moveTo(this.handX+8,this.handY); ctx.lineTo(this.handX+18,this.handY);
            ctx.moveTo(this.handX,this.handY-18); ctx.lineTo(this.handX,this.handY-8);
            ctx.moveTo(this.handX,this.handY+8); ctx.lineTo(this.handX,this.handY+18); ctx.stroke(); ctx.restore();
        }
    }

    drawUI(ctx) {
        const w=this.width, p=Math.max(15,w*0.025), fs=Math.max(14,Math.min(20,w*0.025));
        ctx.save(); ctx.textAlign='left'; ctx.font=`bold ${fs}px "Orbitron","Segoe UI"`;
        ctx.shadowColor='#0ff'; ctx.shadowBlur=15; ctx.fillStyle='#0ff'; ctx.fillText(`SCORE ${this.score}`,p,p+fs);
        if(this.combo>=3&&this.comboTimer>0&&this.state==='PLAYING') {
            ctx.textAlign='center'; ctx.shadowColor='#FFD700'; ctx.shadowBlur=20; ctx.fillStyle='#FFD700';
            const pulse=1+Math.sin(this.gameTime*0.4)*0.2; ctx.font=`bold ${fs*1.5*pulse}px "Orbitron"`; ctx.fillText(`COMBO x${this.combo}`,w/2,p+fs*2);
        }
        ctx.textAlign='right'; const hs=fs*1.3, sp=hs*1.6, sx=w-p, hy=p+hs*0.6;
        for(let i=0;i<3;i++) { const hx=sx-i*sp; this.drawHeart(ctx,hx,hy,hs,i<this.lives?'#F36':'rgba(255,255,255,0.15)',i<this.lives?'#F06':'rgba(255,255,255,0.1)'); }
        ctx.textAlign='left'; ctx.shadowColor='#b0f'; ctx.shadowBlur=8; ctx.fillStyle='#b0f'; ctx.font=`${fs*0.7}px "Orbitron"`; ctx.fillText(`LVL ${this.difficultyLevel}`,p,p+fs*2.2);
        ctx.restore();
    }

    drawHeart(ctx,x,y,s,color,stroke) {
        const d=s/20; ctx.fillStyle=color; ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.beginPath();
        ctx.moveTo(x,y+d*6); ctx.bezierCurveTo(x-d*10,y+d*2,x-d*10,y-d*6,x,y-d*2); ctx.bezierCurveTo(x+d*10,y-d*6,x+d*10,y+d*2,x,y+d*6); ctx.fill(); ctx.stroke();
    }

    _loop() { this.update(); this.render(); requestAnimationFrame(this._loop); }
}

// ------------------------- HAND TRACKER -------------------------
class HandTracker {
    constructor(video,game) { this.video=video; this.game=game; this.hands=null; this.camera=null; }
    async init() {
        try {
            this.hands=new Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${f}`});
            this.hands.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:0.65,minTrackingConfidence:0.5});
            this.hands.onResults(r=>this.onResults(r));
            const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
            this.video.srcObject=stream; await this.video.play();
            this.camera=new Camera(this.video,{onFrame:async()=>{if(this.hands&&this.video.readyState>=2) await this.hands.send({image:this.video});},width:640,height:480});
            await this.camera.start();
            console.log('Hand tracking ready');
        } catch(e) { console.warn('Camera/permission issue'); setTimeout(()=>this.game.startGame(),2000); }
    }
    onResults(results) {
        if(results.multiHandLandmarks&&results.multiHandLandmarks.length>0) {
            const l=results.multiHandLandmarks[0]; const avgX=(l[8].x+l[12].x)/2, avgY=(l[8].y+l[12].y)/2;
            this.game.updateHand(avgX,avgY,true);
        } else this.game.updateHand(0,0,false);
    }
}

// ------------------------- INIT -------------------------
async function initApp() {
    const video=document.getElementById('webcam-video');
    const canvas=document.getElementById('game-canvas');
    const game=new Game(canvas,video);
    const tracker=new HandTracker(video,game);
    await tracker.init();
}
window.addEventListener('DOMContentLoaded', initApp);