import {formattedLines} from "../application/formattedText";
export function FormattedText({value}:{value?:string}){
 if(!value)return null;
 return <div className="execution-formatted-text">{formattedLines(value).map((line,i)=>line.marker?<div key={i} className="execution-text-point"><span>{line.marker}</span><span>{line.text}</span></div>:<div key={i} className="execution-text-paragraph">{line.text||"\u00a0"}</div>)}</div>;
}
