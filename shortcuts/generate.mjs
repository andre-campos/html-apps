// Node.js 18+; no dependencies. Generates unsigned Apple Shortcuts locally.
import {mkdirSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
const groups={
  "Workout Sync": [
    [
      "heart_rate",
      "Heart Rate",
      1
    ],
    [
      "exercise_minutes",
      "Exercise Minutes",
      7
    ],
    [
      "walking_running_distance",
      "Walking + Running Distance",
      7
    ],
    [
      "active_calories",
      "Active Calories",
      7
    ]
  ],
  "Recovery Sync": [
    [
      "resting_hr",
      "Resting Heart Rate",
      7
    ],
    [
      "hrv",
      "Heart Rate Variability",
      7
    ],
    [
      "sleep",
      "Sleep",
      7
    ],
    [
      "respiratory_rate",
      "Respiratory Rate",
      7
    ]
  ],
  "Nutrition Sync": [
    [
      "energy",
      "Dietary Energy",
      7
    ],
    [
      "protein",
      "Protein",
      7
    ],
    [
      "carbohydrates",
      "Carbohydrates",
      7
    ],
    [
      "fat",
      "Total Fat",
      7
    ],
    [
      "water",
      "Water",
      7
    ],
    [
      "fiber",
      "Fiber",
      7
    ]
  ],
  "Body Sync": [
    [
      "weight",
      "Weight",
      14
    ],
    [
      "body_fat",
      "Body Fat Percentage",
      14
    ],
    [
      "lean_mass",
      "Lean Body Mass",
      14
    ],
    [
      "vo2max",
      "VO2 Max",
      30
    ]
  ]
};
function buildShortcut(name,metrics,uuid){
 const actions=[];
 const action=(id,p={})=>{let u=uuid();actions.push({WFWorkflowActionIdentifier:"is.workflow.actions."+id,WFWorkflowActionParameters:{UUID:u,...p}});return u};
 const out=(u,n)=>({Type:"ActionOutput",OutputUUID:u,OutputName:n});
 const attach=v=>({WFSerializationType:"WFTextTokenAttachment",Value:v});
 const token=(...parts)=>{let string="",attachmentsByRange={};for(let p of parts){if(typeof p==="string")string+=p;else{attachmentsByRange["{"+string.length+", 1}"]=p;string+="\uFFFC"}}return {WFSerializationType:"WFTextTokenString",Value:{string,...(Object.keys(attachmentsByRange).length?{attachmentsByRange}:{})}}};
 for(const [key,label,days] of metrics){
  const find=action("filter.health.quantity",{WFContentItemLimitEnabled:false,WFContentItemFilter:{WFSerializationType:"WFContentPredicateTableTemplate",Value:{WFActionParameterFilterPrefix:1,WFContentPredicateBoundedDate:false,WFActionParameterFilterTemplates:[{Bounded:true,Operator:4,Property:"Type",Removable:false,Values:{Enumeration:{Value:label,WFSerializationType:"WFStringSubstitutableState"}}},{Bounded:true,Operator:1001,Property:"Start Date",Removable:true,Values:{Number:String(days),Unit:16}}]}}});
  const group=uuid();action("repeat.each",{GroupingIdentifier:group,WFControlFlowMode:0,WFInput:attach(out(find,"Health Samples"))});
  const detail=prop=>out(action("properties.health.quantity",{WFContentItemPropertyName:prop,WFInput:attach({Type:"Variable",VariableName:"Repeat Item"})}),prop);
  const date=v=>out(action("format.date",{WFDate:token(v),WFDateFormatStyle:"Custom",WFDateFormat:"yyyy-MM-dd'T'HH:mm:ssXXX"}),"Formatted Date");
  const start=date(detail("Start Date")),end=date(detail("End Date")),value=detail("Value"),unit=key==="sleep"?"category":detail("Unit"),source=detail("Source");
  action("gettext",{WFTextActionText:token(key,"\t",start,"\t",end,"\t",value,"\t",unit,"\t",source)});
  const repeat=action("repeat.each",{GroupingIdentifier:group,WFControlFlowMode:2});
  const combined=action("text.combine",{WFInput:attach(out(repeat,"Repeat Results")),WFTextSeparator:"New Lines"});
  const content=action("gettext",{WFTextActionText:token("type\tstart\tend\tvalue\tunit\tsource\n",out(combined,"Combined Text"))});
  action("documentpicker.save",{WFInput:attach(out(content,"Text")),WFAskWhereToSave:false,WFFileDestinationPath:"hyrox-health-"+key+".tsv",WFSaveFileOverwrite:true});
 }
 return {WFWorkflowName:"HYROX "+name,WFWorkflowActions:actions,WFWorkflowClientVersion:"2700.0.4",WFWorkflowMinimumClientVersion:900,WFWorkflowMinimumClientVersionString:"900",WFWorkflowIcon:{WFWorkflowIconGlyphNumber:59511,WFWorkflowIconStartColor:4282601983},WFWorkflowImportQuestions:[],WFWorkflowInputContentItemClasses:[],WFWorkflowOutputContentItemClasses:[],WFWorkflowTypes:[],WFWorkflowHasOutputFallback:false};
}
function xmlPlist(o){
 const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 function x(v){if(Array.isArray(v))return "<array>"+v.map(x).join("")+"</array>";if(v&&typeof v==="object")return "<dict>"+Object.entries(v).map(([k,v])=>"<key>"+e(k)+"</key>"+x(v)).join("")+"</dict>";if(typeof v==="boolean")return v?"<true/>":"<false/>";if(typeof v==="number")return "<integer>"+v+"</integer>";return "<string>"+e(v)+"</string>"}
 return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">'+x(o)+"</plist>\n";
}
const dest=process.argv[2]||'unsigned';mkdirSync(dest,{recursive:true});
const single=process.argv[3]==='--single';
const workflows=single?Object.values(groups).flat().map(m=>[m[0],[m]]):Object.entries(groups);
for(const [name,metrics] of workflows){const file=join(dest,'HYROX '+name+'.shortcut');writeFileSync(file,xmlPlist(buildShortcut(name,metrics,()=>randomUUID().toUpperCase())));console.log(file)}
