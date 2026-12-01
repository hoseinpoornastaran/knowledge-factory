import {readFile,readdir} from 'node:fs/promises';
import {validateCourse} from '../src/validate.js';
const schema=JSON.parse(await readFile(new URL('../schema/course.schema.json',import.meta.url)));
const files=process.argv.slice(2);if(!files.length)files.push(...(await readdir('courses')).filter(f=>f.endsWith('.json')).map(f=>`courses/${f}`));
let failed=false;for(const file of files){try{const errors=validateCourse(JSON.parse(await readFile(file,'utf8')),schema);if(errors.length){failed=true;console.error(`${file}\n${errors.join('\n')}`);}else console.log(`Valid: ${file}`);}catch(e){failed=true;console.error(`${file}: ${e.message}`);}}if(failed)process.exitCode=1;
