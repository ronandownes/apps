// Developer helper. No package install is needed to open the activity.
const fs=require('node:fs'),path=require('node:path'),katex=require('katex');
const file=name=>path.join(__dirname,name);
const groups=JSON.parse(fs.readFileSync(file('questions.js'),'utf8').replace(/^const tasks = /,'').replace(/;\s*$/,''));
const parts=new Set(['x']);
for(const task of groups.flat()){
 const {answer,divisor,dividend,methods,problem}=task;
 const product=Array(dividend.length).fill(0);
 divisor.forEach((c,i)=>answer.forEach((k,j)=>product[i+j]+=c*k));
 if(JSON.stringify(product)!==JSON.stringify(dividend))throw Error(problem);
 parts.add(problem);
 for(const m of methods){
  for(const s of m.steps)s.split('$').forEach((value,i)=>{if(i%2)parts.add(value)});
  if(m.root)parts.add(m.root);
  if(m.rows)for(const value of m.rows.flat())if(value)parts.add(value);
 }
}
const mapping=Object.fromEntries([...parts].sort().map(k=>[k,katex.renderToString(k,{output:'mathml',throwOnError:true,strict:'error'}).match(/<semantics>(.*?)<annotation/)[1]]));
fs.writeFileSync(file('notation.js'),'// Pre-rendered MathML generated with KaTeX '+katex.version+'.\nconst notation = '+JSON.stringify(mapping)+';\n');
