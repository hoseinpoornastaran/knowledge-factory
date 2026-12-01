const palettes={green:['#e4efcf','#c9dda9','#b6cb94'],blue:['#dce8f4','#bfd2e5','#a8bfd5'],purple:['#e9e2f5','#d3c4e7','#bcadd3'],orange:['#f5e5ce','#e8cda5','#d5b78c'],gray:['#e4e9e3','#ccd5ca','#b3c0b1']};
function node(id,x,y,label,sub,color='blue',icon='▤',offline=false){const [top,front,side]=palettes[color];return `<g class="node ${offline?'offline':''}" style="--node-top:${top};--node-front:${front};--node-side:${side}" data-node="${id}"><ellipse class="node-shadow" cx="${x}" cy="${y+59}" rx="70" ry="22"/><g transform="translate(${x} ${y})"><polygon class="front" points="-62,0 0,29 0,67 -62,38"/><polygon class="side" points="0,29 62,0 62,38 0,67"/><polygon class="top" points="0,-29 62,0 0,29 -62,0"/><text class="node-icon" x="0" y="4">${icon}</text><text x="0" y="93">${label}</text><text class="node-sub" x="0" y="109">${sub}</text></g></g>`;}
function path(d,active=true,delay=0,speed=3){return `<path class="connection ${active?'':'inactive'}" d="${d}"/>${active?[0,1.5].map(t=>`<circle class="packet" r="4" style="--motion-path:'${d}';--duration:${speed}s;--delay:-${delay+t}s"/>`).join(''):''}`;}
function badge(x,y,text,failed=false){return `<g transform="translate(${x} ${y})"><rect class="server-badge" x="-39" y="-11" rx="10" width="78" height="21"/><circle class="health ${failed?'failed':''}" cx="-27" cy="0" r="3"/><text class="status-label" x="5" y="3">${text}</text></g>`;}
export function systemVisual({config,value,metric}){const lesson={id:config.kind},index=config.stage,traffic=value??600;const speed=Math.max(1.2,4-traffic/700);let lines='',nodes='',caption='';
 if(lesson.id==='balancing'){
 const multiple=index>=2,lb=index>=1,failed=index===3;const by=multiple?285:205;
 lines+=path(lb?'M 183 295 L 289 235 L 310 235':'M 183 295 L 460 135',true,0,speed);
 if(lb){lines+=path('M 390 216 L 460 135',true,.5,speed);if(multiple){lines+=path('M 407 245 L 530 245 L 555 208',!failed,1,speed);lines+=path('M 390 271 L 470 320 L 630 280',true,1.6,speed);}}
 nodes+=node('users',128,by,'Your users',`${traffic.toLocaleString()} requests / second`,'green','♙');
 if(!multiple) { /* Connection origin follows the user platform in the opening scenes. */ lines=lines.replaceAll('183 295','183 215'); }
 if(lb)nodes+=node('balancer',350,215,'Load balancer','one public address','orange','⑂');
 nodes+=node('server-a',multiple?505:520,105,'Server A',multiple?'application server':'650 req/s capacity','blue');
 nodes+=badge(multiple?505:520,56,`${Math.min(100,Math.round(metric.utilization*100))}% load`);
 if(multiple){nodes+=node('server-b',595,205,'Server B',failed?'health check failed':'application server','blue','▤',failed);nodes+=badge(595,156,failed?'offline':`${Math.min(100,Math.round(metric.utilization*100))}% load`,failed);nodes+=node('server-c',505,310,'Server C','application server','blue');nodes+=badge(505,261,`${Math.min(100,Math.round(metric.utilization*100))}% load`);
 // Route the lower connection to Server C's left corner.
 lines=lines.replaceAll('M 390 271 L 470 320 L 630 280','M 390 271 L 420 340 L 450 320');
 // The middle route terminates at the left side of Server B.
 lines=lines.replaceAll('M 407 245 L 530 245 L 555 208','M 407 245 L 485 245 L 540 215');
 }
 caption=['ONE MACHINE · ONE BOTTLENECK','A STABLE ADDRESS FOR A CHANGING SYSTEM','ROUND ROBIN · A, THEN B, THEN C','HEALTH CHECKS · SKIP THE FAILED SERVER','SHARED LOAD · ROOM TO GROW'][index];
 }else if(lesson.id==='caching'){
 lines+=path('M 178 260 L 294 205',true,0,speed);nodes+=node('users',120,250,'Your users','product page requests','green','♙');nodes+=node('app',350,185,'Application','cache-aside reads','blue');
 if(index===0){lines+=path('M 410 200 L 540 280',true,.7,speed);}else{lines+=path('M 405 170 L 540 105',true,.7,speed);lines+=path('M 410 214 L 540 280',index!==3,1.5,speed);if(index===2)lines+=path('M 600 255 L 600 145',true,1,speed);nodes+=node('cache',600,80,'Cache',index===1?'empty · miss':index===4?'expired · refresh':'product:42 · cached','purple','▤');nodes+=badge(600,32,index===3?'90% hits':index===4?'expired':'memory',index===4);}
 nodes+=node('database',600,280,'Database','source of truth','orange','▥');caption=['REPEATED READS · REPEATED WORK','MISS · FALL BACK TO THE DATABASE','FILL · SAVE A COPY IN MEMORY','HIT · REUSE THE ANSWER','TTL · OLD DATA DOES NOT LIVE FOREVER'][index];
 }else{
 nodes+=node('producer',120,210,'Application','produces email jobs','green','▤');const multi=index===4;
 if(index===0){lines+=path('M 182 225 L 530 225',true,0,speed);nodes+=node('worker',590,210,'Email worker','request waits for delivery','blue','✉');}else{
 lines+=path('M 182 225 L 294 225',true,0,speed);nodes+=node('queue',350,210,'Job queue',index===3?'burst · backlog growing':'durable work buffer','purple','≋');
 lines+=path(multi?'M 412 225 L 540 105':'M 412 225 L 530 225',true,.8,speed);nodes+=node('worker-a',590,multi?80:210,multi?'Worker A':'Email worker','650 jobs / second','blue','✉');
 if(index===2)lines+=path('M 530 260 L 412 260',true,1.4,4);
 if(multi){lines+=path('M 412 240 L 540 235',true,1.3,speed);lines+=path('M 412 250 L 475 340 L 540 350',true,2,speed);nodes+=node('worker-b',610,210,'Worker B','650 jobs / second','blue','✉');nodes+=node('worker-c',590,340,'Worker C','650 jobs / second','blue','✉');}
 }
 caption=['SYNCHRONOUS WORK · THE USER WAITS','ACCEPT A JOB · PROCESS IT SEPARATELY','ACKNOWLEDGE · RETRY SAFELY','A BUFFER BUYS TIME, NOT CAPACITY','MORE CONSUMERS · SHARED WORK'][index];
 }
 return {viewBox:lesson.id==='queues'&&index===4?'0 0 760 475':'0 0 760 430',markup:`<path class="scene-base" d="M 65 290 L 390 90 L 710 270 L 395 425 Z" opacity=".35"/>${lines}${nodes}`,caption};
}
