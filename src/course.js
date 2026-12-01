export function parseRoute(course,hash){const [,id,raw]=hash.split('/');const lesson=course.lessons.find(l=>l.id===id)||course.lessons[0];const n=Number(raw);return {lesson,index:Number.isInteger(n)?Math.max(0,Math.min(lesson.steps.length-1,n-1)):0};}
export function storageKey(course,key){return `knowledge-factory:${course.id}:${key}`;}
export function normalizeInput(exp,value){const n=Number(value);return Number.isFinite(n)?Math.min(exp.max,Math.max(exp.min,exp.min+Math.round((n-exp.min)/exp.step)*exp.step)):exp.default;}
