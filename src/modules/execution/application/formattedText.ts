/** Keep original line breaks and markers; indent continuations without renumbering. */
export function formattedLines(value?:string) {
 return (value||"").replace(/\r\n?/g,"\n").split("\n").map(line=>{
  const match=line.match(/^\s*((?:\d+[.)]|[a-zA-Z][.)]|[-•])\s+)(.*)$/);
  return match?{marker:match[1].trim(),text:match[2]}:{marker:"",text:line};
 });
}
