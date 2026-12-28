import test from "node:test";
import assert from "node:assert/strict";
import {hasValue,hasRecorded,visibleValue} from "../src/core/filledFields.ts";

test("blank data and legacy placeholders do not create a consultation row",()=>{
 for(const val of [null,undefined,""," \n\t","—","–",[],{}])assert.equal(hasValue(val),false);
 for(const val of ["Pendiente","Sin registrar","Sin datos"])assert.equal(hasRecorded(val),false);
 assert.equal(visibleValue("Pendiente"),"");
});
test("zero, false, N/A and authored text remain recorded",()=>{
 for(const val of [0,false,"0","N/A","  Primer punto\n    Segundo punto"])assert.equal(hasRecorded(val),true);
 assert.equal(visibleValue(0),0);
 assert.equal(visibleValue("  A\n    B"),"  A\n    B");
});
