// Implements the explicit keyword subset used by course.schema.json.
// This is not a general-purpose JSON Schema engine.
export function validateSchema(value,schema,path='$') {
 const errors=[];const add=message=>errors.push(`${path}: ${message}`);
 if(schema.oneOf){const matches=schema.oneOf.map(s=>validateSchema(value,s,path));if(matches.filter(e=>!e.length).length!==1){add('must match exactly one component configuration');errors.push(...matches.sort((a,b)=>a.length-b.length)[0]);}return errors;}
 if('const'in schema&&value!==schema.const)add(`must equal ${JSON.stringify(schema.const)}`);
 if(schema.enum&&!schema.enum.includes(value))add(`must be one of ${schema.enum.join(', ')}`);
 const type=Array.isArray(value)?'array':value===null?'null':typeof value;
 if(schema.type&&!(schema.type==='integer'?Number.isInteger(value):schema.type===type)){add(`expected ${schema.type}`);return errors;}
 if(type==='number') {if(!Number.isFinite(value))add('must be finite');if(schema.minimum!==undefined&&value<schema.minimum)add(`minimum ${schema.minimum}`);if(schema.maximum!==undefined&&value>schema.maximum)add(`maximum ${schema.maximum}`);if(schema.exclusiveMinimum!==undefined&&value<=schema.exclusiveMinimum)add(`must be greater than ${schema.exclusiveMinimum}`);}
 if(type==='string'){if(schema.minLength&&value.trim().length<schema.minLength)add('must not be empty');if(schema.pattern&&!new RegExp(schema.pattern).test(value))add(`must match ${schema.pattern}`);}
 if(type==='array'){if(schema.minItems&&value.length<schema.minItems)add(`requires at least ${schema.minItems} items`);if(schema.items)value.forEach((v,i)=>errors.push(...validateSchema(v,schema.items,`${path}[${i}]`)));}
 if(type==='object'){for(const k of schema.required||[])if(!Object.hasOwn(value,k))add(`missing ${k}`);for(const [k,v]of Object.entries(value)){if(schema.properties?.[k])errors.push(...validateSchema(v,schema.properties[k],`${path}.${k}`));else if(schema.additionalProperties===false)add(`unknown field ${k}`);}}
 return errors;
}
export function validateCourse(course,schema){
 const errors=validateSchema(course,schema);if(errors.length)return errors;
 const ids=new Set();for(const [i,l]of course.lessons.entries()){
 const p=`$.lessons[${i}]`;if(ids.has(l.id))errors.push(`${p}.id: duplicate ${l.id}`);ids.add(l.id);
 const steps=new Set();for(const [j,s]of l.steps.entries()){
 const q=`${p}.steps[${j}]`;if(steps.has(s.id))errors.push(`${q}.id: duplicate ${s.id}`);steps.add(s.id);
 const e=s.experiment,v=s.visual;if(e.type!=='none'){
 if(e.max<=e.min)errors.push(`${q}.experiment: max must exceed min`);
 if(e.default<e.min||e.default>e.max)errors.push(`${q}.experiment.default: outside range`);
 const slots=(e.default-e.min)/e.step;if(Math.abs(slots-Math.round(slots))>1e-8)errors.push(`${q}.experiment.default: must align with step`);
 if(e.step>e.max-e.min)errors.push(`${q}.experiment.step: exceeds range`);
 }
 if(v.type==='system'&&(e.type!=='system'||v.config.kind!==e.config.kind||v.config.stage!==e.config.stage))errors.push(`${q}: system visual requires a matching system experiment`);
 if(v.type==='bars'){
 if(v.config.labels.length!==v.config.values.length)errors.push(`${q}.visual: labels and values must have equal length`);
 if(v.config.inputIndex!==undefined&&(v.config.inputIndex>=v.config.values.length||e.type==='none'||e.min<0))errors.push(`${q}.visual.inputIndex: requires an existing bar and a nonnegative experiment input`);
 }
 }}return errors;
}
