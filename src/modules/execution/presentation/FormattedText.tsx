import {formattedLines} from "../application/formattedText";
export function FormattedText({value}:{value?:string}){
 if(!value?.trim())return null;
 return <div className="execution-formatted-text">{formattedLines(value).map((line,i)=>line.marker?<div key={i} className="execution-text-point"><span>{line.indent}{line.marker}{line.separator}</span><span>{line.text}</span></div>:<div key={i} className="execution-text-paragraph">{line.text}</div>)}</div>;
}
