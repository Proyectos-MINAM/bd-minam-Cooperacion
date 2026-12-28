/** Keep original line breaks and markers; indent continuations without renumbering. */
export function formattedLines(value?:string) {
 return (value||"").replace(/\r\n?/g,"\n").split("\n").map(line=>{
  const match=line.match(/^([ \t]*)(\d+[.)]|[a-zA-Z][.)]|[-•])([ \t]+)(.*)$/);
  return match?{marker:match[2],text:match[4],indent:match[1],separator:match[3]}:{marker:"",text:line,indent:"",separator:""};
 });
}
