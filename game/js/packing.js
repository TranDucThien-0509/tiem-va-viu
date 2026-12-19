/* Xưởng Nhỏ · Bàn đóng gói */
(() => {
  const hints = [
    'Kéo món đã sửa từ bên trái vào giữa hộp.',
    'Kéo từng mép nắp trên và dưới về đường giữa hộp.',
    'Kéo cuộn băng keo từ trái sang phải, bám theo đường nối.',
    'Kéo nhãn bên phải vào khung nét đứt trên nắp hộp.',
    'Đã niêm phong và dán nhãn. Có thể gọi shipper!'
  ];
  G.openPacking = (o, onLeave, onSend) => {
    const m = G.ui.modal(`<section class="packing" data-packing="${o.id}">
      <h2>Đóng gói · #${o.id}</h2>
      <small>${o.inst.name} → ${o.customer.name} · Hạn ${G.parcelDueText(o)}</small>
      <div class="packSteps">${['Xếp đồ','Gập nắp','Dán băng keo','Dán nhãn'].map((s,i)=>`<span>${i+1}. ${s}</span>`).join('')}</div>
      <canvas width="1600" height="800" aria-label="Bàn đóng gói"></canvas>
      <div class="packFoot"><button id="packLater">Để sau</button><strong aria-live="polite"></strong><button class="primary" id="packSend" disabled>Trả đơn hàng</button></div>
    </section>`, 'packCard');
    const canvas = m.querySelector('canvas'), c = canvas.getContext('2d');
    c.scale(2,2);
    const hint = m.querySelector('strong'), send = m.querySelector('#packSend');
    const item = G.art.makeCanvas(380,260), ctx = item.getContext('2d');
    ctx.scale(.5,.5);
    G.ITEMS[o.type].draw(ctx,o.inst);
    G.drawZones(ctx,o.inst);
    o.packStep ??= 0;
    o.folds ??= 0;
    o.taped ??= 0;
    let drag = null;
    function rect(x,y,w,h,r,color,stroke) {
      c.beginPath(); c.roundRect(x,y,w,h,r);
      if(color) { c.fillStyle=color; c.fill(); }
      if(stroke) { c.strokeStyle=stroke; c.lineWidth=2; c.stroke(); }
    }
    function text(str,x,y,size,color='#55351e') {
      c.textAlign='center'; c.fillStyle=color; c.font='800 '+size+'px '+G.FONT;
      c.fillText(str,x,y);
    }
    function target(x,y,w,h) {
      c.save(); c.setLineDash([8,5]); rect(x,y,w,h,7,'#ddfff22a','#edfff2'); c.restore();
    }
    function draw() {
      const n=o.packStep;
      const wood=c.createLinearGradient(0,0,0,400);
      wood.addColorStop(0,'#b8794c'); wood.addColorStop(1,'#96522e');
      rect(0,0,800,400,0,wood);
      for(let y=0;y<400;y+=5) rect(0,y,800,1,0,y%80?'#ffd49914':'#47260e55');
      rect(18,16,764,368,15,'#326456','#254b41');
      for(let i=0;i<38;i++) rect(30+i*20,24,1,352,0,'#deffef14');
      for(let i=0;i<18;i++) rect(26,30+i*20,748,1,0,'#deffef14');
      rect(237,112,332,212,5,'#142a2477');
      rect(235,95,330,210,4,'#79472b','#673619');
      rect(243,103,314,194,3,'#aa7144');
      if(!n) target(255,116,290,168);
      const pos = n ? {x:400,y:200} : drag || {x:126,y:200};
      if(n<2) {
        c.save(); c.shadowColor='#20130b88'; c.shadowBlur=14; c.shadowOffsetY=8;
        const w=n?236:192;
        c.drawImage(item,pos.x-w/2,pos.y-w*.342,w,w*.684); c.restore();
        if(!n && !drag) text('Kéo vào hộp  →',126,303,16,'#fff4cf');
      }
      for(const side of [1,2]) {
        const top=side===1, hinge=top?96:304;
        const folded=n>=2 || (o.folds & side);
        const edge=folded?(top?199:201):drag?.side===side?Math.max(top?24:200,Math.min(top?200:376,drag.y)):(top?24:376);
        const y=Math.min(hinge,edge), h=Math.abs(edge-hinge);
        const shade=c.createLinearGradient(0,y,0,y+h+1);
        shade.addColorStop(0,'#efc48a'); shade.addColorStop(1,'#cf9055');
        rect(236,y,328,h,3,shade,'#995c30');
        if(n===1 && !folded){
          rect(330,edge-5,140,10,5,'#ffe7a1');
          if(!drag && !(o.folds & side)) text(top?'↓ Gập xuống':'↑ Gập lên',400,top?68:345,15);
        }
      }
      if(n>=2) {
        const end=236+328*o.taped;
        if(n===2) {
          target(236,180,328,40);
          text('→',548,207,22,'#fff7d1');
        }
        if(o.taped>0) {
          rect(236,181,end-236,38,0,'#ffe19ac9');
          rect(236,185,end-236,4,0,'#fff6cd99');
        }
        if(n===2) {
          const x=drag?drag.x:o.taped?end:148, y=drag?drag.y:200;
          c.beginPath();c.arc(x,y,35,0,7);c.fillStyle='#ffce66';c.fill();
          c.lineWidth=8;c.strokeStyle='#d38a2d';c.stroke();
          c.beginPath();c.arc(x,y,19,0,7);c.fillStyle='#785331';c.fill();c.strokeStyle='#fff1cd';c.stroke();
          if(!drag) text(Math.round(o.taped*100)+'%',148,272,18,'#fff4cf');
        }
      }
      if(n>=3) {
        if(n===3) target(377,226,170,67);
        const p=n===4?{x:462,y:259}:drag||{x:672,y:201};
        rect(p.x-78,p.y-30,156,60,4,'#fffdf3','#d6c8af');
        text('Gửi '+o.customer.name,p.x,p.y-10,13);
        text('#'+o.id,p.x-42,p.y+16,15);
        for(let i=0;i<20;i++) rect(p.x-9+i*4,p.y,1+(i*7)%3,18,0,'#302820');
      }
      if(n===4) text('✓  Sẵn sàng gửi',400,157,20,'#31593b');
    }
    function refresh(msg) {
      hint.textContent=msg||hints[o.packStep];
      send.disabled=o.packStep!==4;
      m.querySelectorAll('.packSteps span').forEach((el,i)=>el.className=i<o.packStep?'done':i===o.packStep?'current':'');
      draw();
    }
    function point(e) {
      const b=canvas.getBoundingClientRect();
      return {x:(e.clientX-b.left)*800/b.width,y:(e.clientY-b.top)*400/b.height};
    }
    canvas.onpointerdown=e=>{
      if(drag || e.button!==0 || o.packStep===4) return;
      const {x,y}=point(e),n=o.packStep,side=y<200?1:2;
      const start=n===0?[126,200,96,70]:n===1?[400,side===1?60:340,164,42]:
        n===2?[o.taped?236+328*o.taped:148,200,44,44]:[672,201,78,30];
      if(Math.abs(x-start[0])>start[2] || Math.abs(y-start[1])>start[3] || (n===1 && (o.folds&side))) return;
      if (e.isTrusted) canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,side:n===1?side:0,x:start[0],y:start[1],dx:start[0]-x,dy:start[1]-y};
      hint.textContent=hints[n]; canvas.style.cursor='grabbing';draw();
    };
    canvas.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const p=point(e);
      drag.x=p.x+drag.dx; drag.y=p.y+(drag.side?0:drag.dy);
      if(o.packStep===2){
        const edge=236+328*o.taped;
        if(Math.abs(drag.y-200)<=22 && drag.x<=edge+90) {
          o.taped=Math.max(o.taped,Math.min(1,(drag.x-236)/328));
          hint.textContent=hints[2];
        } else hint.textContent='Đưa cuộn keo về đầu dải băng rồi kéo thẳng tiếp.';
      }
      draw();
    };
    function release(e){
      if(!drag||drag.id!==e.pointerId)return;
      const {x,y,side}=drag,n=o.packStep;
      drag=null;canvas.style.cursor='grab';
      let ok=false;
      if(e.type==='pointerup'){
        if(n===0)ok=Math.abs(x-400)<=90&&Math.abs(y-200)<=68;
        if(n===1 && (side===1?y>=182:y<=218)) {o.folds|=side;ok=true;}
        if(n===2)ok=o.taped>=.98;
        if(n===3)ok=Math.abs(x-462)<=42&&Math.abs(y-259)<=26;
      }
      if(ok){
        if(n===2)o.taped=1;
        if(n!==1||o.folds===3)o.packStep++;
        if(o.packStep===4)G.sfx.success();else G.sfx.snap();
      }
      refresh(!ok&&n===3?'Căn nhãn vào khung nét đứt ở góc dưới bên phải.':'');
    }
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
    m.querySelector('#packLater').onclick=onLeave;
    send.onclick=()=>{if(o.packStep===4)onSend();};
    refresh();
  };
})();