// Strict, review-first local workout speech grammar. No network, no LLM.
const nums={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
export function numeric(raw){if(/^\d+(?:\.\d+)?$/.test(raw))return Number(raw);const a=raw.trim().split(/[ -]+/);if(a.length===1&&Object.hasOwn(nums,a[0]))return nums[a[0]];if(a.length===2&&Object.hasOwn(nums,a[0])&&Object.hasOwn(nums,a[1])&&nums[a[0]]>=20&&nums[a[0]]%10===0&&nums[a[1]]>0&&nums[a[1]]<10)return nums[a[0]]+nums[a[1]];return NaN}
export function parseWorkoutVoice(input){
 if(typeof input!=='string'||input.length>160)return null;
 const s=input.toLowerCase().trim().replace(/^(?:hey )?jarvis[, ]+/, '').replace(/[.!?]+$/,'').replace(/,/g,' ').replace(/\s+/g,' ');
 const m=/^(?:log (?:a |the )?set[ :]*|log )?([a-z\d .-]+?) (reps?|repetitions?|seconds?|laps?)(?: (?:at |with )?([a-z\d .-]+?) (?:pounds?|lbs?|lb))?(?: (left|right|both)(?: side[s]?)?)?$/.exec(s);
 if(!m)return null;
 const reps=numeric(m[1]),unit=m[2].startsWith('rep')?'reps':m[2].startsWith('sec')?'seconds':'laps';
 const weight=m[3]===undefined?null:numeric(m[3]);
 if(!Number.isInteger(reps)||reps<1||reps>3600|| (weight!==null&&(!Number.isFinite(weight)||weight<0||weight>2000)))return null;
 return {reps,unit,weight,side:m[4]||null};
}
