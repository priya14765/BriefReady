const VAGUE=/\b(nice|good|modern|simple|clean|attractive|professional|best|fast|soon|asap|some|few|etc|maybe|something|like that|user[- ]friendly|cheap|affordable|premium)\b/gi;
const UNDECIDED=/\b(not (sure|decided|fixed|final(ised|ized)?)|no idea|don'?t know|tbd|to be decided)\b/i;
const ASK=/\b(need|want|must|should|require|include|able to|add|build|create|make|have)/i;
// [decision, pattern that shows it is answered, question]
const CHECKS=[
["Budget",/(₹|\$|\brs\.?\s?\d|\binr\b|budget (is|of))/i,"What is your budget or budget range?"],
["Deadline",/(\b\d{1,2}(st|nd|rd|th)?\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\bwithin \d+|\bin \d+ (days?|weeks?|months?)|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{1,2}\b|\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b|\bby (next )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b)/i,"By what exact date do you need it?"],
["Target users",/\b(customers?|students?|staff|patients?|clients?|members?|users?|visitors?)\b/i,"Who will use it?"],
["Platform",/\b(website|web app|android|ios|mobile app|desktop)\b/i,"Should this be a website, a mobile app or both?"],
["Content and branding",/\b(logo|brand|colou?rs?|photos?|content|text)\b/i,"Who will provide the logo, text and photos?"],
["Success measure",/\b(goal|success|increase|reduce|so that)\b/i,"What result would make this a success?"],
["Sign-off",/\b(approve|approval|review|sign[- ]?off)\b/i,"Who approves the work, and how many revisions are included?"]];
const DELIVER=[[/website|web page|web app/i,"Website or web app"],[/android|ios|mobile app/i,"Mobile app"],[/\border(s|ing)?\b|\bcart\b|sell(ing)? online|online (shop|store)/i,"Online ordering"],[/pay(ment)?s?\b|upi/i,"Payments"],[/log ?in|sign ?up|account/i,"User accounts"],[/book|appointment/i,"Booking"],[/logo/i,"Logo"],[/poster|banner|flyer/i,"Promotional design"],[/report|dashboard/i,"Reports or dashboard"],[/contact|enquir/i,"Contact or enquiry form"]];
function brief(text){
  const parts=text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  const sure=[],unclear=[],other=[],questions=[];
  for(const s of parts){
    const v=[...new Set((s.match(VAGUE)||[]).map(w=>w.toLowerCase()))];
    if(UNDECIDED.test(s)){unclear.push(`"${s}" (not decided yet)`);}
    else if(v.length){unclear.push(`"${s}" (unclear: ${v.join(", ")})`);v.forEach(w=>questions.push(`What exactly do you mean by "${w}"? Please give an example.`));}
    else (ASK.test(s)?sure:other).push(s);
  }
  const missing=CHECKS.filter(c=>!c[1].test(parts.filter(s=>!UNDECIDED.test(s)).join(" ")));
  missing.forEach(c=>questions.push(c[2]));
  const items=DELIVER.filter(d=>d[0].test(text)).map(d=>d[1]);
  const list=(a,p="- ")=>a.length?a.map(x=>p+x).join("\n"):"- None found. Check with the client.";
  return ["PROJECT BRIEF (DRAFT)","","ORIGINAL REQUEST",`"${text}"`,"","CONFIRMED REQUIREMENTS",list(sure),"","UNCLEAR WORDING",list(unclear),"","OTHER NOTES",list(other),"","DECISIONS STILL MISSING",list(missing.map(c=>c[0])),"","DELIVERABLES CHECKLIST",list(items,"[ ] "),"","QUESTIONS FOR THE CLIENT",list([...new Set(questions)])].join("\n");
}
if(typeof document!=="undefined"){
  const $=id=>document.getElementById(id);
  $("go").onclick=()=>{const t=$("in").value.trim();if(!t){$("msg").textContent="Paste a client request first.";return}$("out").value=brief(t);$("msg").textContent="Draft ready. Check every line before sending."};
  $("copy").onclick=async()=>{if(!$("out").value){$("msg").textContent="Draft a brief first.";return}try{await navigator.clipboard.writeText($("out").value);$("msg").textContent="Brief copied."}catch(e){$("out").select();$("msg").textContent="Press and hold the selected text to copy it."}};
  $("sample").onclick=()=>{$("in").value="We need a nice modern website for our bakery soon. Customers should be able to order cakes online. Budget is not decided.";$("go").onclick()};
  $("clear").onclick=()=>{$("in").value=$("out").value="";$("msg").textContent="Cleared."};
  $("save").onclick=()=>{if(!$("out").value){$("msg").textContent="Draft a brief first.";return}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("out").value],{type:"text/plain"}));a.download="project-brief.txt";a.click();$("msg").textContent="Download started."};
}else module.exports=brief;
