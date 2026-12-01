import {systemVisual} from './system-visual.js';
import {metricsFor} from './system-model.js';
export const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function flow({config}) {
 const n=config.nodes.length, width=Math.max(760,n*180),y=150;
 const lines=config.nodes.slice(1).map((_,i)=>`<path class="connection" d="M ${i*180+150} ${y} L ${(i+1)*180+30} ${y}"/>`).join('');
 const nodes=config.nodes.map((label,i)=>`<g><rect x="${i*180+30}" y="105" width="120" height="90" rx="12" fill="#d8e8bc" stroke="#658c45"/><text x="${i*180+90}" y="155" text-anchor="middle" fill="#24392f" font-size="14">${escapeText(label)}</text><text x="${i*180+90}" y="225" class="scene-label">${i+1}</text></g>`).join('');
 return {viewBox:`0 0 ${width} 300`,markup:lines+nodes,caption:config.caption};
}
function bars({config,value}) {
 const values=config.values.map((v,i)=>i===config.inputIndex&&value!==undefined?value:v),max=Math.max(1,...values),height=Math.max(300,values.length*65+60);
 return {viewBox:`0 0 760 ${height}`,caption:config.caption,markup:values.map((v,i)=>`<text x="25" y="${i*65+65}" font-size="15" fill="currentColor">${escapeText(config.labels[i])}</text><rect x="190" y="${i*65+42}" width="${v/max*430}" height="34" rx="6" fill="#94b760"/><text x="${205+v/max*430}" y="${i*65+65}" font-size="15" fill="currentColor">${v}</text>`).join('')};
}
// Register trusted code here. Course files can select components, never execute code.
export const visualRenderers={system:systemVisual,flow,bars};
export const experimentModels={
 none:()=>({items:[],note:''}),
 system:({config,value})=>metricsFor(config.kind,config.stage,value),
 linear:({config,value})=>({items:[[config.outputLabel,`${Number((value*config.factor+config.offset).toFixed(4))} ${config.outputUnit}`.trim()]],note:config.explanation})
};
export function evaluateExperiment(experiment,value){return experimentModels[experiment.type]({config:experiment.config,value});}
