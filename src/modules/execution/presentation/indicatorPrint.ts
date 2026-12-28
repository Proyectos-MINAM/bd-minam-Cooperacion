import {type IndicatorExecution,orderedIndicators,indicatorAmount,indicatorPercent,indicatorNumber,indicatorPercentage,periodKey} from "../application/indicatorExecution";

// The caller escapes textual values. Print one table per year to fit the page.
export function indicatorPrint(matrix:IndicatorExecution):string{
 const years=matrix.years.length?matrix.years:[{year:null,quarters:[] as const}];
 return years.map((y,i)=>{
  const headers=y.quarters.map(q=>'<th colspan="2">Acumulado al trimestre '+q+'</th>').join("");
  const rows=orderedIndicators(matrix).map(r=>'<tr><td style="padding-left:'+(r.parentId?'18':'6')+'px"><strong>'+(r.parentId?'':'Indicador ')+r.code+'</strong><br>'+r.label+'</td><td>'+indicatorNumber(indicatorAmount(matrix,r))+'</td>'+y.quarters.map(q=>'<td>'+indicatorNumber(indicatorAmount(matrix,r,periodKey(y.year!,q)))+'</td><td>'+indicatorPercentage(indicatorPercent(matrix,r,periodKey(y.year!,q)))+'</td>').join("")+'</tr>').join("");
  return '<table class="apec-cell-table indicator-print"><thead><tr><th rowspan="'+(y.year?3:1)+'">Indicador FMAM y meta</th><th rowspan="'+(y.year?3:1)+'">Meta del proyecto</th>'+(y.year?'<th colspan="'+y.quarters.length*2+'">Año '+(i+1)+' – '+y.year+'</th></tr><tr>'+headers+'</tr><tr>'+y.quarters.map(()=>'<th>Cantidad</th><th>Porcentaje acumulado</th>').join(""):'')+'</tr></thead><tbody>'+(rows||'<tr><td colspan="'+(2+y.quarters.length*2)+'">Sin indicadores registrados</td></tr>')+'</tbody></table>';
 }).join("");
}
