var t_=Object.create;var Xh=Object.defineProperty;var n_=Object.getOwnPropertyDescriptor;var i_=Object.getOwnPropertyNames;var s_=Object.getPrototypeOf,r_=Object.prototype.hasOwnProperty;var o_=i=>{throw TypeError(i)};var a_=(i,e)=>()=>{try{return e||i((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},Ga=(i,e)=>{for(var t in e)Xh(i,t,{get:e[t],enumerable:!0})},c_=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of i_(e))!r_.call(i,s)&&s!==t&&Xh(i,s,{get:()=>e[s],enumerable:!(n=n_(e,s))||n.enumerable});return i};var hp=(i,e,t)=>(t=i!=null?t_(s_(i)):{},c_(e||!i||!i.__esModule?Xh(t,"default",{value:i,enumerable:!0}):t,i));var Qr=(i,e,t)=>e.has(i)?o_("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(i):e.set(i,t);var fd=a_((A2,ud)=>{"use strict";var se={};se.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)};se.localCName=se.generateIdentifier();se.splitLines=function(i){return i.trim().split(`
`).map(e=>e.trim())};se.splitSections=function(i){return i.split(`
m=`).map((t,n)=>(n>0?"m="+t:t).trim()+`\r
`)};se.getDescription=function(i){let e=se.splitSections(i);return e&&e[0]};se.getMediaSections=function(i){let e=se.splitSections(i);return e.shift(),e};se.matchPrefix=function(i,e){return se.splitLines(i).filter(t=>t.indexOf(e)===0)};se.parseCandidate=function(i){let e;i.indexOf("a=candidate:")===0?e=i.substring(12).split(" "):e=i.substring(10).split(" ");let t={foundation:e[0],component:{1:"rtp",2:"rtcp"}[e[1]]||e[1],protocol:e[2].toLowerCase(),priority:parseInt(e[3],10),ip:e[4],address:e[4],port:parseInt(e[5],10),type:e[7]};for(let n=8;n<e.length;n+=2)switch(e[n]){case"raddr":t.relatedAddress=e[n+1];break;case"rport":t.relatedPort=parseInt(e[n+1],10);break;case"tcptype":t.tcpType=e[n+1];break;case"ufrag":t.ufrag=e[n+1],t.usernameFragment=e[n+1];break;default:t[e[n]]===void 0&&(t[e[n]]=e[n+1]);break}return t};se.writeCandidate=function(i){let e=[];e.push(i.foundation);let t=i.component;t==="rtp"?e.push(1):t==="rtcp"?e.push(2):e.push(t),e.push(i.protocol.toUpperCase()),e.push(i.priority),e.push(i.address||i.ip),e.push(i.port);let n=i.type;return e.push("typ"),e.push(n),n!=="host"&&i.relatedAddress&&i.relatedPort!==void 0&&(e.push("raddr"),e.push(i.relatedAddress),e.push("rport"),e.push(i.relatedPort)),i.tcpType&&i.protocol.toLowerCase()==="tcp"&&(e.push("tcptype"),e.push(i.tcpType)),(i.usernameFragment||i.ufrag)&&(e.push("ufrag"),e.push(i.usernameFragment||i.ufrag)),"candidate:"+e.join(" ")};se.parseIceOptions=function(i){return i.substring(14).split(" ")};se.parseRtpMap=function(i){let e=i.substring(9).split(" "),t={payloadType:parseInt(e.shift(),10)};return e=e[0].split("/"),t.name=e[0],t.clockRate=parseInt(e[1],10),t.channels=e.length===3?parseInt(e[2],10):1,t.numChannels=t.channels,t};se.writeRtpMap=function(i){let e=i.payloadType;i.preferredPayloadType!==void 0&&(e=i.preferredPayloadType);let t=i.channels||i.numChannels||1;return"a=rtpmap:"+e+" "+i.name+"/"+i.clockRate+(t!==1?"/"+t:"")+`\r
`};se.parseExtmap=function(i){let e=i.substring(9).split(" ");return{id:parseInt(e[0],10),direction:e[0].indexOf("/")>0?e[0].split("/")[1]:"sendrecv",uri:e[1],attributes:e.slice(2).join(" ")}};se.writeExtmap=function(i){return"a=extmap:"+(i.id||i.preferredId)+(i.direction&&i.direction!=="sendrecv"?"/"+i.direction:"")+" "+i.uri+(i.attributes?" "+i.attributes:"")+`\r
`};se.parseFmtp=function(i){let e={},t=i.substring(i.indexOf(" ")+1).split(";");for(let n=0;n<t.length;n++){let[s,...r]=t[n].trim().split("=");e[s.trim()]=r.length?r.join("="):void 0}return e};se.writeFmtp=function(i){let e="",t=i.payloadType;if(i.preferredPayloadType!==void 0&&(t=i.preferredPayloadType),i.parameters&&Object.keys(i.parameters).length){let n=[];Object.keys(i.parameters).forEach(s=>{i.parameters[s]!==void 0?n.push(s+"="+i.parameters[s]):n.push(s)}),e+="a=fmtp:"+t+" "+n.join(";")+`\r
`}return e};se.parseRtcpFb=function(i){let e=i.substring(i.indexOf(" ")+1).split(" ");return{type:e.shift(),parameter:e.join(" ")}};se.writeRtcpFb=function(i){let e="",t=i.payloadType;return i.preferredPayloadType!==void 0&&(t=i.preferredPayloadType),i.rtcpFeedback&&i.rtcpFeedback.length&&i.rtcpFeedback.forEach(n=>{e+="a=rtcp-fb:"+t+" "+n.type+(n.parameter&&n.parameter.length?" "+n.parameter:"")+`\r
`}),e};se.parseSsrcMedia=function(i){let e=i.indexOf(" "),t={ssrc:parseInt(i.substring(7,e),10)},n=i.indexOf(":",e);return n>-1?(t.attribute=i.substring(e+1,n),t.value=i.substring(n+1)):t.attribute=i.substring(e+1),t};se.parseSsrcGroup=function(i){let e=i.substring(13).split(" ");return{semantics:e.shift(),ssrcs:e.map(t=>parseInt(t,10))}};se.getMid=function(i){let e=se.matchPrefix(i,"a=mid:")[0];if(e)return e.substring(6)};se.parseFingerprint=function(i){let e=i.substring(14).split(" ");return{algorithm:e[0].toLowerCase(),value:e[1].toUpperCase()}};se.getDtlsParameters=function(i,e){return{role:"auto",fingerprints:se.matchPrefix(i+e,"a=fingerprint:").map(se.parseFingerprint)}};se.writeDtlsParameters=function(i,e){let t="a=setup:"+e+`\r
`;return i.fingerprints.forEach(n=>{t+="a=fingerprint:"+n.algorithm+" "+n.value+`\r
`}),t};se.parseCryptoLine=function(i){let e=i.substring(9).split(" ");return{tag:parseInt(e[0],10),cryptoSuite:e[1],keyParams:e[2],sessionParams:e.slice(3)}};se.writeCryptoLine=function(i){return"a=crypto:"+i.tag+" "+i.cryptoSuite+" "+(typeof i.keyParams=="object"?se.writeCryptoKeyParams(i.keyParams):i.keyParams)+(i.sessionParams?" "+i.sessionParams.join(" "):"")+`\r
`};se.parseCryptoKeyParams=function(i){if(i.indexOf("inline:")!==0)return null;let e=i.substring(7).split("|");return{keyMethod:"inline",keySalt:e[0],lifeTime:e[1],mkiValue:e[2]?e[2].split(":")[0]:void 0,mkiLength:e[2]?e[2].split(":")[1]:void 0}};se.writeCryptoKeyParams=function(i){return i.keyMethod+":"+i.keySalt+(i.lifeTime?"|"+i.lifeTime:"")+(i.mkiValue&&i.mkiLength?"|"+i.mkiValue+":"+i.mkiLength:"")};se.getCryptoParameters=function(i,e){return se.matchPrefix(i+e,"a=crypto:").map(se.parseCryptoLine)};se.getIceParameters=function(i,e){let t=se.matchPrefix(i+e,"a=ice-ufrag:")[0],n=se.matchPrefix(i+e,"a=ice-pwd:")[0];return t&&n?{usernameFragment:t.substring(12),password:n.substring(10)}:null};se.writeIceParameters=function(i){let e="a=ice-ufrag:"+i.usernameFragment+`\r
a=ice-pwd:`+i.password+`\r
`;return i.iceLite&&(e+=`a=ice-lite\r
`),e};se.parseRtpParameters=function(i){let e={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},n=se.splitLines(i)[0].split(" ");e.profile=n[2];for(let r=3;r<n.length;r++){let o=n[r],a=se.matchPrefix(i,"a=rtpmap:"+o+" ")[0];if(a){let c=se.parseRtpMap(a),l=se.matchPrefix(i,"a=fmtp:"+o+" ");switch(c.parameters=l.length?se.parseFmtp(l[0]):{},c.rtcpFeedback=se.matchPrefix(i,"a=rtcp-fb:"+o+" ").map(se.parseRtcpFb),e.codecs.push(c),c.name.toUpperCase()){case"RED":case"ULPFEC":e.fecMechanisms.push(c.name.toUpperCase());break;default:break}}}se.matchPrefix(i,"a=extmap:").forEach(r=>{e.headerExtensions.push(se.parseExtmap(r))});let s=se.matchPrefix(i,"a=rtcp-fb:* ").map(se.parseRtcpFb);return e.codecs.forEach(r=>{s.forEach(o=>{r.rtcpFeedback.find(c=>c.type===o.type&&c.parameter===o.parameter)||r.rtcpFeedback.push(o)})}),e};se.writeRtpDescription=function(i,e){let t="";t+="m="+i+" ",t+=e.codecs.length>0?"9":"0",t+=" "+(e.profile||"UDP/TLS/RTP/SAVPF")+" ",t+=e.codecs.map(s=>s.preferredPayloadType!==void 0?s.preferredPayloadType:s.payloadType).join(" ")+`\r
`,t+=`c=IN IP4 0.0.0.0\r
`,t+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,e.codecs.forEach(s=>{t+=se.writeRtpMap(s),t+=se.writeFmtp(s),t+=se.writeRtcpFb(s)});let n=0;return e.codecs.forEach(s=>{s.maxptime>n&&(n=s.maxptime)}),n>0&&(t+="a=maxptime:"+n+`\r
`),e.headerExtensions&&e.headerExtensions.forEach(s=>{t+=se.writeExtmap(s)}),t};se.parseRtpEncodingParameters=function(i){let e=[],t=se.parseRtpParameters(i),n=t.fecMechanisms.indexOf("RED")!==-1,s=t.fecMechanisms.indexOf("ULPFEC")!==-1,r=se.matchPrefix(i,"a=ssrc:").map(h=>se.parseSsrcMedia(h)).filter(h=>h.attribute==="cname"),o=r.length>0&&r[0].ssrc,a,c=se.matchPrefix(i,"a=ssrc-group:FID").map(h=>h.substring(17).split(" ").map(f=>parseInt(f,10)));c.length>0&&c[0].length>1&&c[0][0]===o&&(a=c[0][1]),t.codecs.forEach(h=>{if(h.name.toUpperCase()==="RTX"&&h.parameters.apt){let u={ssrc:o,codecPayloadType:parseInt(h.parameters.apt,10)};o&&a&&(u.rtx={ssrc:a}),e.push(u),n&&(u=JSON.parse(JSON.stringify(u)),u.fec={ssrc:o,mechanism:s?"red+ulpfec":"red"},e.push(u))}}),e.length===0&&o&&e.push({ssrc:o});let l=se.matchPrefix(i,"b=");return l.length&&(l[0].indexOf("b=TIAS:")===0?l=parseInt(l[0].substring(7),10):l[0].indexOf("b=AS:")===0?l=parseInt(l[0].substring(5),10)*1e3*.95-2e3*8:l=void 0,e.forEach(h=>{h.maxBitrate=l})),e};se.parseRtcpParameters=function(i){let e={},t=se.matchPrefix(i,"a=ssrc:").map(r=>se.parseSsrcMedia(r)).filter(r=>r.attribute==="cname")[0];t&&(e.cname=t.value,e.ssrc=t.ssrc);let n=se.matchPrefix(i,"a=rtcp-rsize");e.reducedSize=n.length>0,e.compound=n.length===0;let s=se.matchPrefix(i,"a=rtcp-mux");return e.mux=s.length>0,e};se.writeRtcpParameters=function(i){let e="";return i.reducedSize&&(e+=`a=rtcp-rsize\r
`),i.mux&&(e+=`a=rtcp-mux\r
`),i.ssrc!==void 0&&i.cname&&(e+="a=ssrc:"+i.ssrc+" cname:"+i.cname+`\r
`),e};se.parseMsid=function(i){let e,t=se.matchPrefix(i,"a=msid:");if(t.length===1)return e=t[0].substring(7).split(" "),{stream:e[0],track:e[1]};let n=se.matchPrefix(i,"a=ssrc:").map(s=>se.parseSsrcMedia(s)).filter(s=>s.attribute==="msid");if(n.length>0)return e=n[0].value.split(" "),{stream:e[0],track:e[1]}};se.parseSctpDescription=function(i){let e=se.parseMLine(i),t=se.matchPrefix(i,"a=max-message-size:"),n;t.length>0&&(n=parseInt(t[0].substring(19),10)),isNaN(n)&&(n=65536);let s=se.matchPrefix(i,"a=sctp-port:");if(s.length>0)return{port:parseInt(s[0].substring(12),10),protocol:e.fmt,maxMessageSize:n};let r=se.matchPrefix(i,"a=sctpmap:");if(r.length>0){let o=r[0].substring(10).split(" ");return{port:parseInt(o[0],10),protocol:o[1],maxMessageSize:n}}};se.writeSctpDescription=function(i,e){let t=[];return i.protocol!=="DTLS/SCTP"?t=["m="+i.kind+" 9 "+i.protocol+" "+e.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+e.port+`\r
`]:t=["m="+i.kind+" 9 "+i.protocol+" "+e.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+e.port+" "+e.protocol+` 65535\r
`],e.maxMessageSize!==void 0&&t.push("a=max-message-size:"+e.maxMessageSize+`\r
`),t.join("")};se.generateSessionId=function(){return Math.random().toString().substr(2,22)};se.writeSessionBoilerplate=function(i,e,t){let n,s=e!==void 0?e:2;return i?n=i:n=se.generateSessionId(),`v=0\r
o=`+(t||"thisisadapterortc")+" "+n+" "+s+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`};se.getDirection=function(i,e){let t=se.splitLines(i);for(let n=0;n<t.length;n++)switch(t[n]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return t[n].substring(2);default:}return e?se.getDirection(e):"sendrecv"};se.getKind=function(i){return se.splitLines(i)[0].split(" ")[0].substring(2)};se.isRejected=function(i){return i.split(" ",2)[1]==="0"};se.parseMLine=function(i){let t=se.splitLines(i)[0].substring(2).split(" ");return{kind:t[0],port:parseInt(t[1],10),protocol:t[2],fmt:t.slice(3).join(" ")}};se.parseOLine=function(i){let t=se.matchPrefix(i,"o=")[0].substring(2).split(" ");return{username:t[0],sessionId:t[1],sessionVersion:parseInt(t[2],10),netType:t[3],addressType:t[4],address:t[5]}};se.isValidSDP=function(i){if(typeof i!="string"||i.length===0)return!1;let e=se.splitLines(i);for(let t=0;t<e.length;t++)if(e[t].length<2||e[t].charAt(1)!=="=")return!1;return!0};typeof ud=="object"&&(ud.exports=se)});var $p=0,Cu=1,Jp=2;var Es=1,Zp=2,Cr=3,ns=0,sn=1,fn=2,ws=0,is=1,ki=2,Ru=3,Pu=4,Kp=5;var As=100,jp=101,Qp=102,em=103,tm=104,nm=200,im=201,sm=202,rm=203,Iu=204,Lu=205,om=206,am=207,cm=208,lm=209,hm=210,um=211,fm=212,dm=213,pm=214,yc=0,vc=1,bc=2,fr=3,Sc=4,Mc=5,Tc=6,Ec=7,Jo=0,mm=1,gm=2,_i=0,Du=1,Nu=2,Uu=3,Ou=4,Fu=5,ku=6,Zo=7;var Bu=300,Cs=301,Rr=302,tl=303,nl=304,fi=1e3,ui=1001,wc=1002,tn=1003,_m=1004;var Ko=1005;var an=1006,il=1007;var ri=1008;var Dn=1009,zu=1010,Hu=1011,Pr=1012,sl=1013,oi=1014,Jn=1015,ai=1016,rl=1017,ol=1018,Rs=1020,Gu=35902,Vu=35899,Wu=1021,Xu=1022,Gn=1023,Ui=1026,Bi=1027,al=1028,cl=1029,ss=1030,ll=1031;var hl=1033,jo=33776,Qo=33777,ea=33778,ta=33779,ul=35840,fl=35841,dl=35842,pl=35843,ml=36196,gl=37492,_l=37496,xl=37488,yl=37489,na=37490,vl=37491,bl=37808,Sl=37809,Ml=37810,Tl=37811,El=37812,wl=37813,Al=37814,Cl=37815,Rl=37816,Pl=37817,Il=37818,Ll=37819,Dl=37820,Nl=37821,Ul=36492,Ol=36494,Fl=36495,kl=36283,Bl=36284,ia=36285,zl=36286;var go=2300,Ac=2301,_c=2302,gu=2303,_u=2400,xu=2401,yu=2402;var xm=3200;var Ir=0,ym=1,zi="",It="srgb",_o="srgb-linear",xo="linear",vt="srgb";var xc=7680;var vm=519,bm=512,Sm=513,Mm=514,qu=515,Tm=516,Em=517,Yu=518,$u=519,Ju=35044,xi=35048;var Zu="300 es",Yn=2e3,dr=2001;function l_(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function h_(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function yo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function wm(){let i=yo("canvas");return i.style.display="block",i}var up={},pr=null;function vo(...i){let e="THREE."+i.shift();pr?pr("log",e,...i):console.log(e,...i)}function Am(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ve(...i){i=Am(i);let e="THREE."+i.shift();if(pr)pr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function We(...i){i=Am(i);let e="THREE."+i.shift();if(pr)pr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function ho(...i){let e=i.join(" ");e in up||(up[e]=!0,Ve(...i))}function Cm(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Rm={[yc]:yc,[bc]:Tc,[Sc]:Sc,[fr]:Mc,[vc]:vc,[Tc]:bc,[Ec]:Ec,[Mc]:fr},di=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},mn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],fp=1234567,uo=Math.PI/180,mr=180/Math.PI;function Hi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(mn[i&255]+mn[i>>8&255]+mn[i>>16&255]+mn[i>>24&255]+"-"+mn[e&255]+mn[e>>8&255]+"-"+mn[e>>16&15|64]+mn[e>>24&255]+"-"+mn[t&63|128]+mn[t>>8&255]+"-"+mn[t>>16&255]+mn[t>>24&255]+mn[n&255]+mn[n>>8&255]+mn[n>>16&255]+mn[n>>24&255]).toLowerCase()}function ot(i,e,t){return Math.max(e,Math.min(t,i))}function Ku(i,e){return(i%e+e)%e}function u_(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function f_(i,e,t){return i!==e?(t-i)/(e-i):0}function fo(i,e,t){return(1-t)*i+t*e}function d_(i,e,t,n){return fo(i,e,1-Math.exp(-t*n))}function p_(i,e=1){return e-Math.abs(Ku(i,e*2)-e)}function m_(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function g_(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function __(i,e){return i+Math.floor(Math.random()*(e-i+1))}function x_(i,e){return i+Math.random()*(e-i)}function y_(i){return i*(.5-Math.random())}function v_(i){i!==void 0&&(fp=i);let e=fp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function b_(i){return i*uo}function S_(i){return i*mr}function M_(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function T_(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function ju(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function E_(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),_=o((n-e)/2);switch(s){case"XYX":i.set(a*h,c*u,c*f,a*l);break;case"YZY":i.set(c*f,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*f,a*h,a*l);break;case"XZX":i.set(a*h,c*_,c*d,a*l);break;case"YXY":i.set(c*d,a*h,c*_,a*l);break;case"ZYZ":i.set(c*_,c*d,a*h,a*l);break;default:Ve("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Hl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Qu(i,e){if(e.constructor===Float32Array)return i;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function ef(i,e){if(e.constructor===Float32Array)return i;let t=Hl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Gl={DEG2RAD:uo,RAD2DEG:mr,generateUUID:Hi,clamp:ot,euclideanModulo:Ku,mapLinear:u_,inverseLerp:f_,lerp:fo,damp:d_,pingpong:p_,smoothstep:m_,smootherstep:g_,randInt:__,randFloat:x_,randFloatSpread:y_,seededRandom:v_,degToRad:b_,radToDeg:S_,isPowerOfTwo:M_,ceilPowerOfTwo:T_,floorPowerOfTwo:ju,setQuaternionFromProperEuler:E_,normalize:ef,denormalize:Qu},af=class af{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};af.prototype.isVector2=!0;var ce=af,cn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],_=r[o+2],x=r[o+3];if(u!==x||c!==f||l!==d||h!==_){let m=c*f+l*d+h*_+u*x;m<0&&(f=-f,d=-d,_=-_,x=-x,m=-m);let p=1-a;if(m<.9995){let y=Math.acos(m),S=Math.sin(y);p=Math.sin(p*y)/S,a=Math.sin(a*y)/S,c=c*p+f*a,l=l*p+d*a,h=h*p+_*a,u=u*p+x*a}else{c=c*p+f*a,l=l*p+d*a,h=h*p+_*a,u=u*p+x*a;let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],_=r[o+3];return e[t]=a*_+h*u+c*d-l*f,e[t+1]=c*_+h*f+l*u-a*d,e[t+2]=l*_+h*d+a*f-c*u,e[t+3]=h*_-a*u-c*f-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),_=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*_,this._y=l*d*u-f*h*_,this._z=l*h*_+f*d*u,this._w=l*h*u-f*d*_;break;case"YXZ":this._x=f*h*u+l*d*_,this._y=l*d*u-f*h*_,this._z=l*h*_-f*d*u,this._w=l*h*u+f*d*_;break;case"ZXY":this._x=f*h*u-l*d*_,this._y=l*d*u+f*h*_,this._z=l*h*_+f*d*u,this._w=l*h*u-f*d*_;break;case"ZYX":this._x=f*h*u-l*d*_,this._y=l*d*u+f*h*_,this._z=l*h*_-f*d*u,this._w=l*h*u+f*d*_;break;case"YZX":this._x=f*h*u+l*d*_,this._y=l*d*u+f*h*_,this._z=l*h*_-f*d*u,this._w=l*h*u-f*d*_;break;case"XZY":this._x=f*h*u-l*d*_,this._y=l*d*u-f*h*_,this._z=l*h*_+f*d*u,this._w=l*h*u+f*d*_;break;default:Ve("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},cf=class cf{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(dp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(dp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qh.copy(this).projectOnVector(e),this.sub(qh)}reflect(e){return this.sub(qh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};cf.prototype.isVector3=!0;var O=cf,qh=new O,dp=new cn,lf=class lf{constructor(e,t,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],_=n[8],x=s[0],m=s[3],p=s[6],y=s[1],S=s[4],v=s[7],E=s[2],C=s[5],g=s[8];return r[0]=o*x+a*y+c*E,r[3]=o*m+a*S+c*C,r[6]=o*p+a*v+c*g,r[1]=l*x+h*y+u*E,r[4]=l*m+h*S+u*C,r[7]=l*p+h*v+u*g,r[2]=f*x+d*y+_*E,r[5]=f*m+d*S+_*C,r[8]=f*p+d*v+_*g,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,_=t*u+n*f+s*d;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/_;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=d*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return ho("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Yh.makeScale(e,t)),this}rotate(e){return ho("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Yh.makeRotation(-e)),this}translate(e,t){return ho("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Yh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};lf.prototype.isMatrix3=!0;var Je=lf,Yh=new Je,pp=new Je().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mp=new Je().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function w_(){let i={enabled:!0,workingColorSpace:_o,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===vt&&(s.r=Ni(s.r),s.g=Ni(s.g),s.b=Ni(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===vt&&(s.r=ur(s.r),s.g=ur(s.g),s.b=ur(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===zi?xo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[_o]:{primaries:e,whitePoint:n,transfer:xo,toXYZ:pp,fromXYZ:mp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:It},outputColorSpaceConfig:{drawingBufferColorSpace:It}},[It]:{primaries:e,whitePoint:n,transfer:vt,toXYZ:pp,fromXYZ:mp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:It}}}),i}var pt=w_();function Ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ur(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ys,Cc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ys===void 0&&(Ys=yo("canvas")),Ys.width=e.width,Ys.height=e.height;let s=Ys.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ys}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=yo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ni(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ni(t[n]/255)*255):t[n]=Ni(t[n]);return{data:t,width:e.width,height:e.height}}else return Ve("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},A_=0,gr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:A_++}),this.uuid=Hi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push($h(s[o].image)):r.push($h(s[o]))}else r=$h(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function $h(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Cc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ve("Texture: Unable to serialize Texture."),{})}var C_=0,Jh=new O,Cn=class i extends di{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=ui,s=ui,r=an,o=ri,a=Gn,c=Dn,l=i.DEFAULT_ANISOTROPY,h=zi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:C_++}),this.uuid=Hi(),this.name="",this.source=new gr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ce(0,0),this.repeat=new ce(1,1),this.center=new ce(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Je,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Jh).x}get height(){return this.source.getSize(Jh).y}get depth(){return this.source.getSize(Jh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ve(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Bu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fi:e.x=e.x-Math.floor(e.x);break;case ui:e.x=e.x<0?0:1;break;case wc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case fi:e.y=e.y-Math.floor(e.y);break;case ui:e.y=e.y<0?0:1;break;case wc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Cn.DEFAULT_IMAGE=null;Cn.DEFAULT_MAPPING=Bu;Cn.DEFAULT_ANISOTROPY=1;var hf=class hf{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],_=c[9],x=c[2],m=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(_+m)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(l+1)/2,v=(d+1)/2,E=(p+1)/2,C=(h+f)/4,g=(u+x)/4,b=(_+m)/4;return S>v&&S>E?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=C/n,r=g/n):v>E?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=C/s,r=b/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=g/r,s=b/r),this.set(n,s,r,t),this}let y=Math.sqrt((m-_)*(m-_)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-_)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};hf.prototype.isVector4=!0;var Lt=hf,Rc=class extends di{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:an,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Lt(0,0,e,t),this.scissorTest=!1,this.viewport=new Lt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Cn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:an,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new gr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Bn=class extends Rc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},bo=class extends Cn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Pc=class extends Cn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var el=class el{constructor(e,t,n,s,r,o,a,c,l,h,u,f,d,_,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,f,d,_,x,m)}set(e,t,n,s,r,o,a,c,l,h,u,f,d,_,x,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=_,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new el().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/$s.setFromMatrixColumn(e,0).length(),r=1/$s.setFromMatrixColumn(e,1).length(),o=1/$s.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,_=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=d+_*l,t[5]=f-x*l,t[9]=-a*c,t[2]=x-f*l,t[6]=_+d*l,t[10]=o*c}else if(e.order==="YXZ"){let f=c*h,d=c*u,_=l*h,x=l*u;t[0]=f+x*a,t[4]=_*a-d,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-_,t[6]=x+f*a,t[10]=o*c}else if(e.order==="ZXY"){let f=c*h,d=c*u,_=l*h,x=l*u;t[0]=f-x*a,t[4]=-o*u,t[8]=_+d*a,t[1]=d+_*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let f=o*h,d=o*u,_=a*h,x=a*u;t[0]=c*h,t[4]=_*l-d,t[8]=f*l+x,t[1]=c*u,t[5]=x*l+f,t[9]=d*l-_,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let f=o*c,d=o*l,_=a*c,x=a*l;t[0]=c*h,t[4]=x-f*u,t[8]=_*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=d*u+_,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*c,d=o*l,_=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=f*u+x,t[5]=o*h,t[9]=d*u-_,t[2]=_*u-d,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(R_,e,P_)}lookAt(e,t,n){let s=this.elements;return Fn.subVectors(e,t),Fn.lengthSq()===0&&(Fn.z=1),Fn.normalize(),Xi.crossVectors(n,Fn),Xi.lengthSq()===0&&(Math.abs(n.z)===1?Fn.x+=1e-4:Fn.z+=1e-4,Fn.normalize(),Xi.crossVectors(n,Fn)),Xi.normalize(),Va.crossVectors(Fn,Xi),s[0]=Xi.x,s[4]=Va.x,s[8]=Fn.x,s[1]=Xi.y,s[5]=Va.y,s[9]=Fn.y,s[2]=Xi.z,s[6]=Va.z,s[10]=Fn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],_=n[2],x=n[6],m=n[10],p=n[14],y=n[3],S=n[7],v=n[11],E=n[15],C=s[0],g=s[4],b=s[8],w=s[12],A=s[1],I=s[5],P=s[9],M=s[13],L=s[2],k=s[6],H=s[10],F=s[14],Y=s[3],G=s[7],Z=s[11],ee=s[15];return r[0]=o*C+a*A+c*L+l*Y,r[4]=o*g+a*I+c*k+l*G,r[8]=o*b+a*P+c*H+l*Z,r[12]=o*w+a*M+c*F+l*ee,r[1]=h*C+u*A+f*L+d*Y,r[5]=h*g+u*I+f*k+d*G,r[9]=h*b+u*P+f*H+d*Z,r[13]=h*w+u*M+f*F+d*ee,r[2]=_*C+x*A+m*L+p*Y,r[6]=_*g+x*I+m*k+p*G,r[10]=_*b+x*P+m*H+p*Z,r[14]=_*w+x*M+m*F+p*ee,r[3]=y*C+S*A+v*L+E*Y,r[7]=y*g+S*I+v*k+E*G,r[11]=y*b+S*P+v*H+E*Z,r[15]=y*w+S*M+v*F+E*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],f=e[10],d=e[14],_=e[3],x=e[7],m=e[11],p=e[15],y=c*d-l*f,S=a*d-l*u,v=a*f-c*u,E=o*d-l*h,C=o*f-c*h,g=o*u-a*h;return t*(x*y-m*S+p*v)-n*(_*y-m*E+p*C)+s*(_*S-x*E+p*g)-r*(_*v-x*C+m*g)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],h=e[10];return t*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],f=e[10],d=e[11],_=e[12],x=e[13],m=e[14],p=e[15],y=t*a-n*o,S=t*c-s*o,v=t*l-r*o,E=n*c-s*a,C=n*l-r*a,g=s*l-r*c,b=h*x-u*_,w=h*m-f*_,A=h*p-d*_,I=u*m-f*x,P=u*p-d*x,M=f*p-d*m,L=y*M-S*P+v*I+E*A-C*w+g*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/L;return e[0]=(a*M-c*P+l*I)*k,e[1]=(s*P-n*M-r*I)*k,e[2]=(x*g-m*C+p*E)*k,e[3]=(f*C-u*g-d*E)*k,e[4]=(c*A-o*M-l*w)*k,e[5]=(t*M-s*A+r*w)*k,e[6]=(m*v-_*g-p*S)*k,e[7]=(h*g-f*v+d*S)*k,e[8]=(o*P-a*A+l*b)*k,e[9]=(n*A-t*P-r*b)*k,e[10]=(_*C-x*v+p*y)*k,e[11]=(u*v-h*C-d*y)*k,e[12]=(a*w-o*I-c*b)*k,e[13]=(t*I-n*w+s*b)*k,e[14]=(x*S-_*E-m*y)*k,e[15]=(h*E-u*S+f*y)*k,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,_=r*u,x=o*h,m=o*u,p=a*u,y=c*l,S=c*h,v=c*u,E=n.x,C=n.y,g=n.z;return s[0]=(1-(x+p))*E,s[1]=(d+v)*E,s[2]=(_-S)*E,s[3]=0,s[4]=(d-v)*C,s[5]=(1-(f+p))*C,s[6]=(m+y)*C,s[7]=0,s[8]=(_+S)*g,s[9]=(m-y)*g,s[10]=(1-(f+x))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=$s.set(s[0],s[1],s[2]).length(),a=$s.set(s[4],s[5],s[6]).length(),c=$s.set(s[8],s[9],s[10]).length();r<0&&(o=-o),ei.copy(this);let l=1/o,h=1/a,u=1/c;return ei.elements[0]*=l,ei.elements[1]*=l,ei.elements[2]*=l,ei.elements[4]*=h,ei.elements[5]*=h,ei.elements[6]*=h,ei.elements[8]*=u,ei.elements[9]*=u,ei.elements[10]*=u,t.setFromRotationMatrix(ei),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,s,r,o,a=Yn,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),_,x;if(c)_=r/(o-r),x=o*r/(o-r);else if(a===Yn)_=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===dr)_=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Yn,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),_,x;if(c)_=1/(o-r),x=o/(o-r);else if(a===Yn)_=-2/(o-r),x=-(o+r)/(o-r);else if(a===dr)_=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=_,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};el.prototype.isMatrix4=!0;var at=el,$s=new O,ei=new at,R_=new O(0,0,0),P_=new O(1,1,1),Xi=new O,Va=new O,Fn=new O,gp=new at,_p=new cn,_n=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ot(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ve("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return _p.setFromEuler(this),this.setFromQuaternion(_p,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_n.DEFAULT_ORDER="XYZ";var So=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},I_=0,xp=new O,Js=new cn,Ci=new at,Wa=new O,eo=new O,L_=new O,D_=new cn,yp=new O(1,0,0),vp=new O(0,1,0),bp=new O(0,0,1),Sp={type:"added"},N_={type:"removed"},Zs={type:"childadded",child:null},Zh={type:"childremoved",child:null},nn=class i extends di{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:I_++}),this.uuid=Hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new O,t=new _n,n=new cn,s=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new Je}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new So,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Js.setFromAxisAngle(e,t),this.quaternion.multiply(Js),this}rotateOnWorldAxis(e,t){return Js.setFromAxisAngle(e,t),this.quaternion.premultiply(Js),this}rotateX(e){return this.rotateOnAxis(yp,e)}rotateY(e){return this.rotateOnAxis(vp,e)}rotateZ(e){return this.rotateOnAxis(bp,e)}translateOnAxis(e,t){return xp.copy(e).applyQuaternion(this.quaternion),this.position.add(xp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yp,e)}translateY(e){return this.translateOnAxis(vp,e)}translateZ(e){return this.translateOnAxis(bp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Wa.copy(e):Wa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),eo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(eo,Wa,this.up):Ci.lookAt(Wa,eo,this.up),this.quaternion.setFromRotationMatrix(Ci),s&&(Ci.extractRotation(s.matrixWorld),Js.setFromRotationMatrix(Ci),this.quaternion.premultiply(Js.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(We("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sp),Zs.child=e,this.dispatchEvent(Zs),Zs.child=null):We("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(N_),Zh.child=e,this.dispatchEvent(Zh),Zh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ci),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sp),Zs.child=e,this.dispatchEvent(Zs),Zs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(eo,e,L_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(eo,D_,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),_=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};nn.DEFAULT_UP=new O(0,1,0);nn.DEFAULT_MATRIX_AUTO_UPDATE=!0;nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var $e=class extends nn{constructor(){super(),this.isGroup=!0,this.type="Group"}},U_={type:"move"},_r=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),p=this._getHandJoint(l,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,_=.005;l.inputState.pinching&&f>d+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=d-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(U_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new $e;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Pm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qi={h:0,s:0,l:0},Xa={h:0,s:0,l:0};function Kh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Fe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,pt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,pt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=pt.workingColorSpace){if(e=Ku(e,1),t=ot(t,0,1),n=ot(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Kh(o,r,e+1/3),this.g=Kh(o,r,e),this.b=Kh(o,r,e-1/3)}return pt.colorSpaceToWorking(this,s),this}setStyle(e,t=It){function n(r){r!==void 0&&parseFloat(r)<1&&Ve("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ve("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ve("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){let n=Pm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ve("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ni(e.r),this.g=Ni(e.g),this.b=Ni(e.b),this}copyLinearToSRGB(e){return this.r=ur(e.r),this.g=ur(e.g),this.b=ur(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return pt.workingToColorSpace(gn.copy(this),e),Math.round(ot(gn.r*255,0,255))*65536+Math.round(ot(gn.g*255,0,255))*256+Math.round(ot(gn.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.workingToColorSpace(gn.copy(this),t);let n=gn.r,s=gn.g,r=gn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=pt.workingColorSpace){return pt.workingToColorSpace(gn.copy(this),t),e.r=gn.r,e.g=gn.g,e.b=gn.b,e}getStyle(e=It){pt.workingToColorSpace(gn.copy(this),e);let t=gn.r,n=gn.g,s=gn.b;return e!==It?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(qi),this.setHSL(qi.h+e,qi.s+t,qi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(qi),e.getHSL(Xa);let n=fo(qi.h,Xa.h,t),s=fo(qi.s,Xa.s,t),r=fo(qi.l,Xa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gn=new Fe;Fe.NAMES=Pm;var Mo=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Fe(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},xr=class extends nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _n,this.environmentIntensity=1,this.environmentRotation=new _n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ti=new O,Ri=new O,jh=new O,Pi=new O,Ks=new O,js=new O,Mp=new O,Qh=new O,eu=new O,tu=new O,nu=new Lt,iu=new Lt,su=new Lt,Di=class i{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ti.subVectors(e,t),s.cross(ti);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){ti.subVectors(s,t),Ri.subVectors(n,t),jh.subVectors(e,t);let o=ti.dot(ti),a=ti.dot(Ri),c=ti.dot(jh),l=Ri.dot(Ri),h=Ri.dot(jh),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-a*h)*f,_=(o*h-a*c)*f;return r.set(1-d-_,_,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Pi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Pi.x),c.addScaledVector(o,Pi.y),c.addScaledVector(a,Pi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return nu.setScalar(0),iu.setScalar(0),su.setScalar(0),nu.fromBufferAttribute(e,t),iu.fromBufferAttribute(e,n),su.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(nu,r.x),o.addScaledVector(iu,r.y),o.addScaledVector(su,r.z),o}static isFrontFacing(e,t,n,s){return ti.subVectors(n,t),Ri.subVectors(e,t),ti.cross(Ri).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ti.subVectors(this.c,this.b),Ri.subVectors(this.a,this.b),ti.cross(Ri).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ks.subVectors(s,n),js.subVectors(r,n),Qh.subVectors(e,n);let c=Ks.dot(Qh),l=js.dot(Qh);if(c<=0&&l<=0)return t.copy(n);eu.subVectors(e,s);let h=Ks.dot(eu),u=js.dot(eu);if(h>=0&&u<=h)return t.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),t.copy(n).addScaledVector(Ks,o);tu.subVectors(e,r);let d=Ks.dot(tu),_=js.dot(tu);if(_>=0&&d<=_)return t.copy(r);let x=d*l-c*_;if(x<=0&&l>=0&&_<=0)return a=l/(l-_),t.copy(n).addScaledVector(js,a);let m=h*_-d*u;if(m<=0&&u-h>=0&&d-_>=0)return Mp.subVectors(r,s),a=(u-h)/(u-h+(d-_)),t.copy(s).addScaledVector(Mp,a);let p=1/(m+x+f);return o=x*p,a=f*p,t.copy(n).addScaledVector(Ks,o).addScaledVector(js,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},pi=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ni.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ni.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ni.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ni):ni.fromBufferAttribute(r,o),ni.applyMatrix4(e.matrixWorld),this.expandByPoint(ni);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),qa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),qa.copy(n.boundingBox)),qa.applyMatrix4(e.matrixWorld),this.union(qa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ni),ni.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(to),Ya.subVectors(this.max,to),Qs.subVectors(e.a,to),er.subVectors(e.b,to),tr.subVectors(e.c,to),Yi.subVectors(er,Qs),$i.subVectors(tr,er),_s.subVectors(Qs,tr);let t=[0,-Yi.z,Yi.y,0,-$i.z,$i.y,0,-_s.z,_s.y,Yi.z,0,-Yi.x,$i.z,0,-$i.x,_s.z,0,-_s.x,-Yi.y,Yi.x,0,-$i.y,$i.x,0,-_s.y,_s.x,0];return!ru(t,Qs,er,tr,Ya)||(t=[1,0,0,0,1,0,0,0,1],!ru(t,Qs,er,tr,Ya))?!1:($a.crossVectors(Yi,$i),t=[$a.x,$a.y,$a.z],ru(t,Qs,er,tr,Ya))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ni).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ni).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ii[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ii[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ii[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ii[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ii[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ii[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ii[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ii[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ii),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ii=[new O,new O,new O,new O,new O,new O,new O,new O],ni=new O,qa=new pi,Qs=new O,er=new O,tr=new O,Yi=new O,$i=new O,_s=new O,to=new O,Ya=new O,$a=new O,xs=new O;function ru(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){xs.fromArray(i,r);let a=s.x*Math.abs(xs.x)+s.y*Math.abs(xs.y)+s.z*Math.abs(xs.z),c=e.dot(xs),l=t.dot(xs),h=n.dot(xs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var qt=new O,Ja=new ce,O_=0,St=class extends di{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:O_++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ju,this.updateRanges=[],this.gpuType=Jn,this.version=0,this._normalizationScale=e!==void 0?Hl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ja.fromBufferAttribute(this,t),Ja.applyMatrix3(e),this.setXY(t,Ja.x,Ja.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.applyMatrix3(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.applyMatrix4(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.applyNormalMatrix(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)qt.fromBufferAttribute(this,t),qt.transformDirection(e),this.setXYZ(t,qt.x,qt.y,qt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Qu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ef(e,this.array)}};var To=class extends St{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Eo=class extends St{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var gt=class extends St{constructor(e,t,n){super(new Float32Array(e),t,n)}},F_=new pi,no=new O,ou=new O,Oi=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):F_.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;no.subVectors(e,this.center);let t=no.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(no,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ou.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(no.copy(e.center).add(ou)),this.expandByPoint(no.copy(e.center).sub(ou))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},k_=0,qn=new at,au=new nn,nr=new O,kn=new pi,io=new pi,en=new O,Dt=class i extends di{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:k_++}),this.uuid=Hi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(l_(e)?Eo:To)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Je().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return qn.makeRotationFromQuaternion(e),this.applyMatrix4(qn),this}rotateX(e){return qn.makeRotationX(e),this.applyMatrix4(qn),this}rotateY(e){return qn.makeRotationY(e),this.applyMatrix4(qn),this}rotateZ(e){return qn.makeRotationZ(e),this.applyMatrix4(qn),this}translate(e,t,n){return qn.makeTranslation(e,t,n),this.applyMatrix4(qn),this}scale(e,t,n){return qn.makeScale(e,t,n),this.applyMatrix4(qn),this}lookAt(e){return au.lookAt(e),au.updateMatrix(),this.applyMatrix4(au.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(nr).negate(),this.translate(nr.x,nr.y,nr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new gt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ve("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(en.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(en),en.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(en)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&We('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){We("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];io.setFromBufferAttribute(a),this.morphTargetsRelative?(en.addVectors(kn.min,io.min),kn.expandByPoint(en),en.addVectors(kn.max,io.max),kn.expandByPoint(en)):(kn.expandByPoint(io.min),kn.expandByPoint(io.max))}kn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)en.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(en));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)en.fromBufferAttribute(a,l),c&&(nr.fromBufferAttribute(e,l),en.add(nr)),s=Math.max(s,n.distanceToSquared(en))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&We('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){We("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new St(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let w=0;w<n.count;w++)a[w]=new O,c[w]=new O;let h=new O,u=new O,f=new O,d=new ce,_=new ce,x=new ce,m=new O,p=new O;function y(w,A,I){l[w]=l[A]=l[I]=1,h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,I),d.fromBufferAttribute(r,w),_.fromBufferAttribute(r,A),x.fromBufferAttribute(r,I),u.sub(h),f.sub(h),_.sub(d),x.sub(d);let P=1/(_.x*x.y-x.x*_.y);isFinite(P)&&(m.copy(u).multiplyScalar(x.y).addScaledVector(f,-_.y).multiplyScalar(P),p.copy(f).multiplyScalar(_.x).addScaledVector(u,-x.x).multiplyScalar(P),a[w].add(m),a[A].add(m),a[I].add(m),c[w].add(p),c[A].add(p),c[I].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let w=0,A=S.length;w<A;++w){let I=S[w],P=I.start,M=I.count;for(let L=P,k=P+M;L<k;L+=3)y(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let v=new O,E=new O,C=new O,g=new O;function b(w){C.fromBufferAttribute(s,w),g.copy(C);let A=a[w];v.copy(A),v.sub(C.multiplyScalar(C.dot(A))).normalize(),E.crossVectors(g,A);let P=E.dot(c[w])<0?-1:1;o.setXYZW(w,v.x,v.y,v.z,P)}for(let w=0,A=n.count;w<A;++w)l[w]&&b(w);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new St(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new O,r=new O,o=new O,a=new O,c=new O,l=new O,h=new O,u=new O;if(e)for(let f=0,d=e.count;f<d;f+=3){let _=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,_),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)en.fromBufferAttribute(e,t),en.normalize(),e.setXYZ(t,en.x,en.y,en.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,_=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*h;for(let p=0;p<h;p++)f[_++]=l[d++]}return new St(f,h,u)}if(this.index===null)return Ve("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=e(f,n);c.push(d)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},wo=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ju,this.updateRanges=[],this.version=0,this.uuid=Hi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Tp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Tp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Tp(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Hi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var wn=new O,yr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Hl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyMatrix4(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.applyNormalMatrix(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wn.fromBufferAttribute(this,t),wn.transformDirection(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){vo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new St(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){vo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Qu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):ef(e,this.data.array)}},cu=new O,B_=new O,z_=new Je,ii=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=cu.subVectors(n,t).cross(B_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(cu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||z_.getNormalMatrix(e),s=this.coplanarPoint(cu).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},H_=0,$n=class extends di{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:H_++}),this.uuid=Hi(),this.name="",this.type="Material",this.blending=is,this.side=ns,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Iu,this.blendDst=Lu,this.blendEquation=As,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Fe(0,0,0),this.blendAlpha=0,this.depthFunc=fr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xc,this.stencilZFail=xc,this.stencilZPass=xc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ve(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ve(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Fe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new ii().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ce().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ce().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Zi=class extends $n{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Fe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ir,so=new O,sr=new O,rr=new O,or=new ce,ro=new ce,Im=new at,Za=new O,oo=new O,Ka=new O,Ep=new ce,lu=new ce,wp=new ce,Ss=class extends nn{constructor(e=new Zi){if(super(),this.isSprite=!0,this.type="Sprite",ir===void 0){ir=new Dt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new wo(t,5);ir.setIndex([0,1,2,0,2,3]),ir.setAttribute("position",new yr(n,3,0,!1)),ir.setAttribute("uv",new yr(n,2,3,!1))}this.geometry=ir,this.material=e,this.center=new ce(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&We('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),sr.setFromMatrixScale(this.matrixWorld),Im.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),rr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&sr.multiplyScalar(-rr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;ja(Za.set(-.5,-.5,0),rr,o,sr,s,r),ja(oo.set(.5,-.5,0),rr,o,sr,s,r),ja(Ka.set(.5,.5,0),rr,o,sr,s,r),Ep.set(0,0),lu.set(1,0),wp.set(1,1);let a=e.ray.intersectTriangle(Za,oo,Ka,!1,so);if(a===null&&(ja(oo.set(-.5,.5,0),rr,o,sr,s,r),lu.set(0,1),a=e.ray.intersectTriangle(Za,Ka,oo,!1,so),a===null))return;let c=e.ray.origin.distanceTo(so);c<e.near||c>e.far||t.push({distance:c,point:so.clone(),uv:Di.getInterpolation(so,Za,oo,Ka,Ep,lu,wp,new ce),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ja(i,e,t,n,s,r){or.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(ro.x=r*or.x-s*or.y,ro.y=s*or.x+r*or.y):ro.copy(or),i.copy(e),i.x+=ro.x,i.y+=ro.y,i.applyMatrix4(Im)}var Li=new O,hu=new O,Qa=new O,ec=new O,Ao=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Li)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Li.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Li.copy(this.origin).addScaledVector(this.direction,t),Li.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){hu.copy(e).add(t).multiplyScalar(.5),Qa.copy(t).sub(e).normalize(),ec.copy(this.origin).sub(hu);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Qa),a=ec.dot(this.direction),c=-ec.dot(Qa),l=ec.lengthSq(),h=Math.abs(1-o*o),u,f,d,_;if(h>0)if(u=o*c-a,f=o*a-c,_=r*h,u>=0)if(f>=-_)if(f<=_){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-_?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=_?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(hu).addScaledVector(Qa,f),d}intersectSphere(e,t){if(e.radius<0)return null;Li.subVectors(e.center,this.origin);let n=Li.dot(this.direction),s=Li.dot(Li)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,c=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,c=(e.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Li)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=e.x-o.x,f=e.y-o.y,d=e.z-o.z,_=t.x-o.x,x=t.y-o.y,m=t.z-o.z,p=n.x-o.x,y=n.y-o.y,S=n.z-o.z,v=Math.abs(c),E=Math.abs(l),C=Math.abs(h),g,b,w,A,I,P,M,L,k,H,F,Y;if(v>=E&&v>=C?(w=c,P=u,k=_,Y=p,c>=0?(g=l,b=h,A=f,I=d,M=x,L=m,H=y,F=S):(g=h,b=l,A=d,I=f,M=m,L=x,H=S,F=y)):E>=C?(w=l,P=f,k=x,Y=y,l>=0?(g=h,b=c,A=d,I=u,M=m,L=_,H=S,F=p):(g=c,b=h,A=u,I=d,M=_,L=m,H=p,F=S)):(w=h,P=d,k=m,Y=S,h>=0?(g=c,b=l,A=u,I=f,M=_,L=x,H=p,F=y):(g=l,b=c,A=f,I=u,M=x,L=_,H=y,F=p)),w===0)return null;let G=g/w,Z=b/w,ee=1/w,Me=A-G*P,ie=I-Z*P,q=M-G*k,oe=L-Z*k,Re=H-G*Y,Be=F-Z*Y,Se=Re*oe-Be*q,ze=Me*Be-ie*Re,Rt=q*ie-oe*Me;if(s){if(Se<0||ze<0||Rt<0)return null}else if((Se<0||ze<0||Rt<0)&&(Se>0||ze>0||Rt>0))return null;let Ge=Se+ze+Rt;if(Ge===0)return null;let it=ee*(Se*P+ze*k+Rt*Y);return(Ge>0?it<0:it>0)?null:this.at(it/Ge,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},mi=class extends $n{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Jo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ap=new at,ys=new Ao,tc=new Oi,Cp=new O,nc=new O,ic=new O,sc=new O,uu=new O,rc=new O,Rp=new O,oc=new O,Ae=class extends nn{constructor(e=new Dt,t=new mi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){rc.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(uu.fromBufferAttribute(u,e),o?rc.addScaledVector(uu,h):rc.addScaledVector(uu.sub(t),h))}t.add(rc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),tc.copy(n.boundingSphere),tc.applyMatrix4(r),ys.copy(e.ray).recast(e.near),!(tc.containsPoint(ys.origin)===!1&&(ys.intersectSphere(tc,Cp)===null||ys.origin.distanceToSquared(Cp)>(e.far-e.near)**2))&&(Ap.copy(r).invert(),ys.copy(e.ray).applyMatrix4(Ap),!(n.boundingBox!==null&&ys.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ys)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,x=f.length;_<x;_++){let m=f[_],p=o[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,E=S;v<E;v+=3){let C=a.getX(v),g=a.getX(v+1),b=a.getX(v+2);s=ac(this,p,e,n,l,h,u,C,g,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let _=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=_,p=x;m<p;m+=3){let y=a.getX(m),S=a.getX(m+1),v=a.getX(m+2);s=ac(this,o,e,n,l,h,u,y,S,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let _=0,x=f.length;_<x;_++){let m=f[_],p=o[m.materialIndex],y=Math.max(m.start,d.start),S=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let v=y,E=S;v<E;v+=3){let C=v,g=v+1,b=v+2;s=ac(this,p,e,n,l,h,u,C,g,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let _=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let m=_,p=x;m<p;m+=3){let y=m,S=m+1,v=m+2;s=ac(this,o,e,n,l,h,u,y,S,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function G_(i,e,t,n,s,r,o,a){let c;if(e.side===sn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===ns,a),c===null)return null;oc.copy(a),oc.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(oc);return l<t.near||l>t.far?null:{distance:l,point:oc.clone(),object:i}}function ac(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,nc),i.getVertexPosition(c,ic),i.getVertexPosition(l,sc);let h=G_(i,e,t,n,nc,ic,sc,Rp);if(h){let u=new O;Di.getBarycoord(Rp,nc,ic,sc,u),s&&(h.uv=Di.getInterpolatedAttribute(s,a,c,l,u,new ce)),r&&(h.uv1=Di.getInterpolatedAttribute(r,a,c,l,u,new ce)),o&&(h.normal=Di.getInterpolatedAttribute(o,a,c,l,u,new O),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new O,materialIndex:0};Di.getNormal(nc,ic,sc,f.normal),h.face=f,h.barycoord=u}return h}var Ms=class extends Cn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=tn,h=tn,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var vr=class extends St{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ar=new at,Pp=new at,cc=[],Ip=new pi,V_=new at,ao=new Ae,co=new Oi,si=class extends Ae{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new vr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,V_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new pi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),Ip.copy(e.boundingBox).applyMatrix4(ar),this.boundingBox.union(Ip)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Oi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ar),co.copy(e.boundingSphere).applyMatrix4(ar),this.boundingSphere.union(co)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(ao.geometry=this.geometry,ao.material=this.material,ao.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),co.copy(this.boundingSphere),co.applyMatrix4(n),e.ray.intersectsSphere(co)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ar),Pp.multiplyMatrices(n,ar),ao.matrixWorld=Pp,ao.raycast(e,cc);for(let o=0,a=cc.length;o<a;o++){let c=cc[o];c.instanceId=r,c.object=this,t.push(c)}cc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new vr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ms(new Float32Array(s*this.count),s,this.count,al,Jn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},vs=new Oi,W_=new ce(.5,.5),lc=new O,Ki=class{constructor(e=new ii,t=new ii,n=new ii,s=new ii,r=new ii,o=new ii){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Yn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],f=r[6],d=r[7],_=r[8],x=r[9],m=r[10],p=r[11],y=r[12],S=r[13],v=r[14],E=r[15];if(s[0].setComponents(l-o,d-h,p-_,E-y).normalize(),s[1].setComponents(l+o,d+h,p+_,E+y).normalize(),s[2].setComponents(l+a,d+u,p+x,E+S).normalize(),s[3].setComponents(l-a,d-u,p-x,E-S).normalize(),n)s[4].setComponents(c,f,m,v).normalize(),s[5].setComponents(l-c,d-f,p-m,E-v).normalize();else if(s[4].setComponents(l-c,d-f,p-m,E-v).normalize(),t===Yn)s[5].setComponents(l+c,d+f,p+m,E+v).normalize();else if(t===dr)s[5].setComponents(c,f,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),vs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),vs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(vs)}intersectsSprite(e){vs.center.set(0,0,0);let t=W_.distanceTo(e.center);return vs.radius=.7071067811865476+t,vs.applyMatrix4(e.matrixWorld),this.intersectsSphere(vs)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(lc.x=s.normal.x>0?e.max.x:e.min.x,lc.y=s.normal.y>0?e.max.y:e.min.y,lc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(lc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Lp=new at,Ic=class i{constructor(){this.coordinateSystem=Yn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Lp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ki),n[s].setFromProjectionMatrix(Lp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Ki),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var br=class extends $n{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Fe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Dp=new at,vu=new Ao,hc=new Oi,uc=new O,ji=class extends nn{constructor(e=new Dt,t=new br){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hc.copy(n.boundingSphere),hc.applyMatrix4(s),hc.radius+=r,e.ray.intersectsSphere(hc)===!1)return;Dp.copy(s).invert(),vu.copy(e.ray).applyMatrix4(Dp);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let _=f,x=d;_<x;_++){let m=l.getX(_);uc.fromBufferAttribute(u,m),Np(uc,m,c,s,e,t,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let _=f,x=d;_<x;_++)uc.fromBufferAttribute(u,_),Np(uc,_,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Np(i,e,t,n,s,r,o){let a=vu.distanceSqToPoint(i);if(a<t){let c=new O;vu.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Co=class extends Cn{constructor(e=[],t=Cs,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ln=class extends Cn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Fi=class extends Cn{constructor(e,t,n=oi,s,r,o,a=tn,c=tn,l,h=Ui,u=1){if(h!==Ui&&h!==Bi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ro=class extends Fi{constructor(e,t=oi,n=Cs,s,r,o=tn,a=tn,c,l=Ui){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,a,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Po=class extends Cn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},gi=class i extends Dt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,d=0;_("z","y","x",-1,-1,n,t,e,o,r,0),_("z","y","x",1,-1,n,t,-e,o,r,1),_("x","z","y",1,1,e,n,t,s,o,2),_("x","z","y",1,-1,e,n,-t,s,o,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2));function _(x,m,p,y,S,v,E,C,g,b,w){let A=v/g,I=E/b,P=v/2,M=E/2,L=C/2,k=g+1,H=b+1,F=0,Y=0,G=new O;for(let Z=0;Z<H;Z++){let ee=Z*I-M;for(let Me=0;Me<k;Me++){let ie=Me*A-P;G[x]=ie*y,G[m]=ee*S,G[p]=L,l.push(G.x,G.y,G.z),G[x]=0,G[m]=0,G[p]=C>0?1:-1,h.push(G.x,G.y,G.z),u.push(Me/g),u.push(1-Z/b),F+=1}}for(let Z=0;Z<b;Z++)for(let ee=0;ee<g;ee++){let Me=f+ee+k*Z,ie=f+ee+k*(Z+1),q=f+(ee+1)+k*(Z+1),oe=f+(ee+1)+k*Z;c.push(Me,ie,oe),c.push(ie,q,oe),Y+=6}a.addGroup(d,Y,w),d+=Y,f+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},Ln=class i extends Dt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],c=[],l=[],h=t/2,u=Math.PI/2*e,f=t,d=2*u+f,_=n*2+r,x=s+1,m=new O,p=new O;for(let y=0;y<=_;y++){let S=0,v=0,E=0,C=0;if(y<=n){let w=y/n,A=w*Math.PI/2;v=-h-e*Math.cos(A),E=e*Math.sin(A),C=-e*Math.cos(A),S=w*u}else if(y<=n+r){let w=(y-n)/r;v=-h+w*t,E=e,C=0,S=u+w*f}else{let w=(y-n-r)/n,A=w*Math.PI/2;v=h+e*Math.sin(A),E=e*Math.cos(A),C=e*Math.sin(A),S=u+f+w*u}let g=Math.max(0,Math.min(1,S/d)),b=0;y===0?b=.5/s:y===_&&(b=-.5/s);for(let w=0;w<=s;w++){let A=w/s,I=A*Math.PI*2,P=Math.sin(I),M=Math.cos(I);p.x=-E*M,p.y=v,p.z=E*P,a.push(p.x,p.y,p.z),m.set(-E*M,C,E*P),m.normalize(),c.push(m.x,m.y,m.z),l.push(A+b,g)}if(y>0){let w=(y-1)*x;for(let A=0;A<s;A++){let I=w+A,P=w+A+1,M=y*x+A,L=y*x+A+1;o.push(I,P,M),o.push(P,L,M)}}}this.setIndex(o),this.setAttribute("position",new gt(a,3)),this.setAttribute("normal",new gt(c,3)),this.setAttribute("uv",new gt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Io=class i extends Dt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],o=[],a=[],c=[],l=new O,h=new ce;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*s;l.x=e*Math.cos(d),l.y=e*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/e+1)/2,h.y=(o[f+1]/e+1)/2,c.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new gt(o,3)),this.setAttribute("normal",new gt(a,3)),this.setAttribute("uv",new gt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Nt=class i extends Dt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],_=0,x=[],m=n/2,p=0;y(),o===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new gt(u,3)),this.setAttribute("normal",new gt(f,3)),this.setAttribute("uv",new gt(d,2));function y(){let v=new O,E=new O,C=0,g=(t-e)/n;for(let b=0;b<=r;b++){let w=[],A=b/r,I=A*(t-e)+e;for(let P=0;P<=s;P++){let M=P/s,L=M*c+a,k=Math.sin(L),H=Math.cos(L);E.x=I*k,E.y=-A*n+m,E.z=I*H,u.push(E.x,E.y,E.z),v.set(k,g,H).normalize(),f.push(v.x,v.y,v.z),d.push(M,1-A),w.push(_++)}x.push(w)}for(let b=0;b<s;b++)for(let w=0;w<r;w++){let A=x[w][b],I=x[w+1][b],P=x[w+1][b+1],M=x[w][b+1];(e>0||w!==0)&&(h.push(A,I,M),C+=3),(t>0||w!==r-1)&&(h.push(I,P,M),C+=3)}l.addGroup(p,C,0),p+=C}function S(v){let E=_,C=new ce,g=new O,b=0,w=v===!0?e:t,A=v===!0?1:-1;for(let P=1;P<=s;P++)u.push(0,m*A,0),f.push(0,A,0),d.push(.5,.5),_++;let I=_;for(let P=0;P<=s;P++){let L=P/s*c+a,k=Math.cos(L),H=Math.sin(L);g.x=w*H,g.y=m*A,g.z=w*k,u.push(g.x,g.y,g.z),f.push(0,A,0),C.x=k*.5+.5,C.y=H*.5*A+.5,d.push(C.x,C.y),_++}for(let P=0;P<s;P++){let M=E+P,L=I+P;v===!0?h.push(L,L+1,M):h.push(L+1,L,M),b+=3}l.addGroup(p,b,v===!0?1:2),p+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},hn=class i extends Nt{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Lc=class i extends Dt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new gt(r,3)),this.setAttribute("normal",new gt(r.slice(),3)),this.setAttribute("uv",new gt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let S=new O,v=new O,E=new O;for(let C=0;C<t.length;C+=3)d(t[C+0],S),d(t[C+1],v),d(t[C+2],E),c(S,v,E,y)}function c(y,S,v,E){let C=E+1,g=[];for(let b=0;b<=C;b++){g[b]=[];let w=y.clone().lerp(v,b/C),A=S.clone().lerp(v,b/C),I=C-b;for(let P=0;P<=I;P++)P===0&&b===C?g[b][P]=w:g[b][P]=w.clone().lerp(A,P/I)}for(let b=0;b<C;b++)for(let w=0;w<2*(C-b)-1;w++){let A=Math.floor(w/2);w%2===0?(f(g[b][A+1]),f(g[b+1][A]),f(g[b][A])):(f(g[b][A+1]),f(g[b+1][A+1]),f(g[b+1][A]))}}function l(y){let S=new O;for(let v=0;v<r.length;v+=3)S.x=r[v+0],S.y=r[v+1],S.z=r[v+2],S.normalize().multiplyScalar(y),r[v+0]=S.x,r[v+1]=S.y,r[v+2]=S.z}function h(){let y=new O;for(let S=0;S<r.length;S+=3){y.x=r[S+0],y.y=r[S+1],y.z=r[S+2];let v=m(y)/2/Math.PI+.5,E=p(y)/Math.PI+.5;o.push(v,1-E)}_(),u()}function u(){for(let y=0;y<o.length;y+=6){let S=o[y+0],v=o[y+2],E=o[y+4],C=Math.max(S,v,E),g=Math.min(S,v,E);C>.9&&g<.1&&(S<.2&&(o[y+0]+=1),v<.2&&(o[y+2]+=1),E<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,S){let v=y*3;S.x=e[v+0],S.y=e[v+1],S.z=e[v+2]}function _(){let y=new O,S=new O,v=new O,E=new O,C=new ce,g=new ce,b=new ce;for(let w=0,A=0;w<r.length;w+=9,A+=6){y.set(r[w+0],r[w+1],r[w+2]),S.set(r[w+3],r[w+4],r[w+5]),v.set(r[w+6],r[w+7],r[w+8]),C.set(o[A+0],o[A+1]),g.set(o[A+2],o[A+3]),b.set(o[A+4],o[A+5]),E.copy(y).add(S).add(v).divideScalar(3);let I=m(E);x(C,A+0,y,I),x(g,A+2,S,I),x(b,A+4,v,I)}}function x(y,S,v,E){E<0&&y.x===1&&(o[S]=y.x-1),v.x===0&&v.z===0&&(o[S]=E/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var zn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ve("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new ce:new O);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new O,s=[],r=[],o=[],a=new O,c=new at;for(let d=0;d<=e;d++){let _=d/e;s[d]=this.getTangentAt(_,new O)}r[0]=new O,o[0]=new O;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let _=Math.acos(ot(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,_))}o[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ot(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let _=1;_<=e;_++)r[_].applyMatrix4(c.makeRotationAxis(s[_],d*_)),o[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Sr=class extends zn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new ce){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*h-d*u+this.aX,l=f*u+d*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Dc=class extends Sr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function tf(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,d=(a-o)/h-(c-o)/(h+u)+(c-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Up=new O,Op=new O,fu=new tf,du=new tf,pu=new tf,Nc=class extends zn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new O){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Op.subVectors(s[0],s[1]).add(s[0]),l=Op);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Up.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Up),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,_=Math.pow(l.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),_<1e-4&&(_=x),m<1e-4&&(m=x),fu.initNonuniformCatmullRom(l.x,u.x,f.x,h.x,_,x,m),du.initNonuniformCatmullRom(l.y,u.y,f.y,h.y,_,x,m),pu.initNonuniformCatmullRom(l.z,u.z,f.z,h.z,_,x,m)}else this.curveType==="catmullrom"&&(fu.initCatmullRom(l.x,u.x,f.x,h.x,this.tension),du.initCatmullRom(l.y,u.y,f.y,h.y,this.tension),pu.initCatmullRom(l.z,u.z,f.z,h.z,this.tension));return n.set(fu.calc(c),du.calc(c),pu.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new O().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Fp(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function X_(i,e){let t=1-i;return t*t*e}function q_(i,e){return 2*(1-i)*i*e}function Y_(i,e){return i*i*e}function po(i,e,t,n){return X_(i,e)+q_(i,t)+Y_(i,n)}function $_(i,e){let t=1-i;return t*t*t*e}function J_(i,e){let t=1-i;return 3*t*t*i*e}function Z_(i,e){return 3*(1-i)*i*i*e}function K_(i,e){return i*i*i*e}function mo(i,e,t,n,s){return $_(i,e)+J_(i,t)+Z_(i,n)+K_(i,s)}var Lo=class extends zn{constructor(e=new ce,t=new ce,n=new ce,s=new ce){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ce){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(mo(e,s.x,r.x,o.x,a.x),mo(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Uc=class extends zn{constructor(e=new O,t=new O,n=new O,s=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new O){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(mo(e,s.x,r.x,o.x,a.x),mo(e,s.y,r.y,o.y,a.y),mo(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Do=class extends zn{constructor(e=new ce,t=new ce){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ce){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ce){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oc=class extends zn{constructor(e=new O,t=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new O){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new O){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},No=class extends zn{constructor(e=new ce,t=new ce,n=new ce){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ce){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(po(e,s.x,r.x,o.x),po(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Fc=class extends zn{constructor(e=new O,t=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new O){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(po(e,s.x,r.x,o.x),po(e,s.y,r.y,o.y),po(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Uo=class extends zn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ce){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Fp(a,c.x,l.x,h.x,u.x),Fp(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ce().fromArray(s))}return this}},bu=Object.freeze({__proto__:null,ArcCurve:Dc,CatmullRomCurve3:Nc,CubicBezierCurve:Lo,CubicBezierCurve3:Uc,EllipseCurve:Sr,LineCurve:Do,LineCurve3:Oc,QuadraticBezierCurve:No,QuadraticBezierCurve3:Fc,SplineCurve:Uo}),kc=class extends zn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new bu[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new bu[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Oo=class extends kc{constructor(e){super(),this.type="Path",this.currentPoint=new ce,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Do(this.currentPoint.clone(),new ce(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new No(this.currentPoint.clone(),new ce(e,t),new ce(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Lo(this.currentPoint.clone(),new ce(e,t),new ce(n,s),new ce(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Uo(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){let l=new Sr(e,t,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Mr=class extends Oo{constructor(e){super(e),this.uuid=Hi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new Oo().fromJSON(s))}return this}};function j_(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=Lm(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=ix(i,e,r,t)),i.length>80*t){a=i[0],c=i[1];let h=a,u=c;for(let f=t;f<s;f+=t){let d=i[f],_=i[f+1];d<a&&(a=d),_<c&&(c=_),d>h&&(h=d),_>u&&(u=_)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Fo(r,o,t,a,c,l,0),o}function Lm(i,e,t,n,s){let r;if(s===px(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=kp(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=kp(o/n|0,i[o],i[o+1],r);return r&&Tr(r,r.next)&&(Bo(r),r=r.next),r}function Ts(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Tr(t,t.next)||Ft(t.prev,t,t.next)===0)){if(Bo(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Fo(i,e,t,n,s,r,o){if(!i)return;!o&&r&&cx(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?ex(i,n,s,r):Q_(i)){e.push(c.i,i.i,l.i),Bo(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=tx(Ts(i),e),Fo(i,e,t,n,s,r,2)):o===2&&nx(i,e,t,n,s,r):Fo(Ts(i),e,t,n,s,r,1);break}}}function Q_(i){let e=i.prev,t=i,n=i.next;if(Ft(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),f=Math.max(s,r,o),d=Math.max(a,c,l),_=n.next;for(;_!==e;){if(_.x>=h&&_.x<=f&&_.y>=u&&_.y<=d&&lo(s,a,r,c,o,l,_.x,_.y)&&Ft(_.prev,_,_.next)>=0)return!1;_=_.next}return!0}function ex(i,e,t,n){let s=i.prev,r=i,o=i.next;if(Ft(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,f=o.y,d=Math.min(a,c,l),_=Math.min(h,u,f),x=Math.max(a,c,l),m=Math.max(h,u,f),p=Su(d,_,e,t,n),y=Su(x,m,e,t,n),S=i.prevZ,v=i.nextZ;for(;S&&S.z>=p&&v&&v.z<=y;){if(S.x>=d&&S.x<=x&&S.y>=_&&S.y<=m&&S!==s&&S!==o&&lo(a,h,c,u,l,f,S.x,S.y)&&Ft(S.prev,S,S.next)>=0||(S=S.prevZ,v.x>=d&&v.x<=x&&v.y>=_&&v.y<=m&&v!==s&&v!==o&&lo(a,h,c,u,l,f,v.x,v.y)&&Ft(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;S&&S.z>=p;){if(S.x>=d&&S.x<=x&&S.y>=_&&S.y<=m&&S!==s&&S!==o&&lo(a,h,c,u,l,f,S.x,S.y)&&Ft(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;v&&v.z<=y;){if(v.x>=d&&v.x<=x&&v.y>=_&&v.y<=m&&v!==s&&v!==o&&lo(a,h,c,u,l,f,v.x,v.y)&&Ft(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function tx(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Tr(n,s)&&Nm(n,t,t.next,s)&&ko(n,s)&&ko(s,n)&&(e.push(n.i,t.i,s.i),Bo(t),Bo(t.next),t=i=s),t=t.next}while(t!==i);return Ts(t)}function nx(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&ux(o,a)){let c=Um(o,a);o=Ts(o,o.next),c=Ts(c,c.next),Fo(o,e,t,n,s,r,0),Fo(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function ix(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=Lm(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(hx(l))}s.sort(sx);for(let r=0;r<s.length;r++)t=rx(s[r],t);return t}function sx(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function rx(i,e){let t=ox(i,e);if(!t)return e;let n=Um(t,i);return Ts(n,n.next),Ts(t,t.next)}function ox(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(Tr(i,t))return t;do{if(Tr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Dm(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);ko(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&ax(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function ax(i,e){return Ft(i.prev,i,e.prev)<0&&Ft(e.next,i,i.next)<0}function cx(i,e,t,n){let s=i;do s.z===0&&(s.z=Su(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,lx(s)}function lx(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function Su(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function hx(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Dm(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function lo(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&Dm(i,e,t,n,s,r,o,a)}function ux(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!fx(i,e)&&(ko(i,e)&&ko(e,i)&&dx(i,e)&&(Ft(i.prev,i,e.prev)||Ft(i,e.prev,e))||Tr(i,e)&&Ft(i.prev,i,i.next)>0&&Ft(e.prev,e,e.next)>0)}function Ft(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Tr(i,e){return i.x===e.x&&i.y===e.y}function Nm(i,e,t,n){let s=dc(Ft(i,e,t)),r=dc(Ft(i,e,n)),o=dc(Ft(t,n,i)),a=dc(Ft(t,n,e));return!!(s!==r&&o!==a||s===0&&fc(i,t,e)||r===0&&fc(i,n,e)||o===0&&fc(t,i,n)||a===0&&fc(t,e,n))}function fc(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function dc(i){return i>0?1:i<0?-1:0}function fx(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Nm(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function ko(i,e){return Ft(i.prev,i,i.next)<0?Ft(i,e,i.next)>=0&&Ft(i,i.prev,e)>=0:Ft(i,e,i.prev)<0||Ft(i,i.next,e)<0}function dx(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Um(i,e){let t=Mu(i.i,i.x,i.y),n=Mu(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function kp(i,e,t,n){let s=Mu(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Bo(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Mu(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function px(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Tu=class{static triangulate(e,t,n=2){return j_(e,t,n)}},bs=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];Bp(e),zp(n,e);let o=e.length;t.forEach(Bp);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,zp(n,t[c]);let a=Tu.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function Bp(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function zp(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var zo=class i extends Dt{constructor(e=new Mr([new ce(.5,.5),new ce(-.5,.5),new ce(-.5,-.5),new ce(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new gt(s,3)),this.setAttribute("uv",new gt(r,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,_=t.bevelSize!==void 0?t.bevelSize:d-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,p=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:mx,S,v=!1,E,C,g,b;if(p){S=p.getSpacedPoints(h),v=!0,f=!1;let ne=p.isCatmullRomCurve3?p.closed:!1;E=p.computeFrenetFrames(h,ne),C=new O,g=new O,b=new O}f||(m=0,d=0,_=0,x=0);let w=a.extractPoints(l),A=w.shape,I=w.holes;if(!bs.isClockWise(A)){A=A.reverse();for(let ne=0,pe=I.length;ne<pe;ne++){let ue=I[ne];bs.isClockWise(ue)&&(I[ne]=ue.reverse())}}function M(ne){let ue=10000000000000001e-36,Ce=ne[0];for(let be=1;be<=ne.length;be++){let Qe=be%ne.length,Ue=ne[Qe],lt=Ue.x-Ce.x,ut=Ue.y-Ce.y,_t=lt*lt+ut*ut,z=Math.max(Math.abs(Ue.x),Math.abs(Ue.y),Math.abs(Ce.x),Math.abs(Ce.y)),Wt=ue*z*z;if(_t<=Wt){ne.splice(Qe,1),be--;continue}Ce=Ue}}M(A),I.forEach(M);let L=I.length,k=A;for(let ne=0;ne<L;ne++){let pe=I[ne];A=A.concat(pe)}function H(ne,pe,ue){return pe||We("ExtrudeGeometry: vec does not exist"),ne.clone().addScaledVector(pe,ue)}let F=A.length;function Y(ne,pe,ue){let Ce,be,Qe,Ue=ne.x-pe.x,lt=ne.y-pe.y,ut=ue.x-ne.x,_t=ue.y-ne.y,z=Ue*Ue+lt*lt,Wt=Ue*_t-lt*ut;if(Math.abs(Wt)>Number.EPSILON){let rt=Math.sqrt(z),Et=Math.sqrt(ut*ut+_t*_t),xe=pe.x-lt/rt,kt=pe.y+Ue/rt,He=ue.x-_t/Et,qe=ue.y+ut/Et,N=((He-xe)*_t-(qe-kt)*ut)/(Ue*_t-lt*ut);Ce=xe+Ue*N-ne.x,be=kt+lt*N-ne.y;let T=Ce*Ce+be*be;if(T<=2)return new ce(Ce,be);Qe=Math.sqrt(T/2)}else{let rt=!1;Ue>Number.EPSILON?ut>Number.EPSILON&&(rt=!0):Ue<-Number.EPSILON?ut<-Number.EPSILON&&(rt=!0):Math.sign(lt)===Math.sign(_t)&&(rt=!0),rt?(Ce=-lt,be=Ue,Qe=Math.sqrt(z)):(Ce=Ue,be=lt,Qe=Math.sqrt(z/2))}return new ce(Ce/Qe,be/Qe)}let G=[];for(let ne=0,pe=k.length,ue=pe-1,Ce=ne+1;ne<pe;ne++,ue++,Ce++)ue===pe&&(ue=0),Ce===pe&&(Ce=0),G[ne]=Y(k[ne],k[ue],k[Ce]);let Z=[],ee,Me=G.concat();for(let ne=0,pe=L;ne<pe;ne++){let ue=I[ne];ee=[];for(let Ce=0,be=ue.length,Qe=be-1,Ue=Ce+1;Ce<be;Ce++,Qe++,Ue++)Qe===be&&(Qe=0),Ue===be&&(Ue=0),ee[Ce]=Y(ue[Ce],ue[Qe],ue[Ue]);Z.push(ee),Me=Me.concat(ee)}let ie;if(m===0)ie=bs.triangulateShape(k,I);else{let ne=[],pe=[];for(let ue=0;ue<m;ue++){let Ce=ue/m,be=d*Math.cos(Ce*Math.PI/2),Qe=_*Math.sin(Ce*Math.PI/2)+x;for(let Ue=0,lt=k.length;Ue<lt;Ue++){let ut=H(k[Ue],G[Ue],Qe);ze(ut.x,ut.y,-be),Ce===0&&ne.push(ut)}for(let Ue=0,lt=L;Ue<lt;Ue++){let ut=I[Ue];ee=Z[Ue];let _t=[];for(let z=0,Wt=ut.length;z<Wt;z++){let rt=H(ut[z],ee[z],Qe);ze(rt.x,rt.y,-be),Ce===0&&_t.push(rt)}Ce===0&&pe.push(_t)}}ie=bs.triangulateShape(ne,pe)}let q=ie.length,oe=_+x;for(let ne=0;ne<F;ne++){let pe=f?H(A[ne],Me[ne],oe):A[ne];v?(g.copy(E.normals[0]).multiplyScalar(pe.x),C.copy(E.binormals[0]).multiplyScalar(pe.y),b.copy(S[0]).add(g).add(C),ze(b.x,b.y,b.z)):ze(pe.x,pe.y,0)}for(let ne=1;ne<=h;ne++)for(let pe=0;pe<F;pe++){let ue=f?H(A[pe],Me[pe],oe):A[pe];v?(g.copy(E.normals[ne]).multiplyScalar(ue.x),C.copy(E.binormals[ne]).multiplyScalar(ue.y),b.copy(S[ne]).add(g).add(C),ze(b.x,b.y,b.z)):ze(ue.x,ue.y,u/h*ne)}for(let ne=m-1;ne>=0;ne--){let pe=ne/m,ue=d*Math.cos(pe*Math.PI/2),Ce=_*Math.sin(pe*Math.PI/2)+x;for(let be=0,Qe=k.length;be<Qe;be++){let Ue=H(k[be],G[be],Ce);ze(Ue.x,Ue.y,u+ue)}for(let be=0,Qe=I.length;be<Qe;be++){let Ue=I[be];ee=Z[be];for(let lt=0,ut=Ue.length;lt<ut;lt++){let _t=H(Ue[lt],ee[lt],Ce);v?ze(_t.x,_t.y+S[h-1].y,S[h-1].x+ue):ze(_t.x,_t.y,u+ue)}}}Re(),Be();function Re(){let ne=s.length/3;if(f){let pe=0,ue=F*pe;for(let Ce=0;Ce<q;Ce++){let be=ie[Ce];Rt(be[2]+ue,be[1]+ue,be[0]+ue)}pe=h+m*2,ue=F*pe;for(let Ce=0;Ce<q;Ce++){let be=ie[Ce];Rt(be[0]+ue,be[1]+ue,be[2]+ue)}}else{for(let pe=0;pe<q;pe++){let ue=ie[pe];Rt(ue[2],ue[1],ue[0])}for(let pe=0;pe<q;pe++){let ue=ie[pe];Rt(ue[0]+F*h,ue[1]+F*h,ue[2]+F*h)}}n.addGroup(ne,s.length/3-ne,0)}function Be(){let ne=s.length/3,pe=0;Se(k,pe),pe+=k.length;for(let ue=0,Ce=I.length;ue<Ce;ue++){let be=I[ue];Se(be,pe),pe+=be.length}n.addGroup(ne,s.length/3-ne,1)}function Se(ne,pe){let ue=ne.length;for(;--ue>=0;){let Ce=ue,be=ue-1;be<0&&(be=ne.length-1);for(let Qe=0,Ue=h+m*2;Qe<Ue;Qe++){let lt=F*Qe,ut=F*(Qe+1),_t=pe+Ce+lt,z=pe+be+lt,Wt=pe+be+ut,rt=pe+Ce+ut;Ge(_t,z,Wt,rt)}}}function ze(ne,pe,ue){c.push(ne),c.push(pe),c.push(ue)}function Rt(ne,pe,ue){it(ne),it(pe),it(ue);let Ce=s.length/3,be=y.generateTopUV(n,s,Ce-3,Ce-2,Ce-1);ct(be[0]),ct(be[1]),ct(be[2])}function Ge(ne,pe,ue,Ce){it(ne),it(pe),it(Ce),it(pe),it(ue),it(Ce);let be=s.length/3,Qe=y.generateSideWallUV(n,s,be-6,be-3,be-2,be-1);ct(Qe[0]),ct(Qe[1]),ct(Qe[3]),ct(Qe[1]),ct(Qe[2]),ct(Qe[3])}function it(ne){s.push(c[ne*3+0]),s.push(c[ne*3+1]),s.push(c[ne*3+2])}function ct(ne){r.push(ne.x),r.push(ne.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return gx(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new bu[s.type]().fromJSON(s)),new i(n,e.options)}},mx={generateTopUV:function(i,e,t,n,s){let r=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[s*3],h=e[s*3+1];return[new ce(r,o),new ce(a,c),new ce(l,h)]},generateSideWallUV:function(i,e,t,n,s,r){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],u=e[n*3+2],f=e[s*3],d=e[s*3+1],_=e[s*3+2],x=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new ce(o,1-c),new ce(l,1-u),new ce(f,1-_),new ce(x,1-p)]:[new ce(a,1-c),new ce(h,1-u),new ce(d,1-_),new ce(m,1-p)]}};function gx(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Er=class i extends Lc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var zt=class i extends Dt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,f=t/c,d=[],_=[],x=[],m=[];for(let p=0;p<h;p++){let y=p*f-o;for(let S=0;S<l;S++){let v=S*u-r;_.push(v,-y,0),x.push(0,0,1),m.push(S/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){let S=y+l*p,v=y+l*(p+1),E=y+1+l*(p+1),C=y+1+l*p;d.push(S,v,C),d.push(v,E,C)}this.setIndex(d),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(x,3)),this.setAttribute("uv",new gt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var je=class i extends Dt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new O,f=new O,d=[],_=[],x=[],m=[];for(let p=0;p<=n;p++){let y=[],S=p/n,v=o+S*a,E=e*Math.cos(v),C=Math.sqrt(e*e-E*E),g=0;p===0&&o===0?g=.5/t:p===n&&c===Math.PI&&(g=-.5/t);for(let b=0;b<=t;b++){let w=b/t,A=s+w*r;u.x=-C*Math.cos(A),u.y=E,u.z=C*Math.sin(A),_.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(w+g,1-S),y.push(l++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<t;y++){let S=h[p][y+1],v=h[p][y],E=h[p+1][y],C=h[p+1][y+1];(p!==0||o>0)&&d.push(S,v,C),(p!==n-1||c<Math.PI)&&d.push(v,E,C)}this.setIndex(d),this.setAttribute("position",new gt(_,3)),this.setAttribute("normal",new gt(x,3)),this.setAttribute("uv",new gt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Jt=class i extends Dt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],f=new O,d=new O,_=new O;for(let x=0;x<=n;x++){let m=o+x/n*a;for(let p=0;p<=s;p++){let y=p/s*r;d.x=(e+t*Math.cos(m))*Math.cos(y),d.y=(e+t*Math.cos(m))*Math.sin(y),d.z=t*Math.sin(m),l.push(d.x,d.y,d.z),f.x=e*Math.cos(y),f.y=e*Math.sin(y),_.subVectors(d,f).normalize(),h.push(_.x,_.y,_.z),u.push(p/s),u.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=s;m++){let p=(s+1)*x+m-1,y=(s+1)*(x-1)+m-1,S=(s+1)*(x-1)+m,v=(s+1)*x+m;c.push(p,y,v),c.push(y,S,v)}this.setIndex(c),this.setAttribute("position",new gt(l,3)),this.setAttribute("normal",new gt(h,3)),this.setAttribute("uv",new gt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Ps(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Hp(s))s.isRenderTargetTexture?(Ve("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Hp(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function xn(i){let e={};for(let t=0;t<i.length;t++){let n=Ps(i[t]);for(let s in n)e[s]=n[s]}return e}function Hp(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function _x(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function nf(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:pt.workingColorSpace}var Om={clone:Ps,merge:xn},xx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,un=class extends $n{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xx,this.fragmentShader=yx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ps(e.uniforms),this.uniformsGroups=_x(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Fe().setHex(s.value);break;case"v2":this.uniforms[n].value=new ce().fromArray(s.value);break;case"v3":this.uniforms[n].value=new O().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Lt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Je().fromArray(s.value);break;case"m4":this.uniforms[n].value=new at().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Bc=class extends un{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ho=class extends $n{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Fe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ir,this.normalScale=new ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Go=class extends $n{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Fe(16777215),this.specular=new Fe(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ir,this.normalScale=new ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Jo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Vo=class extends $n{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Fe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Fe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ir,this.normalScale=new ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=Jo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},zc=class extends $n{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Hc=class extends $n{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function cr(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function pc(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Qi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Gc=class extends Qi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_u,endingEnd:_u}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case xu:r=e,a=2*t-n;break;case yu:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case xu:o=e,c=2*n-t;break;case yu:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,_=(n-t)/(s-t),x=_*_,m=x*_,p=-f*m+2*f*x-f*_,y=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*_+1,S=(-1-d)*m+(1.5+d)*x+.5*_,v=d*m-d*x;for(let E=0;E!==a;++E)r[E]=p*o[h+E]+y*o[l+E]+S*o[c+E]+v*o[u+E];return r}},Vc=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},Wc=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Xc=class extends Qi{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let _=(n-t)/(s-t),x=1-_;for(let m=0;m!==a;++m)r[m]=o[l+m]*x+o[c+m]*_;return r}let f=a*2,d=e-1;for(let _=0;_!==a;++_){let x=o[l+_],m=o[c+_],p=d*f+_*2,y=u[p],S=u[p+1],v=e*f+_*2,E=h[v],C=h[v+1],g=bx(n,t,y,E,s);r[_]=Fm(g,x,S,C,m)}return r}};function Fm(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function vx(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function bx(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=Fm(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let c=vx(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Hn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=cr(t,this.TimeBufferType),this.values=cr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:cr(e.times,Array),values:cr(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),pc(e.settings)&&(n.settings={inTangents:cr(e.settings.inTangents,Array),outTangents:cr(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Wc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Vc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Gc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Xc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case go:t=this.InterpolantFactoryMethodDiscrete;break;case Ac:t=this.InterpolantFactoryMethodLinear;break;case _c:t=this.InterpolantFactoryMethodSmooth;break;case gu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ve("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return go;case this.InterpolantFactoryMethodLinear:return Ac;case this.InterpolantFactoryMethodSmooth:return _c;case this.InterpolantFactoryMethodBezier:return gu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;pc(this.settings)&&(Gp(this.settings.inTangents,e),Gp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;pc(this.settings)&&(Vp(this.settings.inTangents,e),Vp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(We("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(We("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){We("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){We("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&h_(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){We("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===_c,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let _=0;_!==n;++_){let x=t[u+_];if(x!==t[f+_]||x!==t[d+_]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,pc(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Gp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Vp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Hn.prototype.ValueTypeName="";Hn.prototype.TimeBufferType=Float32Array;Hn.prototype.ValueBufferType=Float32Array;Hn.prototype.DefaultInterpolation=Ac;var es=class extends Hn{constructor(e,t,n){super(e,t,n)}};es.prototype.ValueTypeName="bool";es.prototype.ValueBufferType=Array;es.prototype.DefaultInterpolation=go;es.prototype.InterpolantFactoryMethodLinear=void 0;es.prototype.InterpolantFactoryMethodSmooth=void 0;var qc=class extends Hn{constructor(e,t,n,s){super(e,t,n,s)}};qc.prototype.ValueTypeName="color";var Yc=class extends Hn{constructor(e,t,n,s){super(e,t,n,s)}};Yc.prototype.ValueTypeName="number";var $c=class extends Qi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)cn.slerpFlat(r,0,o,l-a,o,l,c);return r}},Wo=class extends Hn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new $c(this.times,this.values,this.getValueSize(),e)}};Wo.prototype.ValueTypeName="quaternion";Wo.prototype.InterpolantFactoryMethodSmooth=void 0;var ts=class extends Hn{constructor(e,t,n){super(e,t,n)}};ts.prototype.ValueTypeName="string";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=go;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Jc=class extends Hn{constructor(e,t,n,s){super(e,t,n,s)}};Jc.prototype.ValueTypeName="vector";var Zc=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],_=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},km=new Zc,Kc=class{constructor(e){this.manager=e!==void 0?e:km,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Kc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Xo=class extends nn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Fe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},qo=class extends Xo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Fe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},mu=new at,Wp=new O,Xp=new O,jc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ce(512,512),this.mapType=Dn,this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ki,this._frameExtents=new ce(1,1),this._viewportCount=1,this._viewports=[new Lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Wp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Wp),Xp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Xp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){mu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(mu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===dr||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(mu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},mc=new O,gc=new cn,hi=new O,Yo=class extends nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=Yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(mc,gc,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mc,gc,hi.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(mc,gc,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mc,gc,hi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ji=new O,qp=new ce,Yp=new ce,An=class extends Yo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=mr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(uo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return mr*2*Math.atan(Math.tan(uo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ji.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ji.x,Ji.y).multiplyScalar(-e/Ji.z),Ji.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ji.x,Ji.y).multiplyScalar(-e/Ji.z)}getViewSize(e,t){return this.getViewBounds(e,qp,Yp),t.subVectors(Yp,qp)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(uo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var $o=class extends Yo{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Eu=class extends jc{constructor(){super(new $o(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},wr=class extends Xo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.target=new nn,this.shadow=new Eu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var lr=-90,hr=1,Ar=class extends nn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new An(lr,hr,e,t);s.layers=this.layers,this.add(s);let r=new An(lr,hr,e,t);r.layers=this.layers,this.add(r);let o=new An(lr,hr,e,t);o.layers=this.layers,this.add(o);let a=new An(lr,hr,e,t);a.layers=this.layers,this.add(a);let c=new An(lr,hr,e,t);c.layers=this.layers,this.add(c);let l=new An(lr,hr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===Yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===dr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},Qc=class extends An{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var sf="\\[\\]\\.:\\/",Sx=new RegExp("["+sf+"]","g"),rf="[^"+sf+"]",Mx="[^"+sf.replace("\\.","")+"]",Tx=/((?:WC+[\/:])*)/.source.replace("WC",rf),Ex=/(WCOD+)?/.source.replace("WCOD",Mx),wx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",rf),Ax=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",rf),Cx=new RegExp("^"+Tx+Ex+wx+Ax+"$"),Rx=["material","materials","bones","map"],wu=class{constructor(e,t,n){let s=n||Pt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Pt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Sx,"")}static parseTrackName(e){let t=Cx.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Rx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ve("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){We("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){We("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){We("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){We("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){We("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){We("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;We("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){We("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pt.Composite=wu;Pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pt.prototype.GetterByBindingType=[Pt.prototype._getValue_direct,Pt.prototype._getValue_array,Pt.prototype._getValue_arrayElement,Pt.prototype._getValue_toArray];Pt.prototype.SetterByBindingTypeAndVersioning=[[Pt.prototype._setValue_direct,Pt.prototype._setValue_direct_setNeedsUpdate,Pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_array,Pt.prototype._setValue_array_setNeedsUpdate,Pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_arrayElement,Pt.prototype._setValue_arrayElement_setNeedsUpdate,Pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pt.prototype._setValue_fromArray,Pt.prototype._setValue_fromArray_setNeedsUpdate,Pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var WM=new Float32Array(1);var uf=class uf{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};uf.prototype.isMatrix2=!0;var Au=uf;function of(i,e,t,n){let s=Px(n);switch(t){case Wu:return i*e;case al:return i*e/s.components*s.byteLength;case cl:return i*e/s.components*s.byteLength;case ss:return i*e*2/s.components*s.byteLength;case ll:return i*e*2/s.components*s.byteLength;case Xu:return i*e*3/s.components*s.byteLength;case Gn:return i*e*4/s.components*s.byteLength;case hl:return i*e*4/s.components*s.byteLength;case jo:case Qo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ea:case ta:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case fl:case pl:return Math.max(i,16)*Math.max(e,8)/4;case ul:case dl:return Math.max(i,8)*Math.max(e,8)/2;case ml:case gl:case xl:case yl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _l:case na:case vl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Sl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ml:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Tl:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case El:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case wl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Al:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Cl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Rl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Pl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Il:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Dl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Nl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ul:case Ol:case Fl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case kl:case Bl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ia:case zl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Px(i){switch(i){case Dn:case zu:return{byteLength:1,components:1};case Pr:case Hu:case ai:return{byteLength:2,components:1};case rl:case ol:return{byteLength:2,components:4};case oi:case sl:case Jn:return{byteLength:4,components:1};case Gu:case Vu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ve("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function o0(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Ux(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((d,_)=>d.start-_.start);let f=0;for(let d=1;d<u.length;d++){let _=u[f],x=u[d];x.start<=_.start+_.count+1?_.count=Math.max(_.count,x.start+x.count-_.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,_=u.length;d<_;d++){let x=u[d];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Ox=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,kx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Vx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Wx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Xx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$x=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Jx=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Zx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Kx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,jx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ey=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ty=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ny=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,iy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,sy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,ry=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,oy=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ay=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ly=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,hy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,uy="gl_FragColor = linearToOutputTexel( gl_FragColor );",fy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,dy=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,py=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,my=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,gy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_y=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,yy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,vy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,by=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sy=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,My=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ty=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ey=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,wy=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Ay=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Cy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ry=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Py=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Iy=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ly=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Dy=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Ny=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Uy=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Oy=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fy=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ky=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,By=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Xy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Yy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$y=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jy=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Zy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ky=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,jy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ev=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,tv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,sv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ov=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,av=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,uv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_v=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,yv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,vv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,bv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Sv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Mv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Tv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ev=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,wv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Av=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Cv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Pv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Iv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Lv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Nv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Uv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ov=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kv=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Wv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Xv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,$v=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Zv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,e1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,n1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,i1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,s1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,o1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,a1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,h1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,u1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,f1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,d1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,p1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,nt={alphahash_fragment:Ox,alphahash_pars_fragment:Fx,alphamap_fragment:kx,alphamap_pars_fragment:Bx,alphatest_fragment:zx,alphatest_pars_fragment:Hx,aomap_fragment:Gx,aomap_pars_fragment:Vx,batching_pars_vertex:Wx,batching_vertex:Xx,begin_vertex:qx,beginnormal_vertex:Yx,bsdfs:$x,iridescence_fragment:Jx,bumpmap_pars_fragment:Zx,clipping_planes_fragment:Kx,clipping_planes_pars_fragment:jx,clipping_planes_pars_vertex:Qx,clipping_planes_vertex:ey,color_fragment:ty,color_pars_fragment:ny,color_pars_vertex:iy,color_vertex:sy,common:ry,defaultnormal_vertex:oy,displacementmap_pars_vertex:ay,displacementmap_vertex:cy,emissivemap_fragment:ly,emissivemap_pars_fragment:hy,colorspace_fragment:uy,colorspace_pars_fragment:fy,envmap_fragment:dy,envmap_common_pars_fragment:py,envmap_pars_fragment:my,envmap_pars_vertex:gy,envmap_physical_pars_fragment:Ay,envmap_vertex:_y,fog_vertex:xy,fog_pars_vertex:yy,fog_fragment:vy,fog_pars_fragment:by,gradientmap_pars_fragment:Sy,lightmap_pars_fragment:My,lights_lambert_fragment:Ty,lights_lambert_pars_fragment:Ey,lights_pars_begin:wy,lights_toon_fragment:Cy,lights_toon_pars_fragment:Ry,lights_phong_fragment:Py,lights_phong_pars_fragment:Iy,lights_physical_fragment:Ly,lights_physical_pars_fragment:Dy,lights_fragment_begin:Ny,lights_fragment_maps:Uy,lights_fragment_end:Oy,lightprobes_pars_fragment:Fy,logdepthbuf_fragment:ky,logdepthbuf_pars_fragment:By,logdepthbuf_pars_vertex:zy,logdepthbuf_vertex:Hy,map_fragment:Gy,map_pars_fragment:Vy,map_particle_fragment:Wy,map_particle_pars_fragment:Xy,metalnessmap_fragment:qy,metalnessmap_pars_fragment:Yy,morphinstance_vertex:$y,morphcolor_vertex:Jy,morphnormal_vertex:Zy,morphtarget_pars_vertex:Ky,morphtarget_vertex:jy,normal_fragment_begin:Qy,normal_fragment_maps:ev,normal_pars_fragment:tv,normal_pars_vertex:nv,normal_vertex:iv,normalmap_pars_fragment:sv,clearcoat_normal_fragment_begin:rv,clearcoat_normal_fragment_maps:ov,clearcoat_pars_fragment:av,iridescence_pars_fragment:cv,opaque_fragment:lv,packing:hv,premultiplied_alpha_fragment:uv,project_vertex:fv,dithering_fragment:dv,dithering_pars_fragment:pv,roughnessmap_fragment:mv,roughnessmap_pars_fragment:gv,shadowmap_pars_fragment:_v,shadowmap_pars_vertex:xv,shadowmap_vertex:yv,shadowmask_pars_fragment:vv,skinbase_vertex:bv,skinning_pars_vertex:Sv,skinning_vertex:Mv,skinnormal_vertex:Tv,specularmap_fragment:Ev,specularmap_pars_fragment:wv,tonemapping_fragment:Av,tonemapping_pars_fragment:Cv,transmission_fragment:Rv,transmission_pars_fragment:Pv,uv_pars_fragment:Iv,uv_pars_vertex:Lv,uv_vertex:Dv,worldpos_vertex:Nv,background_vert:Uv,background_frag:Ov,backgroundCube_vert:Fv,backgroundCube_frag:kv,cube_vert:Bv,cube_frag:zv,depth_vert:Hv,depth_frag:Gv,distance_vert:Vv,distance_frag:Wv,equirect_vert:Xv,equirect_frag:qv,linedashed_vert:Yv,linedashed_frag:$v,meshbasic_vert:Jv,meshbasic_frag:Zv,meshlambert_vert:Kv,meshlambert_frag:jv,meshmatcap_vert:Qv,meshmatcap_frag:e1,meshnormal_vert:t1,meshnormal_frag:n1,meshphong_vert:i1,meshphong_frag:s1,meshphysical_vert:r1,meshphysical_frag:o1,meshtoon_vert:a1,meshtoon_frag:c1,points_vert:l1,points_frag:h1,shadow_vert:u1,shadow_frag:f1,sprite_vert:d1,sprite_frag:p1},Ee={common:{diffuse:{value:new Fe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Je}},envmap:{envMap:{value:null},envMapRotation:{value:new Je},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Je},normalScale:{value:new ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Fe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Fe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0},uvTransform:{value:new Je}},sprite:{diffuse:{value:new Fe(16777215)},opacity:{value:1},center:{value:new ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}}},vi={basic:{uniforms:xn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.fog]),vertexShader:nt.meshbasic_vert,fragmentShader:nt.meshbasic_frag},lambert:{uniforms:xn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Fe(0)},envMapIntensity:{value:1}}]),vertexShader:nt.meshlambert_vert,fragmentShader:nt.meshlambert_frag},phong:{uniforms:xn([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Fe(0)},specular:{value:new Fe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:nt.meshphong_vert,fragmentShader:nt.meshphong_frag},standard:{uniforms:xn([Ee.common,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.roughnessmap,Ee.metalnessmap,Ee.fog,Ee.lights,{emissive:{value:new Fe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag},toon:{uniforms:xn([Ee.common,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.gradientmap,Ee.fog,Ee.lights,{emissive:{value:new Fe(0)}}]),vertexShader:nt.meshtoon_vert,fragmentShader:nt.meshtoon_frag},matcap:{uniforms:xn([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,{matcap:{value:null}}]),vertexShader:nt.meshmatcap_vert,fragmentShader:nt.meshmatcap_frag},points:{uniforms:xn([Ee.points,Ee.fog]),vertexShader:nt.points_vert,fragmentShader:nt.points_frag},dashed:{uniforms:xn([Ee.common,Ee.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:nt.linedashed_vert,fragmentShader:nt.linedashed_frag},depth:{uniforms:xn([Ee.common,Ee.displacementmap]),vertexShader:nt.depth_vert,fragmentShader:nt.depth_frag},normal:{uniforms:xn([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,{opacity:{value:1}}]),vertexShader:nt.meshnormal_vert,fragmentShader:nt.meshnormal_frag},sprite:{uniforms:xn([Ee.sprite,Ee.fog]),vertexShader:nt.sprite_vert,fragmentShader:nt.sprite_frag},background:{uniforms:{uvTransform:{value:new Je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:nt.background_vert,fragmentShader:nt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Je}},vertexShader:nt.backgroundCube_vert,fragmentShader:nt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:nt.cube_vert,fragmentShader:nt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:nt.equirect_vert,fragmentShader:nt.equirect_frag},distance:{uniforms:xn([Ee.common,Ee.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:nt.distance_vert,fragmentShader:nt.distance_frag},shadow:{uniforms:xn([Ee.lights,Ee.fog,{color:{value:new Fe(0)},opacity:{value:1}}]),vertexShader:nt.shadow_vert,fragmentShader:nt.shadow_frag}};vi.physical={uniforms:xn([vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Je},clearcoatNormalScale:{value:new ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Je},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Je},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Je},sheen:{value:0},sheenColor:{value:new Fe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Je},transmissionSamplerSize:{value:new ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Je},attenuationDistance:{value:0},attenuationColor:{value:new Fe(0)},specularColor:{value:new Fe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Je},anisotropyVector:{value:new ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Je}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag};var Vl={r:0,b:0,g:0},m1=new at,a0=new Je;a0.set(-1,0,0,0,1,0,0,0,1);function g1(i,e,t,n,s,r){let o=new Fe(0),a=s===!0?0:1,c,l,h=null,u=0,f=null;function d(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){let v=y.backgroundBlurriness>0;S=e.get(S,v)}return S}function _(y){let S=!1,v=d(y);v===null?m(o,a):v&&v.isColor&&(m(v,1),S=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,S){let v=d(S);v&&v.isCubeTexture?(l===void 0&&(l=new Ae(new gi(1,1,1),new un({name:"BackgroundCubeMaterial",uniforms:Ps(vi.backgroundCube.uniforms),vertexShader:vi.backgroundCube.vertexShader,fragmentShader:vi.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,C,g){this.matrixWorld.copyPosition(g.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(m1.makeRotationFromEuler(S.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(a0),l.material.toneMapped=pt.getTransfer(v.colorSpace)!==vt,(h!==v||u!==v.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Ae(new zt(2,2),new un({name:"BackgroundMaterial",uniforms:Ps(vi.background.uniforms),vertexShader:vi.background.vertexShader,fragmentShader:vi.background.fragmentShader,side:ns,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=pt.getTransfer(v.colorSpace)!==vt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,S){y.getRGB(Vl,nf(i)),t.buffers.color.setClear(Vl.r,Vl.g,Vl.b,S,r)}function p(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,S=1){o.set(y),a=S,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,m(o,a)},render:_,addToRenderList:x,dispose:p}}function _1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(I,P,M,L,k){let H=!1,F=u(I,L,M,P);r!==F&&(r=F,l(r.object)),H=d(I,L,M,k),H&&_(I,L,M,k),k!==null&&e.update(k,i.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,v(I,P,M,L),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function c(){return i.createVertexArray()}function l(I){return i.bindVertexArray(I)}function h(I){return i.deleteVertexArray(I)}function u(I,P,M,L){let k=L.wireframe===!0,H=n[P.id];H===void 0&&(H={},n[P.id]=H);let F=I.isInstancedMesh===!0?I.id:0,Y=H[F];Y===void 0&&(Y={},H[F]=Y);let G=Y[M.id];G===void 0&&(G={},Y[M.id]=G);let Z=G[k];return Z===void 0&&(Z=f(c()),G[k]=Z),Z}function f(I){let P=[],M=[],L=[];for(let k=0;k<t;k++)P[k]=0,M[k]=0,L[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:M,attributeDivisors:L,object:I,attributes:{},index:null}}function d(I,P,M,L){let k=r.attributes,H=P.attributes,F=0,Y=M.getAttributes();for(let G in Y)if(Y[G].location>=0){let ee=k[G],Me=H[G];if(Me===void 0&&(G==="instanceMatrix"&&I.instanceMatrix&&(Me=I.instanceMatrix),G==="instanceColor"&&I.instanceColor&&(Me=I.instanceColor)),ee===void 0||ee.attribute!==Me||Me&&ee.data!==Me.data)return!0;F++}return r.attributesNum!==F||r.index!==L}function _(I,P,M,L){let k={},H=P.attributes,F=0,Y=M.getAttributes();for(let G in Y)if(Y[G].location>=0){let ee=H[G];ee===void 0&&(G==="instanceMatrix"&&I.instanceMatrix&&(ee=I.instanceMatrix),G==="instanceColor"&&I.instanceColor&&(ee=I.instanceColor));let Me={};Me.attribute=ee,ee&&ee.data&&(Me.data=ee.data),k[G]=Me,F++}r.attributes=k,r.attributesNum=F,r.index=L}function x(){let I=r.newAttributes;for(let P=0,M=I.length;P<M;P++)I[P]=0}function m(I){p(I,0)}function p(I,P){let M=r.newAttributes,L=r.enabledAttributes,k=r.attributeDivisors;M[I]=1,L[I]===0&&(i.enableVertexAttribArray(I),L[I]=1),k[I]!==P&&(i.vertexAttribDivisor(I,P),k[I]=P)}function y(){let I=r.newAttributes,P=r.enabledAttributes;for(let M=0,L=P.length;M<L;M++)P[M]!==I[M]&&(i.disableVertexAttribArray(M),P[M]=0)}function S(I,P,M,L,k,H,F){F===!0?i.vertexAttribIPointer(I,P,M,k,H):i.vertexAttribPointer(I,P,M,L,k,H)}function v(I,P,M,L){x();let k=L.attributes,H=M.getAttributes(),F=P.defaultAttributeValues;for(let Y in H){let G=H[Y];if(G.location>=0){let Z=k[Y];if(Z===void 0&&(Y==="instanceMatrix"&&I.instanceMatrix&&(Z=I.instanceMatrix),Y==="instanceColor"&&I.instanceColor&&(Z=I.instanceColor)),Z!==void 0){let ee=Z.normalized,Me=Z.itemSize,ie=e.get(Z);if(ie===void 0)continue;let q=ie.buffer,oe=ie.type,Re=ie.bytesPerElement,Be=oe===i.INT||oe===i.UNSIGNED_INT||Z.gpuType===sl;if(Z.isInterleavedBufferAttribute){let Se=Z.data,ze=Se.isInterleavedBuffer===!0?Se.stride:Se.itemSize,Rt=Z.offset;if(Se.isInstancedInterleavedBuffer||Se.isInstancedBufferAttribute){for(let Ge=0;Ge<G.locationSize;Ge++)p(G.location+Ge,Se.meshPerAttribute);I.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Se.meshPerAttribute*Se.count)}else for(let Ge=0;Ge<G.locationSize;Ge++)m(G.location+Ge);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Ge=0;Ge<G.locationSize;Ge++)S(G.location+Ge,Me/G.locationSize,oe,ee,ze*Re,(Rt+Me/G.locationSize*Ge)*Re,Be)}else{if(Z.isInstancedBufferAttribute){for(let Se=0;Se<G.locationSize;Se++)p(G.location+Se,Z.meshPerAttribute);I.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let Se=0;Se<G.locationSize;Se++)m(G.location+Se);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Se=0;Se<G.locationSize;Se++)S(G.location+Se,Me/G.locationSize,oe,ee,Me*Re,Me/G.locationSize*Se*Re,Be)}}else if(F!==void 0){let ee=F[Y];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(G.location,ee);break;case 3:i.vertexAttrib3fv(G.location,ee);break;case 4:i.vertexAttrib4fv(G.location,ee);break;default:i.vertexAttrib1fv(G.location,ee)}}}}y()}function E(){w();for(let I in n){let P=n[I];for(let M in P){let L=P[M];for(let k in L){let H=L[k];for(let F in H)h(H[F].object),delete H[F];delete L[k]}}delete n[I]}}function C(I){if(n[I.id]===void 0)return;let P=n[I.id];for(let M in P){let L=P[M];for(let k in L){let H=L[k];for(let F in H)h(H[F].object),delete H[F];delete L[k]}}delete n[I.id]}function g(I){for(let P in n){let M=n[P];for(let L in M){let k=M[L];if(k[I.id]===void 0)continue;let H=k[I.id];for(let F in H)h(H[F].object),delete H[F];delete k[I.id]}}}function b(I){for(let P in n){let M=n[P],L=I.isInstancedMesh===!0?I.id:0,k=M[L];if(k!==void 0){for(let H in k){let F=k[H];for(let Y in F)h(F[Y].object),delete F[Y];delete k[H]}delete M[L],Object.keys(M).length===0&&delete n[P]}}}function w(){A(),o=!0,r!==s&&(r=s,l(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:w,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:C,releaseStatesOfObject:b,releaseStatesOfProgram:g,initAttributes:x,enableAttribute:m,disableUnusedAttributes:y}}function x1(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function a(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let f=0;for(let d=0;d<h;d++)f+=l[d];t.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function y1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let g=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(g){return!(g!==Gn&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(g){let b=g===ai&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==Dn&&g!==Jn&&!b&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(g){if(g==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(Ve("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ve("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ve("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),C=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:_,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:v,maxSamples:E,samples:C}}function v1(i){let e=this,t=null,n=0,s=!1,r=!1,o=new ii,a=new Je,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let _=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||_===null||_.length===0||r&&!m)r?h(null):l();else{let y=r?0:n,S=y*4,v=p.clippingState||null;c.value=v,v=h(_,f,S,d);for(let E=0;E!==S;++E)v[E]=t[E];p.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,_){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=c.value,_!==!0||m===null){let p=d+x*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let S=0,v=d;S!==x;++S,v+=4)o.copy(u[S]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}var oa=class extends Bn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Co(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new gi(5,5,5),r=new un({name:"CubemapFromEquirect",uniforms:Ps(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:ws});r.uniforms.tEquirect.value=t;let o=new Ae(s,r),a=t.minFilter;return t.minFilter===ri&&(t.minFilter=an),new Ar(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Bm=256,b1=3,S1=20,c0=256,l0=16,M1=3,T1=new O,E1=new Fe,Dr=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ar(1,10,null),this._boxMesh=new Ae(new gi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=T1}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,f=c.autoClearColor,d=c.autoClearDepth,_=c.autoClearStencil,x=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(e.background=c.getClearColor(E1));let m=new Ar(n,s,h);return m.position.copy(a),m.update(c,e),c.autoClear=u,c.autoClearColor=f,c.autoClearDepth=d,c.autoClearStencil=_,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Gm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Bm,ju(e))}_fromTexture(e,t){e.mapping===Cs||e.mapping===Rr?this._setSize(e.image.length===0?Bm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=zm(e,!1,!1),n=Math.log2(e)-b1;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=zm(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Cs||e.mapping===Rr?(this._cubemapMaterial===null&&(this._cubemapMaterial=Gm()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hm()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=w1(),this._integrationMaterial=A1());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/l0);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-M1)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(c0*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=C1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function zm(i,e,t){return new oa(i,{minFilter:ri,generateMipmaps:e,type:ai,colorSpace:_o,depthBuffer:t})}function aa(i,e,t){return new un({name:i,uniforms:e,vertexShader:nt.cube_vert,fragmentShader:t,side:sn,blending:ws,depthTest:!1,depthWrite:!1})}function w1(){return aa("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${c0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function A1(){return aa("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:l0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function C1(){return aa("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${S1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Hm(){return aa("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Gm(){return aa("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function R1(i){let e=new WeakMap,t=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===tl||d===nl)if(e.has(f)){let _=e.get(f).texture;return a(_,f.mapping)}else{let _=f.image;if(_&&_.height>0){let x=new oa(_.height);return x.fromEquirectangularTexture(i,f),e.set(f,x),f.addEventListener("dispose",l),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,_=d===tl||d===nl,x=d===Cs||d===Rr;if(_||x){let m=t.get(f),p=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return n===null&&(n=new Dr(i)),m=_?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),m.texture;if(m!==void 0)return m.texture;{let y=f.image;return _&&y&&y.height>0||x&&y&&c(y)?(n===null&&(n=new Dr(i)),m=_?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,t.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function a(f,d){return d===tl?f.mapping=Cs:d===nl&&(f.mapping=Rr),f}function c(f){let d=0,_=6;for(let x=0;x<_;x++)f[x]!==void 0&&d++;return d===_}function l(f){let d=f.target;d.removeEventListener("dispose",l);let _=e.get(d);_!==void 0&&(e.delete(d),_.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let _=t.get(d);_!==void 0&&(t.delete(d),_.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function P1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ho("WebGLRenderer: "+n+" extension not supported."),s}}}function I1(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(_=>delete s[_]);function a(_){c(_.target)}function c(_){_.index!==null&&e.remove(_.index);for(let m in _.attributes)e.remove(_.attributes[m]);_.removeEventListener("dispose",a),delete s[_.id],o.unregister(_);let x=r.get(_);x&&(e.remove(x),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function l(_,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),t.memory.geometries++),x}function h(_){let x=_.attributes;for(let m in x)e.update(x[m],i.ARRAY_BUFFER)}function u(_){let x=_.index,m=_.attributes.position,p=0;if(m===void 0)return;let y=x!==null?x.array.length:m.array.length/3-1,S=m.count>=65535?Eo:To,v=new S(Math.ceil(y/3)*6,1),E=v.array;if(x!==null){let g=x.array;p=x.version;for(let b=0,w=0;b<y;b+=3){let A=g[b+0],I=g[b+1],P=g[b+2];E[w++]=A,E[w++]=I,E[w++]=I,E[w++]=P,E[w++]=P,E[w++]=A}}else{p=m.version;for(let g=0,b=0;g<y;g+=3){let w=g+0,A=g+1,I=g+2;E[b++]=w,E[b++]=A,E[b++]=A,E[b++]=I,E[b++]=I,E[b++]=w}}v.version=p;let C=r.get(_);C&&e.remove(C),r.set(_,v)}function f(_){let x=r.get(_);if(x){let m=_.index;m!==null&&x.version<m.version&&u(_)}else u(_);return r.get(_)}function d(){for(let _ in s){let x=s[_].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:f,dispose:d}}function L1(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,f){i.drawElements(n,f,r,u*o),t.update(f,n,1)}function l(u,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,u*o,d),t.update(f,n,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let x=0;for(let m=0;m<d;m++)x+=f[m];t.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function D1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:We("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function N1(i,e,t){let n=new WeakMap,s=new Lt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let w=function(){g.dispose(),n.delete(a),a.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],S=0;d===!0&&(S=1),_===!0&&(S=2),x===!0&&(S=3);let v=a.attributes.position.count*S,E=1;v>e.maxTextureSize&&(E=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let C=new Float32Array(v*E*4*u),g=new bo(C,v,E,u);g.type=Jn,g.needsUpdate=!0;let b=S*4;for(let A=0;A<u;A++){let I=m[A],P=p[A],M=y[A],L=v*E*4*A;for(let k=0;k<I.count;k++){let H=k*b;d===!0&&(s.fromBufferAttribute(I,k),C[L+H+0]=s.x,C[L+H+1]=s.y,C[L+H+2]=s.z,C[L+H+3]=0),_===!0&&(s.fromBufferAttribute(P,k),C[L+H+4]=s.x,C[L+H+5]=s.y,C[L+H+6]=s.z,C[L+H+7]=0),x===!0&&(s.fromBufferAttribute(M,k),C[L+H+8]=s.x,C[L+H+9]=s.y,C[L+H+10]=s.z,C[L+H+11]=M.itemSize===4?s.w:1)}}f={count:u,texture:g,size:new ce(v,E)},n.set(a,f),a.addEventListener("dispose",w)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let _=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function U1(i,e,t,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,u=l.geometry,f=e.get(l,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var O1={[Du]:"LINEAR_TONE_MAPPING",[Nu]:"REINHARD_TONE_MAPPING",[Uu]:"CINEON_TONE_MAPPING",[Ou]:"ACES_FILMIC_TONE_MAPPING",[ku]:"AGX_TONE_MAPPING",[Zo]:"NEUTRAL_TONE_MAPPING",[Fu]:"CUSTOM_TONE_MAPPING"};function F1(i,e,t,n,s,r){let o=new Bn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Dt;h.setAttribute("position",new gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new gt([0,2,0,0,2,0],2));let u=new Bc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Ae(h,u),d=new $o(-1,1,1,-1,0,1),_=null,x=null,m=!1,p,y=null,S=[],v=!1;this.setSize=function(E,C){o.setSize(E,C),a!==null&&a.setSize(E,C),c!==null&&c.setSize(E,C);for(let g=0;g<S.length;g++){let b=S[g];b.setSize&&b.setSize(E,C)}},this.setEffects=function(E){S=E,v=S.length>0&&S[0].isRenderPass===!0;let C=o.width,g=o.height;S.length>0&&a===null&&(a=new Bn(C,g,{type:ai,depthBuffer:!1,stencilBuffer:!1}),c=new Bn(C,g,{type:ai,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&S.some(w=>w.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&l===null&&(l=new Fi(C,g),r===!0&&(l.format=Bi,l.type=Rs)),o.dispose(),o.depthTexture=b?l:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let w=0;w<S.length;w++){let A=S[w];A.setSize&&A.setSize(C,g),b&&A.needsDepthTexture===!0&&A.setDepthTexture&&A.setDepthTexture(l)}},this.begin=function(E,C){if(m||E.toneMapping===_i&&S.length===0)return!1;if(y=C,C!==null){let g=C.width,b=C.height;(o.width!==g||o.height!==b)&&this.setSize(g,b)}return v===!1&&E.setRenderTarget(o),p=E.toneMapping,E.toneMapping=_i,!0},this.hasRenderPass=function(){return v},this.end=function(E,C){E.toneMapping=p,m=!0;let g=o,b=a;for(let w=0;w<S.length;w++){let A=S[w];A.enabled!==!1&&(A.render(E,b,g,C),A.needsSwap!==!1&&(g=b,b=b===a?c:a))}if(_!==E.outputColorSpace||x!==E.toneMapping){_=E.outputColorSpace,x=E.toneMapping,u.defines={},pt.getTransfer(_)===vt&&(u.defines.SRGB_TRANSFER="");let w=O1[x];w&&(u.defines[w]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=g.texture,E.setRenderTarget(y),E.render(f,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var h0=new Cn,u0=new Fi(1,1),f0=new Ro(1),d0=new bo,p0=new Pc,m0=new Co,Vm=[],Wm=[],Xm=new Float32Array(16),qm=new Float32Array(9),Ym=new Float32Array(4);function Nr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Vm[s];if(r===void 0&&(r=new Float32Array(s),Vm[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Zt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Kt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ql(i,e){let t=Wm[e];t===void 0&&(t=new Int32Array(e),Wm[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function k1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function B1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2fv(this.addr,e),Kt(t,e)}}function z1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Zt(t,e))return;i.uniform3fv(this.addr,e),Kt(t,e)}}function H1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4fv(this.addr,e),Kt(t,e)}}function G1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;Ym.set(n),i.uniformMatrix2fv(this.addr,!1,Ym),Kt(t,n)}}function V1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;qm.set(n),i.uniformMatrix3fv(this.addr,!1,qm),Kt(t,n)}}function W1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Zt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Kt(t,e)}else{if(Zt(t,n))return;Xm.set(n),i.uniformMatrix4fv(this.addr,!1,Xm),Kt(t,n)}}function X1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function q1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2iv(this.addr,e),Kt(t,e)}}function Y1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3iv(this.addr,e),Kt(t,e)}}function $1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4iv(this.addr,e),Kt(t,e)}}function J1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Z1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Zt(t,e))return;i.uniform2uiv(this.addr,e),Kt(t,e)}}function K1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Zt(t,e))return;i.uniform3uiv(this.addr,e),Kt(t,e)}}function j1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Zt(t,e))return;i.uniform4uiv(this.addr,e),Kt(t,e)}}function Yl(i){return i.version===0&&(i.compareFunction=$u,i.needsUpdate=!0),i}function Q1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Yl(u0):r=h0,t.setTexture2D(e||r,s)}function eb(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||p0,s)}function tb(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Yl(f0):r=m0,t.setTextureCube(e||r,s)}function nb(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||d0,s)}function ib(i){switch(i){case 5126:return k1;case 35664:return B1;case 35665:return z1;case 35666:return H1;case 35674:return G1;case 35675:return V1;case 35676:return W1;case 5124:case 35670:return X1;case 35667:case 35671:return q1;case 35668:case 35672:return Y1;case 35669:case 35673:return $1;case 5125:return J1;case 36294:return Z1;case 36295:return K1;case 36296:return j1;case 35678:case 36198:case 36298:case 36306:case 35682:return Q1;case 35679:case 36299:case 36307:return eb;case 35680:case 36300:case 36308:case 36293:return tb;case 36289:case 36303:case 36311:case 36292:return nb}}function sb(i,e){i.uniform1fv(this.addr,e)}function rb(i,e){let t=Nr(e,this.size,2);i.uniform2fv(this.addr,t)}function ob(i,e){let t=Nr(e,this.size,3);i.uniform3fv(this.addr,t)}function ab(i,e){let t=Nr(e,this.size,4);i.uniform4fv(this.addr,t)}function cb(i,e){let t=Nr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function lb(i,e){let t=Nr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function hb(i,e){let t=Nr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ub(i,e){i.uniform1iv(this.addr,e)}function fb(i,e){i.uniform2iv(this.addr,e)}function db(i,e){i.uniform3iv(this.addr,e)}function pb(i,e){i.uniform4iv(this.addr,e)}function mb(i,e){i.uniform1uiv(this.addr,e)}function gb(i,e){i.uniform2uiv(this.addr,e)}function _b(i,e){i.uniform3uiv(this.addr,e)}function xb(i,e){i.uniform4uiv(this.addr,e)}function yb(i,e,t){let n=this.cache,s=e.length,r=ql(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Yl(u0):o=h0;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function vb(i,e,t){let n=this.cache,s=e.length,r=ql(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||p0,r[o])}function bb(i,e,t){let n=this.cache,s=e.length,r=ql(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Yl(f0):o=m0;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function Sb(i,e,t){let n=this.cache,s=e.length,r=ql(t,s);Zt(n,r)||(i.uniform1iv(this.addr,r),Kt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||d0,r[o])}function Mb(i){switch(i){case 5126:return sb;case 35664:return rb;case 35665:return ob;case 35666:return ab;case 35674:return cb;case 35675:return lb;case 35676:return hb;case 5124:case 35670:return ub;case 35667:case 35671:return fb;case 35668:case 35672:return db;case 35669:case 35673:return pb;case 5125:return mb;case 36294:return gb;case 36295:return _b;case 36296:return xb;case 35678:case 36198:case 36298:case 36306:case 35682:return yb;case 35679:case 36299:case 36307:return vb;case 35680:case 36300:case 36308:case 36293:return bb;case 36289:case 36303:case 36311:case 36292:return Sb}}var pf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ib(t.type)}},mf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Mb(t.type)}},gf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},ff=/(\w+)(\])?(\[|\.)?/g;function $m(i,e){i.seq.push(e),i.map[e.id]=e}function Tb(i,e,t){let n=i.name,s=n.length;for(ff.lastIndex=0;;){let r=ff.exec(n),o=ff.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){$m(t,l===void 0?new pf(a,i,e):new mf(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new gf(a),$m(t,u)),t=u}}}var Lr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);Tb(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Jm(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Eb=37297,wb=0;function Ab(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Zm=new Je;function Cb(i){pt._getMatrix(Zm,pt.workingColorSpace,i);let e=`mat3( ${Zm.elements.map(t=>t.toFixed(4))} )`;switch(pt.getTransfer(i)){case xo:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return Ve("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Km(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Ab(i.getShaderSource(e),a)}else return r}function Rb(i,e){let t=Cb(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Pb={[Du]:"Linear",[Nu]:"Reinhard",[Uu]:"Cineon",[Ou]:"ACESFilmic",[ku]:"AgX",[Zo]:"Neutral",[Fu]:"Custom"};function Ib(i,e){let t=Pb[e];return t===void 0?(Ve("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wl=new O;function Lb(){pt.getLuminanceCoefficients(Wl);let i=Wl.x.toFixed(4),e=Wl.y.toFixed(4),t=Wl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Db(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ra).join(`
`)}function Nb(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ub(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function ra(i){return i!==""}function jm(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Qm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Ob=/^[ \t]*#include +<([\w\d./]+)>/gm;function _f(i){return i.replace(Ob,Fb)}function Fb(i,e){let t=nt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return _f(t)}var kb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function e0(i){return i.replace(kb,Bb)}function Bb(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function t0(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var zb={[Es]:"SHADOWMAP_TYPE_PCF",[Cr]:"SHADOWMAP_TYPE_VSM"};function Hb(i){return zb[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Gb={[Rr]:"ENVMAP_MODE_REFRACTION"};function Vb(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Gb[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Wb={[Jo]:"ENVMAP_BLENDING_MULTIPLY",[mm]:"ENVMAP_BLENDING_MIX",[gm]:"ENVMAP_BLENDING_ADD"};function Xb(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Wb[i.combine]||"ENVMAP_BLENDING_NONE"}function qb(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=Hb(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Vb(t),u=Xb(t),f=Db(t),d=Nb(r),_=s.createProgram(),x,m,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ra).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ra).join(`
`),m.length>0&&(m+=`
`)):(x=[t0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ra).join(`
`),m=[t0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==_i?"#define TONE_MAPPING":"",t.toneMapping!==_i?nt.tonemapping_pars_fragment:"",t.toneMapping!==_i?Ib("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",nt.colorspace_pars_fragment,Rb("linearToOutputTexel",t.outputColorSpace),Lb(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ra).join(`
`)),o=_f(o),o=jm(o,t),o=Qm(o,t),a=_f(a),a=jm(a,t),a=Qm(a,t),o=e0(o),a=e0(a),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",t.glslVersion===Zu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Zu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=p+x+o,S=p+m+a,v=Jm(s,s.VERTEX_SHADER,y),E=Jm(s,s.FRAGMENT_SHADER,S);s.attachShader(_,v),s.attachShader(_,E),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function C(A){if(i.debug.checkShaderErrors){let I=s.getProgramInfoLog(_)||"",P=s.getShaderInfoLog(v)||"",M=s.getShaderInfoLog(E)||"",L=I.trim(),k=P.trim(),H=M.trim(),F=!0,Y=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(F=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,v,E);else{let G=Km(s,v,"vertex"),Z=Km(s,E,"fragment");We("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+L+`
`+G+`
`+Z)}else L!==""?Ve("WebGLProgram: Program Info Log:",L):(k===""||H==="")&&(Y=!1);Y&&(A.diagnostics={runnable:F,programLog:L,vertexShader:{log:k,prefix:x},fragmentShader:{log:H,prefix:m}})}s.deleteShader(v),s.deleteShader(E),g=new Lr(s,_),b=Ub(s,_)}let g;this.getUniforms=function(){return g===void 0&&C(this),g};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(_,Eb)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=wb++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=v,this.fragmentShader=E,this}var Yb=0,xf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new yf(e),t.set(e,n)),n}},yf=class{constructor(e){this.id=Yb++,this.code=e,this.usedTimes=0}};function $b(i){return i===ss||i===na||i===ia}function Jb(i,e,t,n,s,r){let o=new So,a=new xf,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(g){return c.add(g),g===0?"uv":`uv${g}`}function _(g,b,w,A,I,P){let M=A.fog,L=I.geometry,k=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?A.environment:null,H=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,F=e.get(g.envMap||k,H),Y=f[g.type],G=n.precision;g.precision!==null&&(G=n.getMaxPrecision(g.precision),G!==g.precision&&Ve("WebGLProgram.getParameters:",g.precision,"not supported, using",G,"instead."));let Z=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ee=Z!==void 0?Z.length:0,Me=0;L.morphAttributes.position!==void 0&&(Me=1),L.morphAttributes.normal!==void 0&&(Me=2),L.morphAttributes.color!==void 0&&(Me=3);let ie,q,oe,Re;if(Y){let Te=vi[Y];ie=Te.vertexShader,q=Te.fragmentShader}else{ie=g.vertexShader,q=g.fragmentShader;let Te=a.getVertexShaderStage(g),bt=a.getFragmentShaderStage(g);a.update(g,Te,bt),oe=Te.id,Re=bt.id}let Be=i.getRenderTarget(),Se=i.state.buffers.depth.getReversed(),ze=I.isInstancedMesh===!0,Rt=I.isBatchedMesh===!0,Ge=!!g.map,it=!!g.matcap,ct=!!F,ne=ct&&F.isPMREMTexture===!0,pe=!!g.aoMap,ue=!!g.lightMap,Ce=!!g.bumpMap&&g.wireframe===!1,be=!!g.normalMap,Qe=!!g.displacementMap,Ue=!!g.emissiveMap,lt=!!g.metalnessMap,ut=!!g.roughnessMap,_t=g.anisotropy>0,z=g.clearcoat>0,Wt=g.diffuseRoughness>0,rt=g.dispersion>0,Et=g.retroreflectivity>0,xe=g.iridescence>0,kt=g.sheen>0,He=g.transmission>0,qe=_t&&!!g.anisotropyMap,N=z&&!!g.clearcoatMap,T=z&&!!g.clearcoatNormalMap,W=z&&!!g.clearcoatRoughnessMap,re=Wt&&!!g.diffuseRoughnessMap,te=xe&&!!g.iridescenceMap,fe=xe&&!!g.iridescenceThicknessMap,ye=kt&&!!g.sheenColorMap,K=kt&&!!g.sheenRoughnessMap,j=!!g.specularMap,me=!!g.specularColorMap,U=!!g.specularIntensityMap,Q=He&&!!g.transmissionMap,J=He&&!!g.thicknessMap,ge=!!g.gradientMap,he=!!g.alphaMap,de=g.alphaTest>0,Oe=!!g.alphaHash,tt=!!g.extensions,ae=_i;g.toneMapped&&(Be===null||Be.isXRRenderTarget===!0)&&(ae=i.toneMapping);let ke=ne?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,et={shaderID:Y,shaderType:g.type,shaderName:g.name,vertexShader:ie,fragmentShader:q,defines:g.defines,customVertexShaderID:oe,customFragmentShaderID:Re,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:G,batching:Rt,batchingColor:Rt&&I._colorsTexture!==null,instancing:ze,instancingColor:ze&&I.instanceColor!==null,instancingMorph:ze&&I.morphTexture!==null,outputColorSpace:Be===null?i.outputColorSpace:Be.isXRRenderTarget===!0?Be.texture.colorSpace:pt.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Ge,matcap:it,envMap:ct,envMapMode:ct&&F.mapping,envMapPMREM:ne,envMapMaxLod:ne?ke.length-1:null,envMapSize:ne?ke[0].width:null,aoMap:pe,lightMap:ue,bumpMap:Ce,normalMap:be,displacementMap:Qe,emissiveMap:Ue,normalMapObjectSpace:be&&g.normalMapType===ym,normalMapTangentSpace:be&&g.normalMapType===Ir,packedNormalMap:be&&g.normalMapType===Ir&&$b(g.normalMap.format),metalnessMap:lt,roughnessMap:ut,anisotropy:_t,anisotropyMap:qe,clearcoat:z,clearcoatMap:N,clearcoatNormalMap:T,clearcoatRoughnessMap:W,diffuseRoughness:Wt,diffuseRoughnessMap:re,dispersion:rt,retroreflection:Et,iridescence:xe,iridescenceMap:te,iridescenceThicknessMap:fe,sheen:kt,sheenColorMap:ye,sheenRoughnessMap:K,specularMap:j,specularColorMap:me,specularIntensityMap:U,transmission:He,transmissionMap:Q,thicknessMap:J,gradientMap:ge,opaque:g.transparent===!1&&g.blending===is&&g.alphaToCoverage===!1,alphaMap:he,alphaTest:de,alphaHash:Oe,combine:g.combine,mapUv:Ge&&d(g.map.channel),aoMapUv:pe&&d(g.aoMap.channel),lightMapUv:ue&&d(g.lightMap.channel),bumpMapUv:Ce&&d(g.bumpMap.channel),normalMapUv:be&&d(g.normalMap.channel),displacementMapUv:Qe&&d(g.displacementMap.channel),emissiveMapUv:Ue&&d(g.emissiveMap.channel),metalnessMapUv:lt&&d(g.metalnessMap.channel),roughnessMapUv:ut&&d(g.roughnessMap.channel),anisotropyMapUv:qe&&d(g.anisotropyMap.channel),clearcoatMapUv:N&&d(g.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&d(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:re&&d(g.diffuseRoughnessMap.channel),iridescenceMapUv:te&&d(g.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&d(g.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&d(g.sheenColorMap.channel),sheenRoughnessMapUv:K&&d(g.sheenRoughnessMap.channel),specularMapUv:j&&d(g.specularMap.channel),specularColorMapUv:me&&d(g.specularColorMap.channel),specularIntensityMapUv:U&&d(g.specularIntensityMap.channel),transmissionMapUv:Q&&d(g.transmissionMap.channel),thicknessMapUv:J&&d(g.thicknessMap.channel),alphaMapUv:he&&d(g.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(be||_t),vertexNormals:!!L.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!L.attributes.uv&&(Ge||he),fog:!!M,useFog:g.fog===!0,fogExp2:!!M&&M.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||L.attributes.normal===void 0&&be===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Se,skinning:I.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:Me,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:P.filter(Te=>Te.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:ae,decodeVideoTexture:Ge&&g.map.isVideoTexture===!0&&pt.getTransfer(g.map.colorSpace)===vt,decodeVideoTextureEmissive:Ue&&g.emissiveMap.isVideoTexture===!0&&pt.getTransfer(g.emissiveMap.colorSpace)===vt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===fn,flipSided:g.side===sn,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:tt&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(tt&&g.extensions.multiDraw===!0||Rt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return et.vertexUv1s=c.has(1),et.vertexUv2s=c.has(2),et.vertexUv3s=c.has(3),c.clear(),et}function x(g){let b=[];if(g.shaderID?b.push(g.shaderID):(b.push(g.customVertexShaderID),b.push(g.customFragmentShaderID)),g.defines!==void 0)for(let w in g.defines)b.push(w),b.push(g.defines[w]);return g.isRawShaderMaterial===!1&&(m(b,g),p(b,g),b.push(i.outputColorSpace)),b.push(g.customProgramCacheKey),b.join()}function m(g,b){g.push(b.precision),g.push(b.outputColorSpace),g.push(b.envMapMode),g.push(b.envMapPMREM),g.push(b.envMapMaxLod),g.push(b.envMapSize),g.push(b.mapUv),g.push(b.alphaMapUv),g.push(b.lightMapUv),g.push(b.aoMapUv),g.push(b.bumpMapUv),g.push(b.normalMapUv),g.push(b.displacementMapUv),g.push(b.emissiveMapUv),g.push(b.metalnessMapUv),g.push(b.roughnessMapUv),g.push(b.anisotropyMapUv),g.push(b.clearcoatMapUv),g.push(b.clearcoatNormalMapUv),g.push(b.clearcoatRoughnessMapUv),g.push(b.diffuseRoughnessMapUv),g.push(b.iridescenceMapUv),g.push(b.iridescenceThicknessMapUv),g.push(b.sheenColorMapUv),g.push(b.sheenRoughnessMapUv),g.push(b.specularMapUv),g.push(b.specularColorMapUv),g.push(b.specularIntensityMapUv),g.push(b.transmissionMapUv),g.push(b.thicknessMapUv),g.push(b.combine),g.push(b.fogExp2),g.push(b.sizeAttenuation),g.push(b.morphTargetsCount),g.push(b.numSunLights),g.push(b.numDirLights),g.push(b.numPointLights),g.push(b.numSpotLights),g.push(b.numSpotLightMaps),g.push(b.numHemiLights),g.push(b.numRectAreaLights),g.push(b.numSunLightShadows),g.push(b.numDirLightShadows),g.push(b.numPointLightShadows),g.push(b.numSpotLightShadows),g.push(b.numSpotLightShadowsWithMaps),g.push(b.numLightProbes),g.push(b.numLightProbeGrids),g.push(b.shadowMapType),g.push(b.toneMapping),g.push(b.numClippingPlanes),g.push(b.numClipIntersection),g.push(b.depthPacking)}function p(g,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),g.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),g.push(o.mask)}function y(g){let b=f[g.type],w;if(b){let A=vi[b];w=Om.clone(A.uniforms)}else w=g.uniforms;return w}function S(g,b){let w=h.get(b);return w!==void 0?++w.usedTimes:(w=new qb(i,b,g,s),l.push(w),h.set(b,w)),w}function v(g){if(--g.usedTimes===0){let b=l.indexOf(g);l[b]=l[l.length-1],l.pop(),h.delete(g.cacheKey),g.destroy()}}function E(g){a.remove(g)}function C(){a.dispose()}return{getParameters:_,getProgramCacheKey:x,getUniforms:y,acquireProgram:S,releaseProgram:v,releaseShaderCache:E,programs:l,dispose:C}}function Zb(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Kb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function n0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function i0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,_,x,m,p){let y=i[e];return y===void 0?(y={id:f.id,object:f,geometry:d,material:_,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:m,group:p},i[e]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=_,y.materialVariant=o(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=m,y.group=p),e++,y}function c(f,d,_,x,m,p,y){y.reversedDepth===!0&&(m=-m);let S=a(f,d,_,x,m,p);_.transmission>0?n.push(S):_.transparent===!0?s.push(S):t.push(S)}function l(f,d,_,x,m,p){let y=a(f,d,_,x,m,p);_.transmission>0?n.unshift(y):_.transparent===!0?s.unshift(y):t.unshift(y)}function h(f,d){t.length>1&&t.sort(f||Kb),n.length>1&&n.sort(d||n0),s.length>1&&s.sort(d||n0)}function u(){for(let f=e,d=i.length;f<d;f++){let _=i[f];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function jb(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new i0,i.set(n,[o])):s>=r.length?(o=new i0,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Qb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new Fe};break;case"SpotLight":t={position:new O,direction:new O,color:new Fe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new Fe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new Fe,groundColor:new Fe};break;case"RectAreaLight":t={color:new Fe,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function eS(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var tS=0;function nS(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function iS(i){let e=new Qb,t=eS(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new O);let s=new O,r=new at,o=new at;function a(l){let h=0,u=0,f=0;for(let P=0;P<9;P++)n.probe[P].set(0,0,0);let d=0,_=0,x=0,m=0,p=0,y=0,S=0,v=0,E=0,C=0,g=0,b=0,w=0,A=0;l.sort(nS);for(let P=0,M=l.length;P<M;P++){let L=l[P],k=L.color,H=L.intensity,F=L.distance,Y=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===ss?Y=L.shadow.map.texture:Y=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=k.r*H,u+=k.g*H,f+=k.b*H;else if(L.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(L.sh.coefficients[G],H);A++}else if(L.isSunLight){let G=e.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let Z=L.shadow,ee=t.get(L);ee.shadowIntensity=Z.intensity,ee.shadowBias=Z.bias,ee.shadowNormalBias=Z.normalBias,ee.shadowRadius=Z.radius,ee.shadowMapSize.copy(Z.mapSize).multiply(Z.getFrameExtents()),n.sunShadow[_]=ee,n.sunShadowMap[_]=Y;let Me=Z.getViewportCount();for(let ie=0;ie<Me;ie++)n.sunShadowMatrix[x+ie]=Z.getMatrix(ie),n.sunShadowCascade[x+ie]=Z._cascadeData[ie];x+=Me,_++}n.sun[d]=G,d++}else if(L.isDirectionalLight){let G=e.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let Z=L.shadow,ee=t.get(L);ee.shadowIntensity=Z.intensity,ee.shadowBias=Z.bias,ee.shadowNormalBias=Z.normalBias,ee.shadowRadius=Z.radius,ee.shadowMapSize=Z.mapSize,n.directionalShadow[m]=ee,n.directionalShadowMap[m]=Y,n.directionalShadowMatrix[m]=L.shadow.matrix,E++}n.directional[m]=G,m++}else if(L.isSpotLight){let G=e.get(L);G.position.setFromMatrixPosition(L.matrixWorld),G.color.copy(k).multiplyScalar(H),G.distance=F,G.coneCos=Math.cos(L.angle),G.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),G.decay=L.decay,n.spot[y]=G;let Z=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,Z.updateMatrices(L),L.castShadow&&w++),n.spotLightMatrix[y]=Z.matrix,L.castShadow){let ee=t.get(L);ee.shadowIntensity=Z.intensity,ee.shadowBias=Z.bias,ee.shadowNormalBias=Z.normalBias,ee.shadowRadius=Z.radius,ee.shadowMapSize=Z.mapSize,n.spotShadow[y]=ee,n.spotShadowMap[y]=Y,g++}y++}else if(L.isRectAreaLight){let G=e.get(L);G.color.copy(k).multiplyScalar(H),G.halfWidth.set(L.width*.5,0,0),G.halfHeight.set(0,L.height*.5,0),n.rectArea[S]=G,S++}else if(L.isPointLight){let G=e.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),G.distance=L.distance,G.decay=L.decay,L.castShadow){let Z=L.shadow,ee=t.get(L);ee.shadowIntensity=Z.intensity,ee.shadowBias=Z.bias,ee.shadowNormalBias=Z.normalBias,ee.shadowRadius=Z.radius,ee.shadowMapSize=Z.mapSize,ee.shadowCameraNear=Z.camera.near,ee.shadowCameraFar=Z.camera.far,n.pointShadow[p]=ee,n.pointShadowMap[p]=Y,n.pointShadowMatrix[p]=L.shadow.matrix,C++}n.point[p]=G,p++}else if(L.isHemisphereLight){let G=e.get(L);G.skyColor.copy(L.color).multiplyScalar(H),G.groundColor.copy(L.groundColor).multiplyScalar(H),n.hemi[v]=G,v++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ee.LTC_FLOAT_1,n.rectAreaLTC2=Ee.LTC_FLOAT_2):(n.rectAreaLTC1=Ee.LTC_HALF_1,n.rectAreaLTC2=Ee.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let I=n.hash;(I.sunLength!==d||I.directionalLength!==m||I.pointLength!==p||I.spotLength!==y||I.rectAreaLength!==S||I.hemiLength!==v||I.numSunShadows!==_||I.numDirectionalShadows!==E||I.numPointShadows!==C||I.numSpotShadows!==g||I.numSpotMaps!==b||I.numLightProbes!==A)&&(n.sun.length=d,n.directional.length=m,n.spot.length=y,n.rectArea.length=S,n.point.length=p,n.hemi.length=v,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=C,n.pointShadowMap.length=C,n.pointShadowMatrix.length=C,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+b-w,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=A,I.sunLength=d,I.directionalLength=m,I.pointLength=p,I.spotLength=y,I.rectAreaLength=S,I.hemiLength=v,I.numSunShadows=_,I.numDirectionalShadows=E,I.numPointShadows=C,I.numSpotShadows=g,I.numSpotMaps=b,I.numLightProbes=A,n.version=tS++)}function c(l,h){let u=0,f=0,d=0,_=0,x=0,m=0,p=h.matrixWorldInverse;for(let y=0,S=l.length;y<S;y++){let v=l[y];if(v.isSunLight){let E=n.sun[u];E.direction.setFromMatrixPosition(v.matrixWorld),E.direction.transformDirection(p),u++}else if(v.isDirectionalLight){let E=n.directional[f];E.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(p),f++}else if(v.isSpotLight){let E=n.spot[_];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(p),_++}else if(v.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),o.identity(),r.copy(v.matrixWorld),r.premultiply(p),o.extractRotation(r),E.halfWidth.set(v.width*.5,0,0),E.halfHeight.set(0,v.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),d++}else if(v.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(v.matrixWorld),E.direction.transformDirection(p),m++}}}return{setup:a,setupView:c,state:n}}function s0(i){let e=new iS(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){n.push(u)}function c(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function l(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function sS(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new s0(i),e.set(s,[a])):r>=o.length?(a=new s0(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var rS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,oS=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,aS=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],cS=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],r0=new at,sa=new O,df=new O;function lS(i,e,t){let n=new Ki,s=new ce,r=new ce,o=new Lt,a=new zc,c=new Hc,l={},h=t.maxTextureSize,u={[ns]:sn,[sn]:ns,[fn]:fn},f=new un({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ce},radius:{value:4}},vertexShader:rS,fragmentShader:oS}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let _=new Dt;_.setAttribute("position",new St(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ae(_,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Es;let p=this.type;this.render=function(C,g,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;this.type===Zp&&(Ve("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Es);let w=i.getRenderTarget(),A=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),P=i.state;P.setBlending(ws),P.buffers.depth.getReversed()===!0?P.buffers.color.setClear(0,0,0,0):P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let M=p!==this.type;M&&g.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(k=>k.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,k=C.length;L<k;L++){let H=C[L],F=H.shadow;if(F===void 0){Ve("WebGLShadowMap:",H,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let Y=F.getFrameExtents();s.multiply(Y),r.copy(F.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Y.x),s.x=r.x*Y.x,F.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Y.y),s.y=r.y*Y.y,F.mapSize.y=r.y));let G=i.state.buffers.depth.getReversed();if(F.camera._reversedDepth=G,F.map===null||M===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Cr){if(H.isPointLight){Ve("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Bn(s.x,s.y,{format:ss,type:ai,minFilter:an,magFilter:an,generateMipmaps:!1}),F.map.texture.name=H.name+".shadowMap",F.map.depthTexture=new Fi(s.x,s.y,Jn),F.map.depthTexture.name=H.name+".shadowMapDepth",F.map.depthTexture.format=Ui,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=tn,F.map.depthTexture.magFilter=tn}else H.isPointLight?(F.map=new oa(s.x),F.map.depthTexture=new Ro(s.x,oi)):(F.map=new Bn(s.x,s.y),F.map.depthTexture=new Fi(s.x,s.y,oi)),F.map.depthTexture.name=H.name+".shadowMap",F.map.depthTexture.format=Ui,this.type===Es?(F.map.depthTexture.compareFunction=G?Yu:qu,F.map.depthTexture.minFilter=an,F.map.depthTexture.magFilter=an):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=tn,F.map.depthTexture.magFilter=tn);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);let Z=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();H.isPointLight!==!0&&F.updateMatrices(H,b);let ee=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:b.layers;for(let Me=0;Me<Z;Me++){let ie=F.getCamera(Me);if(H.isPointLight){let q=F.camera,oe=F.matrix,Re=H.distance||q.far;Re!==q.far&&(q.far=Re,q.updateProjectionMatrix()),sa.setFromMatrixPosition(H.matrixWorld),q.position.copy(sa),df.copy(q.position),df.add(aS[Me]),q.up.copy(cS[Me]),q.lookAt(df),q.updateMatrixWorld(),oe.makeTranslation(-sa.x,-sa.y,-sa.z),r0.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),F._frustum.setFromProjectionMatrix(r0,q.coordinateSystem,q.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)i.setRenderTarget(F.map,Me),i.clear();else{Me===0&&(i.setRenderTarget(F.map),i.clear());let q=F.getViewport(Me);o.set(r.x*q.x,r.y*q.y,r.x*q.z,r.y*q.w),P.viewport(o)}n=F.getFrustum(Me),v(g,b,ie,H,ee,this.type)}F.isPointLightShadow!==!0&&this.type===Cr&&y(F,b),F.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(w,A,I)};function y(C,g){let b=e.update(x);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,d.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),C.mapPass===null?C.mapPass=new Bn(s.x,s.y,{format:ss,type:ai}):(C.mapPass.width!==C.map.width||C.mapPass.height!==C.map.height)&&C.mapPass.setSize(C.map.width,C.map.height),f.uniforms.shadow_pass.value=C.map.depthTexture,f.uniforms.resolution.value.set(C.map.width,C.map.height),f.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(g,null,b,f,x,null),d.uniforms.shadow_pass.value=C.mapPass.texture,d.uniforms.resolution.value.set(C.map.width,C.map.height),d.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(g,null,b,d,x,null)}function S(C,g,b,w){let A=null,I=b.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(I!==void 0)A=I;else if(A=b.isPointLight===!0?c:a,i.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let P=A.uuid,M=g.uuid,L=l[P];L===void 0&&(L={},l[P]=L);let k=L[M];k===void 0&&(k=A.clone(),L[M]=k,g.addEventListener("dispose",E)),A=k}if(A.visible=g.visible,A.wireframe=g.wireframe,w===Cr?A.side=g.shadowSide!==null?g.shadowSide:g.side:A.side=g.shadowSide!==null?g.shadowSide:u[g.side],A.alphaMap=g.alphaMap,A.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,A.map=g.map,A.clipShadows=g.clipShadows,A.clippingPlanes=g.clippingPlanes,A.clipIntersection=g.clipIntersection,A.displacementMap=g.displacementMap,A.displacementScale=g.displacementScale,A.displacementBias=g.displacementBias,A.wireframeLinewidth=g.wireframeLinewidth,A.linewidth=g.linewidth,b.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let P=i.properties.get(A);P.light=b}return A}function v(C,g,b,w,A,I){if(C.visible===!1)return;if(C.layers.test(A)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&I===Cr)&&(!C.frustumCulled||C.intersectsFrustum(n))){C.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,C.matrixWorld);let L=e.update(C),k=C.material;if(Array.isArray(k)){let H=L.groups;for(let F=0,Y=H.length;F<Y;F++){let G=H[F],Z=k[G.materialIndex];if(Z&&Z.visible){let ee=S(C,Z,w,I);C.onBeforeShadow(i,C,g,b,L,ee,G),i.renderBufferDirect(b,null,L,ee,C,G),C.onAfterShadow(i,C,g,b,L,ee,G)}}}else if(k.visible){let H=S(C,k,w,I);C.onBeforeShadow(i,C,g,b,L,H,null),i.renderBufferDirect(b,null,L,H,C,null),C.onAfterShadow(i,C,g,b,L,H,null)}}let M=C.children;for(let L=0,k=M.length;L<k;L++)v(M[L],g,b,w,A,I)}function E(C){C.target.removeEventListener("dispose",E);for(let b in l){let w=l[b],A=C.target.uuid;A in w&&(w[A].dispose(),delete w[A])}}}function hS(i,e){function t(){let U=!1,Q=new Lt,J=null,ge=new Lt(0,0,0,0);return{setMask:function(he){J!==he&&!U&&(i.colorMask(he,he,he,he),J=he)},setLocked:function(he){U=he},setClear:function(he,de,Oe,tt,ae){ae===!0&&(he*=tt,de*=tt,Oe*=tt),Q.set(he,de,Oe,tt),ge.equals(Q)===!1&&(i.clearColor(he,de,Oe,tt),ge.copy(Q))},reset:function(){U=!1,J=null,ge.set(-1,0,0,0)}}}function n(){let U=!1,Q=!1,J=null,ge=null,he=null;return{setReversed:function(de){if(Q!==de){let Oe=e.get("EXT_clip_control");de?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT),Q=de;let tt=he;he=null,this.setClear(tt)}},getReversed:function(){return Q},setTest:function(de){de?Se(i.DEPTH_TEST):ze(i.DEPTH_TEST)},setMask:function(de){J!==de&&!U&&(i.depthMask(de),J=de)},setFunc:function(de){if(Q&&(de=Rm[de]),ge!==de){switch(de){case yc:i.depthFunc(i.NEVER);break;case vc:i.depthFunc(i.ALWAYS);break;case bc:i.depthFunc(i.LESS);break;case fr:i.depthFunc(i.LEQUAL);break;case Sc:i.depthFunc(i.EQUAL);break;case Mc:i.depthFunc(i.GEQUAL);break;case Tc:i.depthFunc(i.GREATER);break;case Ec:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ge=de}},setLocked:function(de){U=de},setClear:function(de){he!==de&&(he=de,Q&&(de=1-de),i.clearDepth(de))},reset:function(){U=!1,J=null,ge=null,he=null,Q=!1}}}function s(){let U=!1,Q=null,J=null,ge=null,he=null,de=null,Oe=null,tt=null,ae=null;return{setTest:function(ke){U||(ke?Se(i.STENCIL_TEST):ze(i.STENCIL_TEST))},setMask:function(ke){Q!==ke&&!U&&(i.stencilMask(ke),Q=ke)},setFunc:function(ke,et,Te){(J!==ke||ge!==et||he!==Te)&&(i.stencilFunc(ke,et,Te),J=ke,ge=et,he=Te)},setOp:function(ke,et,Te){(de!==ke||Oe!==et||tt!==Te)&&(i.stencilOp(ke,et,Te),de=ke,Oe=et,tt=Te)},setLocked:function(ke){U=ke},setClear:function(ke){ae!==ke&&(i.clearStencil(ke),ae=ke)},reset:function(){U=!1,Q=null,J=null,ge=null,he=null,de=null,Oe=null,tt=null,ae=null}}}let r=new t,o=new n,a=new s,c={},l=new WeakMap,h={},u={},f={},d=new WeakMap,_=[],x=null,m=!1,p=null,y=null,S=null,v=null,E=null,C=null,g=null,b=new Fe(0,0,0),w=0,A=!1,I=null,P=null,M=null,L=null,k=null,H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,Y=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=Y>=1):G.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=Y>=2);let Z=null,ee={},Me=i.getParameter(i.SCISSOR_BOX),ie=i.getParameter(i.VIEWPORT),q=new Lt().fromArray(Me),oe=new Lt().fromArray(ie);function Re(U,Q,J,ge){let he=new Uint8Array(4),de=i.createTexture();i.bindTexture(U,de),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Oe=0;Oe<J;Oe++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,ge,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D(Q+Oe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return de}let Be={};Be[i.TEXTURE_2D]=Re(i.TEXTURE_2D,i.TEXTURE_2D,1),Be[i.TEXTURE_CUBE_MAP]=Re(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Be[i.TEXTURE_2D_ARRAY]=Re(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Be[i.TEXTURE_3D]=Re(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Se(i.DEPTH_TEST),o.setFunc(fr),Ce(!1),be(Cu),Se(i.CULL_FACE),pe(ws);function Se(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function ze(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Rt(U,Q){return f[U]!==Q?(i.bindFramebuffer(U,Q),f[U]=Q,U===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=Q),U===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=Q),!0):!1}function Ge(U,Q){let J=_,ge=!1;if(U){J=d.get(Q),J===void 0&&(J=[],d.set(Q,J));let he=U.textures;if(J.length!==he.length||J[0]!==i.COLOR_ATTACHMENT0){for(let de=0,Oe=he.length;de<Oe;de++)J[de]=i.COLOR_ATTACHMENT0+de;J.length=he.length,ge=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,ge=!0);ge&&i.drawBuffers(J)}function it(U){return x!==U?(i.useProgram(U),x=U,!0):!1}let ct={[As]:i.FUNC_ADD,[jp]:i.FUNC_SUBTRACT,[Qp]:i.FUNC_REVERSE_SUBTRACT};ct[em]=i.MIN,ct[tm]=i.MAX;let ne={[nm]:i.ZERO,[im]:i.ONE,[sm]:i.SRC_COLOR,[Iu]:i.SRC_ALPHA,[hm]:i.SRC_ALPHA_SATURATE,[cm]:i.DST_COLOR,[om]:i.DST_ALPHA,[rm]:i.ONE_MINUS_SRC_COLOR,[Lu]:i.ONE_MINUS_SRC_ALPHA,[lm]:i.ONE_MINUS_DST_COLOR,[am]:i.ONE_MINUS_DST_ALPHA,[um]:i.CONSTANT_COLOR,[fm]:i.ONE_MINUS_CONSTANT_COLOR,[dm]:i.CONSTANT_ALPHA,[pm]:i.ONE_MINUS_CONSTANT_ALPHA};function pe(U,Q,J,ge,he,de,Oe,tt,ae,ke){if(U===ws){m===!0&&(ze(i.BLEND),m=!1);return}if(m===!1&&(Se(i.BLEND),m=!0),U!==Kp){if(U!==p||ke!==A){if((y!==As||E!==As)&&(i.blendEquation(i.FUNC_ADD),y=As,E=As),ke)switch(U){case is:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ki:i.blendFunc(i.ONE,i.ONE);break;case Ru:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:We("WebGLState: Invalid blending: ",U);break}else switch(U){case is:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ki:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ru:We("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Pu:We("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:We("WebGLState: Invalid blending: ",U);break}S=null,v=null,C=null,g=null,b.set(0,0,0),w=0,p=U,A=ke}return}he=he||Q,de=de||J,Oe=Oe||ge,(Q!==y||he!==E)&&(i.blendEquationSeparate(ct[Q],ct[he]),y=Q,E=he),(J!==S||ge!==v||de!==C||Oe!==g)&&(i.blendFuncSeparate(ne[J],ne[ge],ne[de],ne[Oe]),S=J,v=ge,C=de,g=Oe),(tt.equals(b)===!1||ae!==w)&&(i.blendColor(tt.r,tt.g,tt.b,ae),b.copy(tt),w=ae),p=U,A=!1}function ue(U,Q){U.side===fn?ze(i.CULL_FACE):Se(i.CULL_FACE);let J=U.side===sn;Q&&(J=!J),Ce(J),U.blending===is&&U.transparent===!1?pe(ws):pe(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let ge=U.stencilWrite;a.setTest(ge),ge&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Ue(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Se(i.SAMPLE_ALPHA_TO_COVERAGE):ze(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ce(U){I!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),I=U)}function be(U){U!==$p?(Se(i.CULL_FACE),U!==P&&(U===Cu?i.cullFace(i.BACK):U===Jp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ze(i.CULL_FACE),P=U}function Qe(U){U!==M&&(F&&i.lineWidth(U),M=U)}function Ue(U,Q,J){U?(Se(i.POLYGON_OFFSET_FILL),(L!==Q||k!==J)&&(L=Q,k=J,o.getReversed()&&(Q=-Q,J=-J),i.polygonOffset(Q,J))):ze(i.POLYGON_OFFSET_FILL)}function lt(U){U?Se(i.SCISSOR_TEST):ze(i.SCISSOR_TEST)}function ut(U){U===void 0&&(U=i.TEXTURE0+H-1),Z!==U&&(i.activeTexture(U),Z=U)}function _t(U,Q,J){J===void 0&&(Z===null?J=i.TEXTURE0+H-1:J=Z);let ge=ee[J];ge===void 0&&(ge={type:void 0,texture:void 0},ee[J]=ge),(ge.type!==U||ge.texture!==Q)&&(Z!==J&&(i.activeTexture(J),Z=J),i.bindTexture(U,Q||Be[U]),ge.type=U,ge.texture=Q)}function z(){let U=ee[Z];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function Wt(){try{i.compressedTexImage2D(...arguments)}catch(U){We("WebGLState:",U)}}function rt(){try{i.compressedTexImage3D(...arguments)}catch(U){We("WebGLState:",U)}}function Et(){try{i.texSubImage2D(...arguments)}catch(U){We("WebGLState:",U)}}function xe(){try{i.texSubImage3D(...arguments)}catch(U){We("WebGLState:",U)}}function kt(){try{i.compressedTexSubImage2D(...arguments)}catch(U){We("WebGLState:",U)}}function He(){try{i.compressedTexSubImage3D(...arguments)}catch(U){We("WebGLState:",U)}}function qe(){try{i.texStorage2D(...arguments)}catch(U){We("WebGLState:",U)}}function N(){try{i.texStorage3D(...arguments)}catch(U){We("WebGLState:",U)}}function T(){try{i.texImage2D(...arguments)}catch(U){We("WebGLState:",U)}}function W(){try{i.texImage3D(...arguments)}catch(U){We("WebGLState:",U)}}function re(U){return u[U]!==void 0?u[U]:i.getParameter(U)}function te(U,Q){u[U]!==Q&&(i.pixelStorei(U,Q),u[U]=Q)}function fe(U){q.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),q.copy(U))}function ye(U){oe.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),oe.copy(U))}function K(U,Q){let J=l.get(Q);J===void 0&&(J=new WeakMap,l.set(Q,J));let ge=J.get(U);ge===void 0&&(ge=i.getUniformBlockIndex(Q,U.name),i.uniformBlockBinding(Q,ge,ge),J.set(U,ge))}function j(U,Q,J){let he=l.get(Q).get(U);c[he]!==J&&(i.bindBufferBase(i.UNIFORM_BUFFER,he,J),c[he]=J)}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Z=null,ee={},f={},c={},d=new WeakMap,_=[],x=null,m=!1,p=null,y=null,S=null,v=null,E=null,C=null,g=null,b=new Fe(0,0,0),w=0,A=!1,I=null,P=null,M=null,L=null,k=null,q.set(0,0,i.canvas.width,i.canvas.height),oe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Se,disable:ze,bindFramebuffer:Rt,drawBuffers:Ge,useProgram:it,setBlending:pe,setMaterial:ue,setFlipSided:Ce,setCullFace:be,setLineWidth:Qe,setPolygonOffset:Ue,setScissorTest:lt,activeTexture:ut,bindTexture:_t,unbindTexture:z,compressedTexImage2D:Wt,compressedTexImage3D:rt,texImage2D:T,texImage3D:W,pixelStorei:te,getParameter:re,updateUBOMapping:K,uniformBlockBinding:j,texStorage2D:qe,texStorage3D:N,texSubImage2D:Et,texSubImage3D:xe,compressedTexSubImage2D:kt,compressedTexSubImage3D:He,scissor:fe,viewport:ye,reset:me}}function uS(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ce,h=new WeakMap,u=new Set,f,d=new WeakMap,_=new Set,x=new FinalizationRegistry(N=>_.delete(N)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(N,T){return m?new OffscreenCanvas(N,T):yo("canvas")}function y(N,T,W){let re=1,te=qe(N);if((te.width>W||te.height>W)&&(re=W/Math.max(te.width,te.height)),re<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let fe=Math.floor(re*te.width),ye=Math.floor(re*te.height);f===void 0&&(f=p(fe,ye));let K=T?p(fe,ye):f;return K.width=fe,K.height=ye,K.getContext("2d").drawImage(N,0,0,fe,ye),Ve("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+fe+"x"+ye+")."),K}else return"data"in N&&Ve("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),N;return N}function S(N){return N.generateMipmaps}function v(N){i.generateMipmap(N)}function E(N){return N.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?i.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function C(N,T,W,re,te,fe=!1){if(N!==null){if(i[N]!==void 0)return i[N];Ve("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let ye;re&&(ye=e.get("EXT_texture_norm16"),ye||Ve("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let K=T;if(T===i.RED&&(W===i.FLOAT&&(K=i.R32F),W===i.HALF_FLOAT&&(K=i.R16F),W===i.UNSIGNED_BYTE&&(K=i.R8),W===i.UNSIGNED_SHORT&&ye&&(K=ye.R16_EXT),W===i.SHORT&&ye&&(K=ye.R16_SNORM_EXT)),T===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(K=i.R8UI),W===i.UNSIGNED_SHORT&&(K=i.R16UI),W===i.UNSIGNED_INT&&(K=i.R32UI),W===i.BYTE&&(K=i.R8I),W===i.SHORT&&(K=i.R16I),W===i.INT&&(K=i.R32I)),T===i.RG&&(W===i.FLOAT&&(K=i.RG32F),W===i.HALF_FLOAT&&(K=i.RG16F),W===i.UNSIGNED_BYTE&&(K=i.RG8),W===i.UNSIGNED_SHORT&&ye&&(K=ye.RG16_EXT),W===i.SHORT&&ye&&(K=ye.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(K=i.RG8UI),W===i.UNSIGNED_SHORT&&(K=i.RG16UI),W===i.UNSIGNED_INT&&(K=i.RG32UI),W===i.BYTE&&(K=i.RG8I),W===i.SHORT&&(K=i.RG16I),W===i.INT&&(K=i.RG32I)),T===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(K=i.RGB8UI),W===i.UNSIGNED_SHORT&&(K=i.RGB16UI),W===i.UNSIGNED_INT&&(K=i.RGB32UI),W===i.BYTE&&(K=i.RGB8I),W===i.SHORT&&(K=i.RGB16I),W===i.INT&&(K=i.RGB32I)),T===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(K=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(K=i.RGBA16UI),W===i.UNSIGNED_INT&&(K=i.RGBA32UI),W===i.BYTE&&(K=i.RGBA8I),W===i.SHORT&&(K=i.RGBA16I),W===i.INT&&(K=i.RGBA32I)),T===i.RGB&&(W===i.UNSIGNED_SHORT&&ye&&(K=ye.RGB16_EXT),W===i.SHORT&&ye&&(K=ye.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(K=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(K=i.R11F_G11F_B10F)),T===i.RGBA){let j=fe?xo:pt.getTransfer(te);W===i.FLOAT&&(K=i.RGBA32F),W===i.HALF_FLOAT&&(K=i.RGBA16F),W===i.UNSIGNED_BYTE&&(K=j===vt?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&ye&&(K=ye.RGBA16_EXT),W===i.SHORT&&ye&&(K=ye.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(K=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(K=i.RGB5_A1)}return(K===i.R16F||K===i.R32F||K===i.RG16F||K===i.RG32F||K===i.RGBA16F||K===i.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function g(N,T){let W;return N?T===null||T===oi||T===Rs?W=i.DEPTH24_STENCIL8:T===Jn?W=i.DEPTH32F_STENCIL8:T===Pr&&(W=i.DEPTH24_STENCIL8,Ve("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===oi||T===Rs?W=i.DEPTH_COMPONENT24:T===Jn?W=i.DEPTH_COMPONENT32F:T===Pr&&(W=i.DEPTH_COMPONENT16),W}function b(N,T){return S(N)===!0||N.isFramebufferTexture&&N.minFilter!==tn&&N.minFilter!==an?Math.log2(Math.max(T.width,T.height))+1:N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?T.mipmaps.length:1}function w(N){let T=new WeakRef(N);n.get(N).__ref=T,_.add(T),x.register(N,T,T)}function A(N){let T=n.get(N).__ref;T!==void 0&&(_.delete(T),x.unregister(T))}function I(N){M(N.target)}function P(N){L(N.target)}function M(N){N.removeEventListener("dispose",I),A(N),H(N),N.isVideoTexture&&h.delete(N),N.isHTMLTexture&&u.delete(N)}function L(N){N.removeEventListener("dispose",P),A(N),Y(N)}function k(){for(let N of _){let T=N.deref();T!==void 0&&(T.isRenderTarget===!0?L(T):M(T))}_.clear(),u.clear()}function H(N){let T=n.get(N);if(T.__webglInit===void 0)return;let W=N.source,re=d.get(W);if(re){let te=re[T.__cacheKey];te.usedTimes--,te.usedTimes===0&&F(N),Object.keys(re).length===0&&d.delete(W)}n.remove(N)}function F(N){let T=n.get(N);i.deleteTexture(T.__webglTexture);let W=N.source,re=d.get(W);delete re[T.__cacheKey],o.memory.textures--}function Y(N){let T=n.get(N);T.__depthDisposeCallback&&T.__depthDisposeCallback();let W=N.depthTexture;if(W&&W.renderTarget===N&&M(W),N.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(T.__webglFramebuffer[te]))for(let fe=0;fe<T.__webglFramebuffer[te].length;fe++)i.deleteFramebuffer(T.__webglFramebuffer[te][fe]);else i.deleteFramebuffer(T.__webglFramebuffer[te]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[te])}else{if(Array.isArray(T.__webglFramebuffer))for(let te=0;te<T.__webglFramebuffer.length;te++)i.deleteFramebuffer(T.__webglFramebuffer[te]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let te=0;te<T.__webglColorRenderbuffer.length;te++)T.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[te]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let re=N.textures;for(let te=0,fe=re.length;te<fe;te++){let ye=n.get(re[te]);ye.__webglTexture&&(i.deleteTexture(ye.__webglTexture),o.memory.textures--),n.remove(re[te])}n.remove(N)}let G=0;function Z(){G=0}function ee(){return G}function Me(N){G=N}function ie(){let N=G;return N>=s.maxTextures&&Ve("WebGLTextures: Trying to use "+(N+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,N}function q(N){let T=[];return T.push(N.wrapS),T.push(N.wrapT),T.push(N.wrapR||0),T.push(N.magFilter),T.push(N.minFilter),T.push(N.anisotropy),T.push(N.internalFormat),T.push(N.format),T.push(N.type),T.push(N.generateMipmaps),T.push(N.mipmapsAutoUpdate),T.push(N.premultiplyAlpha),T.push(N.flipY),T.push(N.unpackAlignment),T.push(N.colorSpace),T.join()}function oe(N,T){let W=n.get(N);if(N.isVideoTexture&&kt(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&W.__version!==N.version){let re=N.image;if(re===null)Ve("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)Ve("WebGLRenderer: Texture marked for update but image is incomplete");else{ue(W,N,T);return}}else N.isExternalTexture&&(W.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+T)}function Re(N,T){let W=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&W.__version!==N.version){ue(W,N,T);return}else N.isExternalTexture&&(W.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+T)}function Be(N,T){let W=n.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&W.__version!==N.version){ue(W,N,T);return}t.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+T)}function Se(N,T){let W=n.get(N);if(N.version>0&&W.__version!==N.version){Ce(W,N,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+T)}let ze={[fi]:i.REPEAT,[ui]:i.CLAMP_TO_EDGE,[wc]:i.MIRRORED_REPEAT},Rt={[tn]:i.NEAREST,[_m]:i.NEAREST_MIPMAP_NEAREST,[Ko]:i.NEAREST_MIPMAP_LINEAR,[an]:i.LINEAR,[il]:i.LINEAR_MIPMAP_NEAREST,[ri]:i.LINEAR_MIPMAP_LINEAR},Ge={[bm]:i.NEVER,[$u]:i.ALWAYS,[Sm]:i.LESS,[qu]:i.LEQUAL,[Mm]:i.EQUAL,[Yu]:i.GEQUAL,[Tm]:i.GREATER,[Em]:i.NOTEQUAL};function it(N,T){if(T.type===Jn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===an||T.magFilter===il||T.magFilter===Ko||T.magFilter===ri||T.minFilter===an||T.minFilter===il||T.minFilter===Ko||T.minFilter===ri)&&Ve("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(N,i.TEXTURE_WRAP_S,ze[T.wrapS]),i.texParameteri(N,i.TEXTURE_WRAP_T,ze[T.wrapT]),(N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY)&&i.texParameteri(N,i.TEXTURE_WRAP_R,ze[T.wrapR]),i.texParameteri(N,i.TEXTURE_MAG_FILTER,Rt[T.magFilter]),i.texParameteri(N,i.TEXTURE_MIN_FILTER,Rt[T.minFilter]),T.compareFunction&&(i.texParameteri(N,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(N,i.TEXTURE_COMPARE_FUNC,Ge[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===tn||T.minFilter!==Ko&&T.minFilter!==ri||T.type===Jn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");i.texParameterf(N,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function ct(N,T){let W=!1;N.__webglInit===void 0&&(N.__webglInit=!0,T.addEventListener("dispose",I),w(T));let re=T.source,te=d.get(re);te===void 0&&(te={},d.set(re,te));let fe=q(T);if(fe!==N.__cacheKey){te[fe]===void 0&&(te[fe]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,W=!0),te[fe].usedTimes++;let ye=te[N.__cacheKey];ye!==void 0&&(te[N.__cacheKey].usedTimes--,ye.usedTimes===0&&F(T)),N.__cacheKey=fe,N.__webglTexture=te[fe].texture}return W}function ne(N,T,W){return Math.floor(Math.floor(N/W)/T)}function pe(N,T,W,re){let fe=N.updateRanges;if(fe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,W,re,T.data);else{fe.sort((U,Q)=>U.start-Q.start);let ye=0;for(let U=1;U<fe.length;U++){let Q=fe[ye],J=fe[U],ge=Q.start+Q.count,he=ne(J.start,T.width,4),de=ne(Q.start,T.width,4);J.start<=ge+1&&he===de&&ne(J.start+J.count-1,T.width,4)===he?Q.count=Math.max(Q.count,J.start+J.count-Q.start):(++ye,fe[ye]=J)}fe.length=ye+1;let K=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let U=0,Q=fe.length;U<Q;U++){let J=fe[U],ge=Math.floor(J.start/4),he=Math.ceil(J.count/4),de=ge%T.width,Oe=Math.floor(ge/T.width),tt=he,ae=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,Oe),t.texSubImage2D(i.TEXTURE_2D,0,de,Oe,tt,ae,W,re,T.data)}N.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,K),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function ue(N,T,W){let re=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(re=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(re=i.TEXTURE_3D);let te=ct(N,T),fe=T.source;t.bindTexture(re,N.__webglTexture,i.TEXTURE0+W);let ye=n.get(fe);if(fe.version!==ye.__version||te===!0){if(t.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let ae=pt.getPrimaries(pt.workingColorSpace),ke=T.colorSpace===zi?null:pt.getPrimaries(T.colorSpace),et=T.colorSpace===zi||ae===ke?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,et)}t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let j=y(T.image,!1,s.maxTextureSize);j=He(T,j);let me=r.convert(T.format,T.colorSpace),U=r.convert(T.type),Q=C(T.internalFormat,me,U,T.normalized,T.colorSpace,T.isVideoTexture);it(re,T);let J,ge=T.mipmaps,he=T.isVideoTexture!==!0,de=ye.__version===void 0||te===!0,Oe=fe.dataReady,tt=b(T,j);if(T.isDepthTexture)Q=g(T.format===Bi,T.type),de&&(he?t.texStorage2D(i.TEXTURE_2D,1,Q,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,Q,j.width,j.height,0,me,U,null));else if(T.isDataTexture)if(ge.length>0){he&&de&&t.texStorage2D(i.TEXTURE_2D,tt,Q,ge[0].width,ge[0].height);for(let ae=0,ke=ge.length;ae<ke;ae++)J=ge[ae],he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,J.width,J.height,me,U,J.data):t.texImage2D(i.TEXTURE_2D,ae,Q,J.width,J.height,0,me,U,J.data);T.generateMipmaps=!1}else he?(de&&t.texStorage2D(i.TEXTURE_2D,tt,Q,j.width,j.height),Oe&&pe(T,j,me,U)):t.texImage2D(i.TEXTURE_2D,0,Q,j.width,j.height,0,me,U,j.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){he&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,tt,Q,ge[0].width,ge[0].height,j.depth);for(let ae=0,ke=ge.length;ae<ke;ae++)if(J=ge[ae],T.format!==Gn)if(me!==null)if(he){if(Oe)if(T.layerUpdates.size>0){let et=of(J.width,J.height,T.format,T.type);for(let Te of T.layerUpdates){let bt=J.data.subarray(Te*et/J.data.BYTES_PER_ELEMENT,(Te+1)*et/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,Te,J.width,J.height,1,me,bt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,J.width,J.height,j.depth,me,J.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ae,Q,J.width,J.height,j.depth,0,J.data,0,0);else Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else he?Oe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ae,0,0,0,J.width,J.height,j.depth,me,U,J.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ae,Q,J.width,J.height,j.depth,0,me,U,J.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{he&&de&&t.texStorage2D(i.TEXTURE_2D,tt,Q,ge[0].width,ge[0].height);for(let ae=0,ke=ge.length;ae<ke;ae++)J=ge[ae],T.format!==Gn?me!==null?he?Oe&&t.compressedTexSubImage2D(i.TEXTURE_2D,ae,0,0,J.width,J.height,me,J.data):t.compressedTexImage2D(i.TEXTURE_2D,ae,Q,J.width,J.height,0,J.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,J.width,J.height,me,U,J.data):t.texImage2D(i.TEXTURE_2D,ae,Q,J.width,J.height,0,me,U,J.data)}else if(T.isDataArrayTexture)if(he){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,tt,Q,j.width,j.height,j.depth),Oe)if(T.layerUpdates.size>0){let ae=of(j.width,j.height,T.format,T.type);for(let ke of T.layerUpdates){let et=j.data.subarray(ke*ae/j.data.BYTES_PER_ELEMENT,(ke+1)*ae/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ke,j.width,j.height,1,me,U,et)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,me,U,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Q,j.width,j.height,j.depth,0,me,U,j.data);else if(T.isData3DTexture)he?(de&&t.texStorage3D(i.TEXTURE_3D,tt,Q,j.width,j.height,j.depth),Oe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,me,U,j.data)):t.texImage3D(i.TEXTURE_3D,0,Q,j.width,j.height,j.depth,0,me,U,j.data);else if(T.isFramebufferTexture){if(de)if(he)t.texStorage2D(i.TEXTURE_2D,tt,Q,j.width,j.height);else{let ae=j.width,ke=j.height;for(let et=0;et<tt;et++)t.texImage2D(i.TEXTURE_2D,et,Q,ae,ke,0,me,U,null),ae>>=1,ke>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in i){let ae=i.canvas;if(ae.hasAttribute("layoutsubtree")||ae.setAttribute("layoutsubtree","true"),j.parentNode!==ae){ae.appendChild(j),u.add(T),ae.onpaint=ke=>{let et=ke.changedElements;for(let Te of u)et.includes(Te.image)&&(Te.needsUpdate=!0)},ae.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,j);else{let et=i.RGBA,Te=i.RGBA,bt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,et,Te,bt,j)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ge.length>0){if(he&&de){let ae=qe(ge[0]);t.texStorage2D(i.TEXTURE_2D,tt,Q,ae.width,ae.height)}for(let ae=0,ke=ge.length;ae<ke;ae++)J=ge[ae],he?Oe&&t.texSubImage2D(i.TEXTURE_2D,ae,0,0,me,U,J):t.texImage2D(i.TEXTURE_2D,ae,Q,me,U,J);T.generateMipmaps=!1}else if(he){if(de){let ae=qe(j);t.texStorage2D(i.TEXTURE_2D,tt,Q,ae.width,ae.height)}Oe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,U,j)}else t.texImage2D(i.TEXTURE_2D,0,Q,me,U,j);S(T)&&T.mipmapsAutoUpdate===!0&&v(re),ye.__version=fe.version,T.onUpdate&&T.onUpdate(T)}N.__version=T.version}function Ce(N,T,W){if(T.image.length!==6)return;let re=ct(N,T),te=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,N.__webglTexture,i.TEXTURE0+W);let fe=n.get(te);if(te.version!==fe.__version||re===!0){t.activeTexture(i.TEXTURE0+W);let ye=pt.getPrimaries(pt.workingColorSpace),K=T.colorSpace===zi?null:pt.getPrimaries(T.colorSpace),j=T.colorSpace===zi||ye===K?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let me=T.isCompressedTexture||T.image[0].isCompressedTexture,U=T.image[0]&&T.image[0].isDataTexture,Q=[];for(let Te=0;Te<6;Te++)!me&&!U?Q[Te]=y(T.image[Te],!0,s.maxCubemapSize):Q[Te]=U?T.image[Te].image:T.image[Te],Q[Te]=He(T,Q[Te]);let J=Q[0],ge=r.convert(T.format,T.colorSpace),he=r.convert(T.type),de=C(T.internalFormat,ge,he,T.normalized,T.colorSpace),Oe=T.isVideoTexture!==!0,tt=fe.__version===void 0||re===!0,ae=te.dataReady,ke=b(T,J);it(i.TEXTURE_CUBE_MAP,T);let et;if(T.isDepthTexture){if(de=g(T.format===Bi,T.type),tt)if(Oe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,de,J.width,J.height);else for(let Te=0;Te<6;Te++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,de,J.width,J.height,0,ge,he,null)}else if(me){Oe&&tt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ke,de,J.width,J.height);for(let Te=0;Te<6;Te++){et=Q[Te].mipmaps;for(let bt=0;bt<et.length;bt++){let jt=et[bt];T.format!==Gn?ge!==null?Oe?ae&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt,0,0,jt.width,jt.height,ge,jt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt,de,jt.width,jt.height,0,jt.data):Ve("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Oe?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt,0,0,jt.width,jt.height,ge,he,jt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt,de,jt.width,jt.height,0,ge,he,jt.data)}}}else{if(et=T.mipmaps,Oe&&tt){et.length>0&&ke++;let Te=qe(Q[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ke,de,Te.width,Te.height)}for(let Te=0;Te<6;Te++)if(U){Oe?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,Q[Te].width,Q[Te].height,ge,he,Q[Te].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,de,Q[Te].width,Q[Te].height,0,ge,he,Q[Te].data);for(let bt=0;bt<et.length;bt++){let Vi=et[bt].image[Te].image;Oe?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt+1,0,0,Vi.width,Vi.height,ge,he,Vi.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt+1,de,Vi.width,Vi.height,0,ge,he,Vi.data)}}else{Oe?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,0,0,ge,he,Q[Te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0,de,ge,he,Q[Te]);for(let bt=0;bt<et.length;bt++){let jt=et[bt];Oe?ae&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt+1,0,0,ge,he,jt.image[Te]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,bt+1,de,ge,he,jt.image[Te])}}}S(T)&&T.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),fe.__version=te.version,T.onUpdate&&T.onUpdate(T)}N.__version=T.version}function be(N,T,W,re,te,fe){let ye=r.convert(W.format,W.colorSpace),K=r.convert(W.type),j=C(W.internalFormat,ye,K,W.normalized,W.colorSpace),me=n.get(T),U=n.get(W);if(U.__renderTarget=T,!me.__hasExternalTextures){let Q=Math.max(1,T.width>>fe),J=Math.max(1,T.height>>fe);te===i.TEXTURE_3D||te===i.TEXTURE_2D_ARRAY?t.texImage3D(te,fe,j,Q,J,T.depth,0,ye,K,null):t.texImage2D(te,fe,j,Q,J,0,ye,K,null)}t.bindFramebuffer(i.FRAMEBUFFER,N),xe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,te,U.__webglTexture,0,Et(T)):(te===i.TEXTURE_2D||te>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,re,te,U.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Qe(N,T,W){if(i.bindRenderbuffer(i.RENDERBUFFER,N),T.depthBuffer){let re=T.depthTexture,te=re&&re.isDepthTexture?re.type:null,fe=g(T.stencilBuffer,te),ye=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;xe(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Et(T),fe,T.width,T.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Et(T),fe,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,fe,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ye,i.RENDERBUFFER,N)}else{let re=T.textures;for(let te=0;te<re.length;te++){let fe=re[te],ye=r.convert(fe.format,fe.colorSpace),K=r.convert(fe.type),j=C(fe.internalFormat,ye,K,fe.normalized,fe.colorSpace);xe(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Et(T),j,T.width,T.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,Et(T),j,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,j,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ue(N,T,W){let re=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,N),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=n.get(T.depthTexture);te.__renderTarget=T;let fe=re?T.depthTexture.image[0]:T.depthTexture.image;(!te.__webglTexture||fe.width!==T.width||fe.height!==T.height)&&(fe.width=T.width,fe.height=T.height,T.depthTexture.needsUpdate=!0),re?Se(T.depthTexture,0):oe(T.depthTexture,0);let ye=te.__webglTexture,K=Et(T),j=re?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,me=T.depthTexture.format===Bi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===Ui)xe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ye,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ye,0);else if(T.depthTexture.format===Bi)xe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,j,ye,0,K):i.framebufferTexture2D(i.FRAMEBUFFER,me,j,ye,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function lt(N){let T=n.get(N),W=N.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==N.depthTexture){let re=N.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),re){let te=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,re.removeEventListener("dispose",te)};re.addEventListener("dispose",te),T.__depthDisposeCallback=te}T.__boundDepthTexture=re}if(N.depthTexture&&!T.__autoAllocateDepthBuffer)if(W)for(let re=0;re<6;re++)Ue(T.__webglFramebuffer[re],N,re);else N.texture.mipmaps.length>0?Ue(T.__webglFramebuffer[0],N,0):Ue(T.__webglFramebuffer,N,0);else if(W){T.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[re]),T.__webglDepthbuffer[re]===void 0)T.__webglDepthbuffer[re]=i.createRenderbuffer(),Qe(T.__webglDepthbuffer[re],N,!1);else{let te=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=T.__webglDepthbuffer[re];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,fe)}}else if(N.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),Qe(T.__webglDepthbuffer,N,!1);else{let te=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,fe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(N,T,W){let re=n.get(N);T!==void 0&&be(re.__webglFramebuffer,N,N.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&lt(N)}function _t(N){let T=N.texture,W=n.get(N),re=n.get(T);N.addEventListener("dispose",P),w(N);let te=N.textures,fe=N.isWebGLCubeRenderTarget===!0,ye=te.length>1;if(ye||(re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture()),re.__version=T.version,o.memory.textures++),fe){W.__webglFramebuffer=[];for(let K=0;K<6;K++)if(T.mipmaps.length>0){W.__webglFramebuffer[K]=[];for(let j=0;j<T.mipmaps.length;j++)W.__webglFramebuffer[K][j]=i.createFramebuffer()}else W.__webglFramebuffer[K]=i.createFramebuffer()}else{if(T.mipmaps.length>0){W.__webglFramebuffer=[];for(let K=0;K<T.mipmaps.length;K++)W.__webglFramebuffer[K]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(ye)for(let K=0,j=te.length;K<j;K++){let me=n.get(te[K]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),o.memory.textures++)}if(N.samples>0&&xe(N)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let K=0;K<te.length;K++){let j=te[K];W.__webglColorRenderbuffer[K]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[K]);let me=r.convert(j.format,j.colorSpace),U=r.convert(j.type),Q=C(j.internalFormat,me,U,j.normalized,j.colorSpace,N.isXRRenderTarget===!0),J=Et(N);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,Q,N.width,N.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+K,i.RENDERBUFFER,W.__webglColorRenderbuffer[K])}i.bindRenderbuffer(i.RENDERBUFFER,null),N.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),Qe(W.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,re.__webglTexture),it(i.TEXTURE_CUBE_MAP,T);for(let K=0;K<6;K++)if(T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)be(W.__webglFramebuffer[K][j],N,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,j);else be(W.__webglFramebuffer[K],N,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0);S(T)?v(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(ye){for(let K=0,j=te.length;K<j;K++){let me=te[K],U=n.get(me),Q=i.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Q=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Q,U.__webglTexture),it(Q,me),be(W.__webglFramebuffer,N,me,i.COLOR_ATTACHMENT0+K,Q,0),S(me)&&v(Q)}t.unbindTexture()}else{let K=i.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(K=N.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(K,re.__webglTexture),it(K,T),T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)be(W.__webglFramebuffer[j],N,T,i.COLOR_ATTACHMENT0,K,j);else be(W.__webglFramebuffer,N,T,i.COLOR_ATTACHMENT0,K,0);S(T)?v(K):T.mipmaps.length>0&&i.texParameteri(K,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}N.depthBuffer&&lt(N)}function z(N){let T=N.textures;for(let W=0,re=T.length;W<re;W++){let te=T[W];if(S(te)&&te.mipmapsAutoUpdate===!0){let fe=E(N),ye=n.get(te).__webglTexture;t.bindTexture(fe,ye),v(fe),t.unbindTexture()}}}let Wt=[];function rt(N){if(N.samples>0){if(xe(N)===!1){let T=N.textures,W=N.width,re=N.height,te=i.COLOR_BUFFER_BIT,fe=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=n.get(N),K=T.length>1;if(K)for(let me=0;me<T.length;me++)t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ye.__webglMultisampledFramebuffer),N.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglFramebuffer);for(let me=0;me<T.length;me++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(te|=i.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(te|=i.STENCIL_BUFFER_BIT)),K){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);let U=n.get(T[me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,U,0)}i.blitFramebuffer(0,0,W,re,0,0,W,re,te,i.NEAREST),c===!0&&(Wt.length=0,Wt.push(i.COLOR_ATTACHMENT0+me),N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&Wt.push(fe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Wt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),K)for(let me=0;me<T.length;me++){t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,ye.__webglColorRenderbuffer[me]);let U=n.get(T[me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ye.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,U,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ye.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.storeMultisampledDepthBuffer===!1&&c){let T=N.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Et(N){return Math.min(s.maxSamples,N.samples)}function xe(N){let T=n.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function kt(N){let T=o.render.frame;h.get(N)!==T&&(h.set(N,T),N.update())}function He(N,T){let W=N.colorSpace,re=N.format,te=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||W!==_o&&W!==zi&&(pt.getTransfer(W)===vt?(re!==Gn||te!==Dn)&&Ve("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):We("WebGLTextures: Unsupported texture color space:",W)),T}function qe(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(l.width=N.naturalWidth||N.width,l.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(l.width=N.displayWidth,l.height=N.displayHeight):(l.width=N.width,l.height=N.height),l}this.allocateTextureUnit=ie,this.resetTextureUnits=Z,this.getTextureUnits=ee,this.setTextureUnits=Me,this.setTexture2D=oe,this.setTexture2DArray=Re,this.setTexture3D=Be,this.setTextureCube=Se,this.rebindTextures=ut,this.setupRenderTarget=_t,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=rt,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=be,this.useMultisampledRTT=xe,this.dispose=k}function fS(i,e){function t(n,s=zi){let r,o=pt.getTransfer(s);if(n===Dn)return i.UNSIGNED_BYTE;if(n===rl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ol)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Gu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Vu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===zu)return i.BYTE;if(n===Hu)return i.SHORT;if(n===Pr)return i.UNSIGNED_SHORT;if(n===sl)return i.INT;if(n===oi)return i.UNSIGNED_INT;if(n===Jn)return i.FLOAT;if(n===ai)return i.HALF_FLOAT;if(n===Wu)return i.ALPHA;if(n===Xu)return i.RGB;if(n===Gn)return i.RGBA;if(n===Ui)return i.DEPTH_COMPONENT;if(n===Bi)return i.DEPTH_STENCIL;if(n===al)return i.RED;if(n===cl)return i.RED_INTEGER;if(n===ss)return i.RG;if(n===ll)return i.RG_INTEGER;if(n===hl)return i.RGBA_INTEGER;if(n===jo||n===Qo||n===ea||n===ta)if(o===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===jo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ea)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ta)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===jo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Qo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ea)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ta)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ul||n===fl||n===dl||n===pl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ul)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===fl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===dl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===pl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ml||n===gl||n===_l||n===xl||n===yl||n===na||n===vl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ml||n===gl)return o===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_l)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===xl)return r.COMPRESSED_R11_EAC;if(n===yl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===na)return r.COMPRESSED_RG11_EAC;if(n===vl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===bl||n===Sl||n===Ml||n===Tl||n===El||n===wl||n===Al||n===Cl||n===Rl||n===Pl||n===Il||n===Ll||n===Dl||n===Nl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Sl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ml)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Tl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===El)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===wl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Al)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Cl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Rl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Pl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Il)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ll)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Dl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Nl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ul||n===Ol||n===Fl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ul)return o===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ol)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Fl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kl||n===Bl||n===ia||n===zl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===kl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Bl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ia)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===zl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Rs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var dS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,pS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,vf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Po(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new un({vertexShader:dS,fragmentShader:pS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ae(new zt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},bf=class extends di{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,_=null,x=typeof XRWebGLBinding<"u",m=new vf,p={},y=t.getContextAttributes(),S=null,v=null,E=[],C=[],g=new ce,b=null,w=null,A=new An;A.viewport=new Lt;let I=new An;I.viewport=new Lt;let P=[A,I],M=new Qc,L=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let oe=E[q];return oe===void 0&&(oe=new _r,E[q]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(q){let oe=E[q];return oe===void 0&&(oe=new _r,E[q]=oe),oe.getGripSpace()},this.getHand=function(q){let oe=E[q];return oe===void 0&&(oe=new _r,E[q]=oe),oe.getHandSpace()};function H(q){let oe=C.indexOf(q.inputSource);if(oe===-1)return;let Re=E[oe];Re!==void 0&&(Re.update(q.inputSource,q.frame,l||o),Re.dispatchEvent({type:q.type,data:q.inputSource}))}function F(){s.removeEventListener("select",H),s.removeEventListener("selectstart",H),s.removeEventListener("selectend",H),s.removeEventListener("squeeze",H),s.removeEventListener("squeezestart",H),s.removeEventListener("squeezeend",H),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",Y);for(let q=0;q<E.length;q++){let oe=C[q];oe!==null&&(C[q]=null,E[q].disconnect(oe))}L=null,k=null,m.reset();for(let q in p)delete p[q];if(e.setRenderTarget(S),d=null,f=null,u=null,s=null,v=null,ie.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(g.width,g.height,!1),w!==null){let q=w.camera;q.fov=w.fov,q.zoom=w.zoom,q.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Ve("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&Ve("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",H),s.addEventListener("selectstart",H),s.addEventListener("selectend",H),s.addEventListener("squeeze",H),s.addEventListener("squeezestart",H),s.addEventListener("squeezeend",H),s.addEventListener("end",F),s.addEventListener("inputsourceschange",Y),y.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(g),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Re=null,Be=null,Se=null;y.depth&&(Se=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Re=y.stencil?Bi:Ui,Be=y.stencil?Rs:oi);let ze={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(ze),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new Bn(f.textureWidth,f.textureHeight,{format:Gn,type:Dn,depthTexture:new Fi(f.textureWidth,f.textureHeight,Be,void 0,void 0,void 0,void 0,void 0,void 0,Re),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Re={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Re),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Bn(d.framebufferWidth,d.framebufferHeight,{format:Gn,type:Dn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ie.setContext(s),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Y(q){for(let oe=0;oe<q.removed.length;oe++){let Re=q.removed[oe],Be=C.indexOf(Re);Be>=0&&(C[Be]=null,E[Be].disconnect(Re))}for(let oe=0;oe<q.added.length;oe++){let Re=q.added[oe],Be=C.indexOf(Re);if(Be===-1){for(let ze=0;ze<E.length;ze++)if(ze>=C.length){C.push(Re),Be=ze;break}else if(C[ze]===null){C[ze]=Re,Be=ze;break}if(Be===-1)break}let Se=E[Be];Se&&Se.connect(Re)}}function G(q,oe){oe===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(oe.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let oe=q.near,Re=q.far;m.texture!==null&&(m.depthNear>0&&(oe=m.depthNear),m.depthFar>0&&(Re=m.depthFar)),M.near=I.near=A.near=oe,M.far=I.far=A.far=Re,(L!==M.near||k!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),L=M.near,k=M.far),M.layers.mask=q.layers.mask|6,A.layers.mask=M.layers.mask&-5,I.layers.mask=M.layers.mask&-3;let Be=q.parent,Se=M.cameras;G(M,Be);for(let ze=0;ze<Se.length;ze++)G(Se[ze],Be);M.projectionMatrix.copy(A.projectionMatrix),M.projectionMatrixInverse.copy(A.projectionMatrixInverse),w===null&&q.isPerspectiveCamera&&(w={camera:q,fov:q.fov,zoom:q.zoom}),Z(q,M,Be)};function Z(q,oe,Re){Re===null?q.matrix.copy(oe.matrixWorld):(q.matrix.copy(Re.matrixWorld),q.matrix.invert(),q.matrix.multiply(oe.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(oe.projectionMatrix),q.projectionMatrixInverse.copy(oe.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=mr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(q){c=q,f!==null&&(f.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(M)},this.getCameraTexture=function(q){return p[q]};let ee=null;function Me(q,oe){if(h=oe.getViewerPose(l||o),_=oe,h!==null){let Re=h.views;d!==null&&(e.setRenderTargetFramebuffer(v,d.framebuffer),e.setRenderTarget(v));let Be=!1;Re.length!==M.cameras.length&&(M.cameras.length=0,Be=!0);for(let Ge=0;Ge<Re.length;Ge++){let it=Re[Ge],ct=null;if(d!==null)ct=d.getViewport(it);else{let pe=u.getViewSubImage(f,it);ct=pe.viewport,Ge===0&&(e.setRenderTargetTextures(v,pe.colorTexture,pe.depthStencilTexture),e.setRenderTarget(v))}let ne=P[Ge];ne===void 0&&(ne=new An,ne.layers.enable(Ge),ne.viewport=new Lt,P[Ge]=ne),ne.matrix.fromArray(it.transform.matrix),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.projectionMatrix.fromArray(it.projectionMatrix),ne.projectionMatrixInverse.copy(ne.projectionMatrix).invert(),ne.viewport.set(ct.x,ct.y,ct.width,ct.height),Ge===0&&(M.matrix.copy(ne.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),Be===!0&&M.cameras.push(ne)}let Se=s.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Ge=u.getDepthInformation(Re[0]);Ge&&Ge.isValid&&Ge.texture&&m.init(Ge,s.renderState)}if(Se&&Se.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let Ge=0;Ge<Re.length;Ge++){let it=Re[Ge].camera;if(it){let ct=p[it];ct||(ct=new Po,p[it]=ct);let ne=u.getCameraImage(it);ct.sourceTexture=ne}}}}for(let Re=0;Re<E.length;Re++){let Be=C[Re],Se=E[Re];Be!==null&&Se!==void 0&&Se.update(Be,oe,l||o)}ee&&ee(q,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),_=null}let ie=new o0;ie.setAnimationLoop(Me),this.setAnimationLoop=function(q){ee=q},this.dispose=function(){}}},mS=new at,g0=new Je;g0.set(-1,0,0,0,1,0,0,0,1);function gS(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,nf(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,S,v){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),_(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,y,S):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===sn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===sn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let y=e.get(p),S=y.envMap,v=y.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(mS.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(g0),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,y,S){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=S*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,y){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===sn&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function _S(i,e,t,n){let s={},r={};function o(y,S){let v=S.program;n.uniformBlockBinding(y,v,s[y.id])}function a(y,S){let v=s[y.id];v===void 0&&(_(y),v=c(y),s[y.id]=v,y.addEventListener("dispose",m));let E=S.program;n.updateUBOMapping(y,E);let C=e.render.frame;r[y.id]!==C&&(l(y),r[y.id]=C)}function c(y){let S=i.createBuffer(),v=y.__size,E=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,v,E),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function l(y){let S=s[y.id],v=y.uniforms,E=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let C=0,g=v.length;C<g;C++){let b=v[C];if(Array.isArray(b))for(let w=0,A=b.length;w<A;w++)h(b[w],C,w,E);else h(b,C,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,S,v,E){if(f(y,S,v,E)===!0){let C=y.__offset,g=y.value;if(Array.isArray(g)){let b=0;for(let w=0;w<g.length;w++){let A=g[w],I=x(A,!0);u(A,y.__data,b),b+=I.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,C,y.__data)}}function u(y,S,v){typeof y=="number"||typeof y=="boolean"?S[v]=y:y.isMatrix3?(S[v]=y.elements[0],S[v+1]=y.elements[1],S[v+2]=y.elements[2],S[v+3]=0,S[v+4]=y.elements[3],S[v+5]=y.elements[4],S[v+6]=y.elements[5],S[v+7]=0,S[v+8]=y.elements[6],S[v+9]=y.elements[7],S[v+10]=y.elements[8],S[v+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-v),v):y.toArray(S,v)}function f(y,S,v,E){let C=y.value,g=S+"_"+v;if(Array.isArray(C)){E[g]===void 0&&(E[g]=[]);let b=E[g],w=!1;for(let A=0;A<C.length;A++)d(C[A],b,A)===!0&&(w=!0);return w}return d(C,E,g)}function d(y,S,v){if(S[v]===void 0)return typeof y=="number"||typeof y=="boolean"?S[v]=y:ArrayBuffer.isView(y)?S[v]=y.slice():S[v]=y.clone(),!0;{let E=S[v];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return S[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function _(y){let S=y.uniforms,v=0,E=16;for(let g=0,b=S.length;g<b;g++){let w=Array.isArray(S[g])?S[g]:[S[g]];for(let A=0,I=w.length;A<I;A++){let P=w[A],M=Array.isArray(P.value)?P.value:[P.value],L=Array.isArray(S[g])||Array.isArray(P.value),k=v;for(let F=0,Y=M.length;F<Y;F++){let G=M[F],Z=x(G,L),ee=v%E,Me=ee%Z.boundary,ie=ee+Me;v+=Me,ie!==0&&E-ie<Z.storage&&(v+=E-ie),F===0&&(k=v),v+=Z.storage}let H=P.type==="int"?Int32Array:P.type==="uint"?Uint32Array:Float32Array;P.__data=new H((v-k)/Float32Array.BYTES_PER_ELEMENT),P.__offset=k}}let C=v%E;return C>0&&(v+=E-C),y.__size=v,y.__cache={},this}function x(y,S){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?Ve("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):Ve("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(y){let S=y.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:o,update:a,dispose:p}}var xS=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),yi=null;function yS(){return yi===null&&(yi=new Ms(xS,16,16,ss,ai),yi.name="DFG_LUT",yi.minFilter=an,yi.magFilter=an,yi.wrapS=ui,yi.wrapT=ui,yi.generateMipmaps=!1,yi.needsUpdate=!0),yi}var Xl=class{constructor(e={}){let{canvas:t=wm(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Dn}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=o;let x=d,m=new Set([hl,ll,cl]),p=new Set([Dn,oi,Pr,Rs,rl,ol]),y=new Uint32Array(4),S=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},E=null,C=null,g=[],b=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=_i,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,I=!1,P=null,M=null,L=null,k=null;this._outputColorSpace=It;let H=0,F=0,Y=null,G=-1,Z=null,ee=new Lt,Me=new Lt,ie=null,q=new Fe(0),oe=0,Re=t.width,Be=t.height,Se=1,ze=null,Rt=null,Ge=new Lt(0,0,Re,Be),it=new Lt(0,0,Re,Be),ct=!1,ne=new Ki,pe=new Ic,ue=!1,Ce=!1,be=new at,Qe=new O,Ue=new Lt,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ut=!1;function _t(){return Y===null?Se:1}let z=n;function Wt(R,B){return t.getContext(R,B)}let rt,Et,xe,kt,He,qe,N,T,W,re,te,fe,ye,K,j,me,U,Q,J,ge,he,de,Oe;try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",ke,!1),t.addEventListener("webglcontextrestored",et,!1),t.addEventListener("webglcontextcreationerror",Te,!1),z===null){let B="webgl2";if(z=Wt(B,R),z===null)throw Wt(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}tt()}catch(R){throw t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",et,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),We("WebGLRenderer: "+R.message),R}function tt(){rt=new P1(z),rt.init(),he=new fS(z,rt),Et=new y1(z,rt,e,he),xe=new hS(z,rt),Et.reversedDepthBuffer&&f&&xe.buffers.depth.setReversed(!0),M=z.createFramebuffer(),L=z.createFramebuffer(),k=z.createFramebuffer(),kt=new D1(z),He=new Zb,qe=new uS(z,rt,xe,He,Et,he,kt),N=new R1(A),T=new Ux(z),de=new _1(z,T),W=new I1(z,T,kt,de),re=new U1(z,W,T,de,kt),Q=new N1(z,Et,qe),j=new v1(He),te=new Jb(A,N,rt,Et,de,j),fe=new gS(A,He),ye=new jb,K=new sS(rt),U=new g1(A,N,xe,re,_,c),me=new lS(A,re,Et),Oe=new _S(z,kt,Et,xe),J=new x1(z,rt,kt),ge=new L1(z,rt,kt),kt.programs=te.programs,A.capabilities=Et,A.extensions=rt,A.properties=He,A.renderLists=ye,A.shadowMap=me,A.state=xe,A.info=kt}x!==Dn&&(w=new F1(x,t.width,t.height,a,s,r));let ae=new bf(A,z);this.xr=ae,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let R=rt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=rt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Se},this.setPixelRatio=function(R){R!==void 0&&(Se=R,this.setSize(Re,Be,!1))},this.getSize=function(R){return R.set(Re,Be)},this.setSize=function(R,B,$=!0){if(ae.isPresenting){Ve("WebGLRenderer: Can't change size while VR device is presenting.");return}Re=R,Be=B,t.width=Math.floor(R*Se),t.height=Math.floor(B*Se),$===!0&&(t.style.width=R+"px",t.style.height=B+"px"),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,R,B)},this.getDrawingBufferSize=function(R){return R.set(Re*Se,Be*Se).floor()},this.setDrawingBufferSize=function(R,B,$){Re=R,Be=B,Se=$,t.width=Math.floor(R*$),t.height=Math.floor(B*$),this.setViewport(0,0,R,B)},this.setEffects=function(R){if(x===Dn){We("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let B=0;B<R.length;B++)if(R[B].isOutputPass===!0){Ve("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(ee)},this.getViewport=function(R){return R.copy(Ge)},this.setViewport=function(R,B,$,V){R.isVector4?Ge.set(R.x,R.y,R.z,R.w):Ge.set(R,B,$,V),xe.viewport(ee.copy(Ge).multiplyScalar(_t()).round())},this.getScissor=function(R){return R.copy(it)},this.setScissor=function(R,B,$,V){R.isVector4?it.set(R.x,R.y,R.z,R.w):it.set(R,B,$,V),xe.scissor(Me.copy(it).multiplyScalar(_t()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(R){xe.setScissorTest(ct=R)},this.setOpaqueSort=function(R){ze=R},this.setTransparentSort=function(R){Rt=R},this.getClearColor=function(R){return R.copy(U.getClearColor())},this.setClearColor=function(){U.setClearColor(...arguments)},this.getClearAlpha=function(){return U.getClearAlpha()},this.setClearAlpha=function(){U.setClearAlpha(...arguments)},this.clear=function(R=!0,B=!0,$=!0){let V=0;if(R){let X=!1;if(Y!==null){let ve=Y.texture.format;X=m.has(ve)}if(X){let ve=Y.texture.type,Pe=p.has(ve),_e=U.getClearColor(),we=U.getClearAlpha(),Ne=_e.r,Ke=_e.g,ft=_e.b;Pe?(y[0]=Ne,y[1]=Ke,y[2]=ft,y[3]=we,z.clearBufferuiv(z.COLOR,0,y)):(S[0]=Ne,S[1]=Ke,S[2]=ft,S[3]=we,z.clearBufferiv(z.COLOR,0,S))}else V|=z.COLOR_BUFFER_BIT}B&&(V|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(V|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V!==0&&z.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),P=R},this.dispose=function(){t.removeEventListener("webglcontextlost",ke,!1),t.removeEventListener("webglcontextrestored",et,!1),t.removeEventListener("webglcontextcreationerror",Te,!1),U.dispose(),ye.dispose(),K.dispose(),qe.dispose(),He.dispose(),N.dispose(),re.dispose(),W.dispose(),de.dispose(),Oe.dispose(),te.dispose(),ae.dispose(),ae.removeEventListener("sessionstart",ep),ae.removeEventListener("sessionend",tp),ps.stop()};function ke(R){R.preventDefault(),vo("WebGLRenderer: Context Lost."),I=!0}function et(){vo("WebGLRenderer: Context Restored."),I=!1;let R=kt.autoReset,B=me.enabled,$=me.autoUpdate,V=me.needsUpdate,X=me.type;tt(),kt.autoReset=R,me.enabled=B,me.autoUpdate=$,me.needsUpdate=V,me.type=X}function Te(R){We("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function bt(R){let B=R.target;B.removeEventListener("dispose",bt),jt(B)}function jt(R){Vi(R),He.remove(R)}function Vi(R){let B=He.get(R).programs;B!==void 0&&(B.forEach(function($){te.releaseProgram($)}),R.isShaderMaterial&&te.releaseShaderCache(R))}this.renderBufferDirect=function(R,B,$,V,X,ve){B===null&&(B=lt);let Pe=X.isMesh&&X.matrixWorld.determinantAffine()<0,_e=jg(R,B,$,V,X);xe.setMaterial(V,Pe);let we=$.index,Ne=1;if(V.wireframe===!0){if(we=W.getWireframeAttribute($),we===void 0)return;Ne=2}let Ke=$.drawRange,ft=$.attributes.position,Ie=Ke.start*Ne,dt=(Ke.start+Ke.count)*Ne;ve!==null&&(Ie=Math.max(Ie,ve.start*Ne),dt=Math.min(dt,(ve.start+ve.count)*Ne)),we!==null?(Ie=Math.max(Ie,0),dt=Math.min(dt,we.count)):ft!=null&&(Ie=Math.max(Ie,0),dt=Math.min(dt,ft.count));let Xt=dt-Ie;if(Xt<0||Xt===1/0)return;de.setup(X,V,_e,$,we);let At,wt=J;if(we!==null&&(At=T.get(we),wt=ge,wt.setIndex(At)),X.isMesh)V.wireframe===!0?(xe.setLineWidth(V.wireframeLinewidth*_t()),wt.setMode(z.LINES)):wt.setMode(z.TRIANGLES);else if(X.isLine){let dn=V.linewidth;dn===void 0&&(dn=1),xe.setLineWidth(dn*_t()),X.isLineSegments?wt.setMode(z.LINES):X.isLineLoop?wt.setMode(z.LINE_LOOP):wt.setMode(z.LINE_STRIP)}else X.isPoints?wt.setMode(z.POINTS):X.isSprite&&wt.setMode(z.TRIANGLES);if(X.isBatchedMesh)if(rt.get("WEBGL_multi_draw"))wt.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let dn=X._multiDrawStarts,Le=X._multiDrawCounts,En=X._multiDrawCount,xt=we?T.get(we).bytesPerElement:1,ms=He.get(V).currentProgram.getUniforms();for(let pn=0;pn<En;pn++)ms.setValue(z,"_gl_DrawID",pn),wt.render(dn[pn]/xt,Le[pn])}else if(X.isInstancedMesh)wt.renderInstances(Ie,Xt,X.count);else if($.isInstancedBufferGeometry){let dn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Le=Math.min($.instanceCount,dn);wt.renderInstances(Ie,Xt,Le)}else wt.render(Ie,Xt)};function Qd(R,B,$,V){P!==null&&R.isNodeMaterial&&P.setObject(V,R),ue===!0&&j.setState(R,$,!1),R.transparent===!0&&R.side===fn&&R.forceSinglePass===!1?(R.side=sn,R.needsUpdate=!0,jr(R,B,V),R.side=ns,R.needsUpdate=!0,jr(R,B,V),R.side=fn):jr(R,B,V)}this.compile=function(R,B,$=null){$===null&&($=R),P!==null&&P.renderStart(R,B,$),C=K.get($),C.init(B),b.push(C),$.traverseVisible(function(X){X.isLight&&X.layers.test(B.layers)&&(C.pushLight(X),X.castShadow&&C.pushShadow(X))}),R!==$&&R.traverseVisible(function(X){X.isLight&&X.layers.test(B.layers)&&(C.pushLight(X),X.castShadow&&C.pushShadow(X))}),C.setupLights(),P!==null&&P.updateLights(C.state.lightsArray),Ce=this.localClippingEnabled,ue=j.init(this.clippingPlanes,Ce),ue===!0&&j.setGlobalState(this.clippingPlanes,B),P!==null&&me.render(C.state.shadowsArray,$,B);let V=new Set;return R.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let ve=X.material;if(ve)if(Array.isArray(ve))for(let Pe=0;Pe<ve.length;Pe++){let _e=ve[Pe];Qd(_e,$,B,X),V.add(_e)}else Qd(ve,$,B,X),V.add(ve)}),C=b.pop(),P!==null&&P.renderEnd(),V},this.compileAsync=function(R,B,$=null){let V=this.compile(R,B,$);return new Promise(X=>{function ve(){if(V.forEach(function(Pe){let we=He.get(Pe).currentProgram;(we===void 0||we.isReady())&&V.delete(Pe)}),V.size===0){X(R);return}setTimeout(ve,10)}rt.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let Vh=null;function Zg(R){Vh&&Vh(R)}function ep(){ps.stop()}function tp(){ps.start()}let ps=new o0;ps.setAnimationLoop(Zg),typeof self<"u"&&ps.setContext(self),this.setAnimationLoop=function(R){Vh=R,ae.setAnimationLoop(R),R===null?ps.stop():ps.start()},ae.addEventListener("sessionstart",ep),ae.addEventListener("sessionend",tp),this.render=function(R,B){if(B!==void 0&&B.isCamera!==!0){We("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;P!==null&&P.renderStart(R,B);let $=ae.enabled===!0&&ae.isPresenting===!0,V=w!==null&&(Y===null||$)&&w.begin(A,Y);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),ae.enabled===!0&&ae.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(ae.cameraAutoUpdate===!0&&ae.updateCamera(B),B=ae.getCamera()),R.isScene===!0&&R.onBeforeRender(A,R,B,Y),C=K.get(R,b.length),C.init(B),C.state.textureUnits=qe.getTextureUnits(),b.push(C),be.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?pe.setFromArrayCamera(B):ne.setFromProjectionMatrix(be,Yn,B.reversedDepth),Ce=this.localClippingEnabled,ue=j.init(this.clippingPlanes,Ce),E=ye.get(R,g.length),E.init(),g.push(E),this.info.render.frame++,ae.enabled===!0&&ae.isPresenting===!0){let Pe=A.xr.getDepthSensingMesh();Pe!==null&&Wh(Pe,B,-1/0,A.sortObjects)}Wh(R,B,0,A.sortObjects),E.finish(),P!==null&&P.updateLights(C.state.lightsArray),A.sortObjects===!0&&E.sort(ze,Rt),ut=ae.enabled===!1||ae.isPresenting===!1||ae.hasDepthSensing()===!1,ut&&U.addToRenderList(E,R),this.info.autoReset===!0&&this.info.reset(),ue===!0&&j.beginShadows();let X=C.state.shadowsArray;if(me.render(X,R,B),ue===!0&&j.endShadows(),(V&&w.hasRenderPass())===!1){let Pe=E.opaque,_e=E.transmissive;if(C.setupLights(),B.isArrayCamera){let we=B.cameras;if(_e.length>0)for(let Ne=0,Ke=we.length;Ne<Ke;Ne++){let ft=we[Ne];ip(Pe,_e,R,ft)}ut&&U.render(R);for(let Ne=0,Ke=we.length;Ne<Ke;Ne++){let ft=we[Ne];np(E,R,ft,ft.viewport)}}else _e.length>0&&ip(Pe,_e,R,B),ut&&U.render(R),np(E,R,B)}Y!==null&&F===0&&(qe.updateMultisampleRenderTarget(Y),qe.updateRenderTargetMipmap(Y)),V&&w.end(A),R.isScene===!0&&R.onAfterRender(A,R,B),de.resetDefaultState(),G=-1,Z=null,b.pop(),b.length>0?(C=b[b.length-1],qe.setTextureUnits(C.state.textureUnits),ue===!0&&j.setGlobalState(A.clippingPlanes,C.state.camera)):C=null,g.pop(),g.length>0?E=g[g.length-1]:E=null,P!==null&&P.renderEnd()};function Wh(R,B,$,V){if(R.visible===!1)return;if(R.layers.test(B.layers)){if(R.isGroup)$=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(B);else if(R.isLight)C.pushLight(R),R.castShadow&&C.pushShadow(R);else if(R.isSprite){let Pe=B.isArrayCamera?pe:ne;if(!R.frustumCulled||R.intersectsFrustum(Pe)){V&&Ue.setFromMatrixPosition(R.matrixWorld).applyMatrix4(be);let _e=re.update(R),we=R.material;we.visible&&E.push(R,_e,we,$,Ue.z,null,B)}}else if(R.isMesh||R.isLine||R.isPoints){let Pe=B.isArrayCamera?pe:ne;if(!R.frustumCulled||R.intersectsFrustum(Pe)){let _e=re.update(R),we=R.material;if(V&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Ue.copy(R.boundingSphere.center)):(_e.boundingSphere===null&&_e.computeBoundingSphere(),Ue.copy(_e.boundingSphere.center)),Ue.applyMatrix4(R.matrixWorld).applyMatrix4(be)),Array.isArray(we)){let Ne=_e.groups;for(let Ke=0,ft=Ne.length;Ke<ft;Ke++){let Ie=Ne[Ke],dt=we[Ie.materialIndex];dt&&dt.visible&&E.push(R,_e,dt,$,Ue.z,Ie,B)}}else we.visible&&E.push(R,_e,we,$,Ue.z,null,B)}}}let ve=R.children;for(let Pe=0,_e=ve.length;Pe<_e;Pe++)Wh(ve[Pe],B,$,V)}function np(R,B,$,V){let{opaque:X,transmissive:ve,transparent:Pe}=R;C.setupLightsView($),ue===!0&&j.setGlobalState(A.clippingPlanes,$),V&&xe.viewport(ee.copy(V)),X.length>0&&za(X,B,$),ve.length>0&&za(ve,B,$),Pe.length>0&&za(Pe,B,$),xe.buffers.depth.setTest(!0),xe.buffers.depth.setMask(!0),xe.buffers.color.setMask(!0),xe.setPolygonOffset(!1)}function ip(R,B,$,V){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[V.id]===void 0){let Ie=rt.has("EXT_color_buffer_half_float")||rt.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[V.id]=new Bn(1,1,{generateMipmaps:!0,type:Ie?ai:Dn,minFilter:ri,samples:Math.max(4,Et.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pt.workingColorSpace})}let ve=C.state.transmissionRenderTarget[V.id],Pe=V.viewport||ee;ve.setSize(Pe.z*A.transmissionResolutionScale,Pe.w*A.transmissionResolutionScale);let _e=A.getRenderTarget(),we=A.getActiveCubeFace(),Ne=A.getActiveMipmapLevel();A.setRenderTarget(ve),A.getClearColor(q),oe=A.getClearAlpha(),oe<1&&A.setClearColor(16777215,.5),A.clear(),ut&&U.render($);let Ke=A.toneMapping;A.toneMapping=_i;let ft=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),C.setupLightsView(V),ue===!0&&j.setGlobalState(A.clippingPlanes,V),za(R,$,V),qe.updateMultisampleRenderTarget(ve),qe.updateRenderTargetMipmap(ve),rt.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let dt=0,Xt=B.length;dt<Xt;dt++){let At=B[dt],{object:wt,geometry:dn,material:Le,group:En}=At;if(Le.side===fn&&wt.layers.test(V.layers)){let xt=Le.side;Le.side=sn,Le.needsUpdate=!0,sp(wt,$,V,dn,Le,En),Le.side=xt,Le.needsUpdate=!0,Ie=!0}}Ie===!0&&(qe.updateMultisampleRenderTarget(ve),qe.updateRenderTargetMipmap(ve))}A.setRenderTarget(_e,we,Ne),A.setClearColor(q,oe),ft!==void 0&&(V.viewport=ft),A.toneMapping=Ke}function za(R,B,$){let V=B.isScene===!0?B.overrideMaterial:null;for(let X=0,ve=R.length;X<ve;X++){let Pe=R[X],{object:_e,geometry:we,group:Ne}=Pe,Ke=Pe.material;Ke.allowOverride===!0&&V!==null&&(Ke=V),_e.layers.test($.layers)&&sp(_e,B,$,we,Ke,Ne)}}function sp(R,B,$,V,X,ve){P!==null&&X.isNodeMaterial&&P.setObject(R,X),R.onBeforeRender(A,B,$,V,X,ve),R.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),X.onBeforeRender(A,B,$,V,R,ve),X.transparent===!0&&X.side===fn&&X.forceSinglePass===!1?(X.side=sn,X.needsUpdate=!0,A.renderBufferDirect($,B,V,X,R,ve),X.side=ns,X.needsUpdate=!0,A.renderBufferDirect($,B,V,X,R,ve),X.side=fn):A.renderBufferDirect($,B,V,X,R,ve),R.onAfterRender(A,B,$,V,X,ve)}function rp(R){let B=0;for(let $ of R)$.texture!==null&&B++;return B}function jr(R,B,$){B.isScene!==!0&&(B=lt);let V=He.get(R),X=C.state.lights,ve=C.state.shadowsArray,Pe=X.state.version,_e=te.getParameters(R,X.state,ve,B,$,C.state.lightProbeGridArray),we=te.getProgramCacheKey(_e),Ne=V.programs;V.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?B.environment:null,V.fog=B.fog;let Ke=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;V.envMap=N.get(R.envMap||V.environment,Ke),V.envMapRotation=V.environment!==null&&R.envMap===null?B.environmentRotation:R.envMapRotation,Ne===void 0&&(R.addEventListener("dispose",bt),Ne=new Map,V.programs=Ne,V.programVariants=new Map);let ft=Ne.get(we);if(ft!==void 0){if(V.currentProgram===ft&&V.lightsStateVersion===Pe)return ap(R,_e),ft}else _e.uniforms=te.getUniforms(R),P!==null&&R.isNodeMaterial&&P.build(R,$,_e),R.onBeforeCompile(_e,A),ft=te.acquireProgram(_e,we),Ne.set(we,ft),V.uniforms=_e.uniforms;let Ie=V.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Ie.clippingPlanes=j.uniform),ap(R,_e),V.needsLights=e_(R),V.lightsStateVersion=Pe,V.needsLights&&(Ie.ambientLightColor.value=X.state.ambient,Ie.lightProbe.value=X.state.probe,Ie.sunLights.value=X.state.sun,Ie.sunLightShadows.value=X.state.sunShadow,Ie.directionalLights.value=X.state.directional,Ie.directionalLightShadows.value=X.state.directionalShadow,Ie.spotLights.value=X.state.spot,Ie.spotLightShadows.value=X.state.spotShadow,Ie.rectAreaLights.value=X.state.rectArea,Ie.ltc_1.value=X.state.rectAreaLTC1,Ie.ltc_2.value=X.state.rectAreaLTC2,Ie.pointLights.value=X.state.point,Ie.pointLightShadows.value=X.state.pointShadow,Ie.hemisphereLights.value=X.state.hemi,Ie.sunShadowMatrix.value=X.state.sunShadowMatrix,Ie.sunShadowCascade.value=X.state.sunShadowCascade,Ie.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Ie.spotLightMatrix.value=X.state.spotLightMatrix,Ie.spotLightMap.value=X.state.spotLightMap,Ie.pointShadowMatrix.value=X.state.pointShadowMatrix),V.numLightProbeGrids=rp(C.state.lightProbeGridArray),V.currentProgram=ft,V.uniformsList=null,ft}function Kg(R,B,$,V,X){let ve=He.get(R),Pe=ve.currentProgram.id+","+V+","+X,_e=ve.programVariants.get(Pe);return _e===void 0?(_e=jr(R,B,$),ve.programVariants.set(Pe,_e)):(ve.currentProgram=_e,ve.uniformsList=null,ve.outputColorSpace=V,ve.toneMapping=X),_e}function op(R){if(R.uniformsList===null){let B=R.currentProgram.getUniforms();R.uniformsList=Lr.seqWithValue(B.seq,R.uniforms)}return R.uniformsList}function ap(R,B){let $=He.get(R);$.outputColorSpace=B.outputColorSpace,$.batching=B.batching,$.batchingColor=B.batchingColor,$.instancing=B.instancing,$.instancingColor=B.instancingColor,$.instancingMorph=B.instancingMorph,$.skinning=B.skinning,$.morphTargets=B.morphTargets,$.morphNormals=B.morphNormals,$.morphColors=B.morphColors,$.morphTargetsCount=B.morphTargetsCount,$.numClippingPlanes=B.numClippingPlanes,$.numIntersection=B.numClipIntersection,$.vertexAlphas=B.vertexAlphas,$.vertexTangents=B.vertexTangents,$.toneMapping=B.toneMapping}function jg(R,B,$,V,X){B.isScene!==!0&&(B=lt),qe.resetTextureUnits();let ve=B.fog,Pe=V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial?B.environment:null,_e=Y===null?A.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:pt.workingColorSpace,we=V.isMeshStandardMaterial||V.isMeshLambertMaterial&&!V.envMap||V.isMeshPhongMaterial&&!V.envMap,Ne=N.get(V.envMap||Pe,we),Ke=V.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ft=!!$.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ie=!!$.morphAttributes.position,dt=!!$.morphAttributes.normal,Xt=!!$.morphAttributes.color,At=_i;V.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(At=A.toneMapping);let wt=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,dn=wt!==void 0?wt.length:0,Le=He.get(V),En=C.state.lights;if(ue===!0&&(Ce===!0||R!==Z)){let Ot=R===Z&&V.id===G;j.setState(V,R,Ot)}let xt=!1,ms=!1;V.version===Le.__version?Le.needsLights&&Le.lightsStateVersion!==En.state.version||X.isBatchedMesh&&Le.batching===!1||!X.isBatchedMesh&&Le.batching===!0||X.isBatchedMesh&&Le.batchingColor===!0&&X._colorsTexture===null||X.isBatchedMesh&&Le.batchingColor===!1&&X._colorsTexture!==null||X.isInstancedMesh&&Le.instancing===!1||!X.isInstancedMesh&&Le.instancing===!0||X.isSkinnedMesh&&Le.skinning===!1||!X.isSkinnedMesh&&Le.skinning===!0||X.isInstancedMesh&&Le.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Le.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Le.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Le.instancingMorph===!1&&X.morphTexture!==null||Le.envMap!==Ne||V.fog===!0&&Le.fog!==ve||Le.numClippingPlanes!==void 0&&(Le.numClippingPlanes!==j.numPlanes||Le.numIntersection!==j.numIntersection)||Le.vertexAlphas!==Ke||Le.vertexTangents!==ft||Le.morphTargets!==Ie||Le.morphNormals!==dt||Le.morphColors!==Xt||Le.morphTargetsCount!==dn||Le.numLightProbeGrids!==rp(C.state.lightProbeGridArray)?xt=!0:(Le.outputColorSpace!==_e||Le.toneMapping!==At)&&(ms=!0):(xt=!0,Le.__version=V.version);let pn=Le.currentProgram;(xt===!0||ms===!0)&&(pn=ms===!0?Kg(V,B,X,_e,At):jr(V,B,X),P&&V.isNodeMaterial&&P.onUpdateProgram(V,pn,Le));let Ha=!1,Wi=!1,gs=!1,mt=pn.getUniforms(),on=Le.uniforms;if(xe.useProgram(pn.program)&&(Ha=!0,Wi=!0,gs=!0),V.id!==G&&(G=V.id,Wi=!0),Ha||Z!==R){xe.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),mt.setValue(z,"projectionMatrix",R.projectionMatrix),mt.setValue(z,"viewMatrix",R.matrixWorldInverse);let Qt=mt.map.cameraPosition;Qt!==void 0&&Qt.setValue(z,Qe.setFromMatrixPosition(R.matrixWorld)),Et.logarithmicDepthBuffer&&mt.setValue(z,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&mt.setValue(z,"isOrthographic",R.isOrthographicCamera===!0),Z!==R&&(Z=R,Wi=!0,gs=!0)}if(Le.needsLights&&(En.state.sunShadowMap.length>0&&mt.setValue(z,"sunShadowMap",En.state.sunShadowMap,qe),En.state.directionalShadowMap.length>0&&mt.setValue(z,"directionalShadowMap",En.state.directionalShadowMap,qe),En.state.spotShadowMap.length>0&&mt.setValue(z,"spotShadowMap",En.state.spotShadowMap,qe),En.state.pointShadowMap.length>0&&mt.setValue(z,"pointShadowMap",En.state.pointShadowMap,qe)),X.isSkinnedMesh){mt.setOptional(z,X,"bindMatrix"),mt.setOptional(z,X,"bindMatrixInverse");let Ot=X.skeleton;Ot&&(Ot.boneTexture===null&&Ot.computeBoneTexture(),mt.setValue(z,"boneTexture",Ot.boneTexture,qe))}X.isBatchedMesh&&(mt.setOptional(z,X,"batchingTexture"),mt.setValue(z,"batchingTexture",X._matricesTexture,qe),mt.setOptional(z,X,"batchingIdTexture"),mt.setValue(z,"batchingIdTexture",X._indirectTexture,qe),mt.setOptional(z,X,"batchingColorTexture"),X._colorsTexture!==null&&mt.setValue(z,"batchingColorTexture",X._colorsTexture,qe));let Qn=$.morphAttributes;if((Qn.position!==void 0||Qn.normal!==void 0||Qn.color!==void 0)&&Q.update(X,$,pn),(Wi||Le.receiveShadow!==X.receiveShadow)&&(Le.receiveShadow=X.receiveShadow,mt.setValue(z,"receiveShadow",X.receiveShadow)),(V.isMeshStandardMaterial||V.isMeshLambertMaterial||V.isMeshPhongMaterial)&&V.envMap===null&&B.environment!==null&&(on.envMapIntensity.value=B.environmentIntensity),on.dfgLUT!==void 0&&(on.dfgLUT.value=yS()),Wi){if(mt.setValue(z,"toneMappingExposure",A.toneMappingExposure),Le.needsLights&&Qg(on,gs),ve&&V.fog===!0&&fe.refreshFogUniforms(on,ve),fe.refreshMaterialUniforms(on,V,Se,Be,C.state.transmissionRenderTarget[R.id]),Le.needsLights&&Le.numLightProbeGrids>0){let Ot=v,Qt=0;for(let Ai of C.state.lightProbeGridArray)Ai.texture!==null&&(Ot.textures[Qt]=Ai.texture,Ot.min[Qt]=Ai.boundingBox.min,Ot.max[Qt]=Ai.boundingBox.max,Ot.resolution[Qt]=Ai.resolution,Qt++);for(let Ai in Ot)Ot[Ai].length=Qt;on.probesSH.value=Ot.textures,on.probesMin.value=Ot.min,on.probesMax.value=Ot.max,on.probesResolution.value=Ot.resolution}Lr.upload(z,op(Le),on,qe)}if(V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Lr.upload(z,op(Le),on,qe),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&mt.setValue(z,"center",X.center),mt.setValue(z,"modelViewMatrix",X.modelViewMatrix),mt.setValue(z,"normalMatrix",X.normalMatrix),mt.setValue(z,"modelMatrix",X.matrixWorld),V.uniformsGroups!==void 0){let Ot=V.uniformsGroups;for(let Qt=0,Ai=Ot.length;Qt<Ai;Qt++){let lp=Ot[Qt];Oe.update(lp,pn),Oe.bind(lp,pn)}}return pn}function Qg(R,B){R.ambientLightColor.needsUpdate=B,R.lightProbe.needsUpdate=B,R.sunLights.needsUpdate=B,R.sunLightShadows.needsUpdate=B,R.directionalLights.needsUpdate=B,R.directionalLightShadows.needsUpdate=B,R.pointLights.needsUpdate=B,R.pointLightShadows.needsUpdate=B,R.spotLights.needsUpdate=B,R.spotLightShadows.needsUpdate=B,R.rectAreaLights.needsUpdate=B,R.hemisphereLights.needsUpdate=B}function e_(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return Y},this.setRenderTargetTextures=function(R,B,$){let V=He.get(R);V.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,V.__autoAllocateDepthBuffer===!1&&(V.__useRenderToTexture=!1),He.get(R.texture).__webglTexture=B,He.get(R.depthTexture).__webglTexture=V.__autoAllocateDepthBuffer?void 0:$,V.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,B){let $=He.get(R);$.__webglFramebuffer=B,$.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(R,B=0,$=0){Y=R,H=B,F=$;let V=null,X=!1,ve=!1;if(R){let _e=He.get(R);if(_e.__useDefaultFramebuffer!==void 0){xe.bindFramebuffer(z.FRAMEBUFFER,_e.__webglFramebuffer),ee.copy(R.viewport),Me.copy(R.scissor),ie=R.scissorTest,xe.viewport(ee),xe.scissor(Me),xe.setScissorTest(ie),G=-1;return}else if(_e.__webglFramebuffer===void 0)qe.setupRenderTarget(R);else if(_e.__hasExternalTextures)qe.rebindTextures(R,He.get(R.texture).__webglTexture,He.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let Ke=R.depthTexture;if(_e.__boundDepthTexture!==Ke){if(Ke!==null&&He.has(Ke)&&(R.width!==Ke.image.width||R.height!==Ke.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qe.setupDepthRenderbuffer(R)}}let we=R.texture;(we.isData3DTexture||we.isDataArrayTexture||we.isCompressedArrayTexture)&&(ve=!0);let Ne=He.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Ne[B])?V=Ne[B][$]:V=Ne[B],X=!0):R.samples>0&&qe.useMultisampledRTT(R)===!1?V=He.get(R).__webglMultisampledFramebuffer:Array.isArray(Ne)?V=Ne[$]:V=Ne,ee.copy(R.viewport),Me.copy(R.scissor),ie=R.scissorTest}else ee.copy(Ge).multiplyScalar(Se).floor(),Me.copy(it).multiplyScalar(Se).floor(),ie=ct;if($!==0&&(V=M),xe.bindFramebuffer(z.FRAMEBUFFER,V)&&xe.drawBuffers(R,V),xe.viewport(ee),xe.scissor(Me),xe.setScissorTest(ie),X){let _e=He.get(R.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+B,_e.__webglTexture,$)}else if(ve){let _e=B;for(let we=0;we<R.textures.length;we++){let Ne=He.get(R.textures[we]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+we,Ne.__webglTexture,$,_e)}}else if(R!==null&&$!==0){let _e=He.get(R.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,_e.__webglTexture,$)}G=-1};function cp(R){let B=He.get(R);return(B.__readFormat!==R.format||B.__readType!==R.type)&&(B.__readFormat=R.format,B.__readType=R.type,B.__formatReadable=Et.textureFormatReadable(R.format),B.__typeReadable=Et.textureTypeReadable(R.type)),B}this.readRenderTargetPixels=function(R,B,$,V,X,ve,Pe,_e=0){if(!(R&&R.isWebGLRenderTarget)){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let we=He.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Pe!==void 0&&(we=we[Pe],Array.isArray(we)&&(we=we[0])),we){xe.bindFramebuffer(z.FRAMEBUFFER,we);try{let Ne=R.textures[_e],Ke=Ne.format,ft=Ne.type;R.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+_e);let Ie=cp(Ne);if(Ie.__formatReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ie.__typeReadable===!1){We("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=R.width-V&&$>=0&&$<=R.height-X&&z.readPixels(B,$,V,X,he.convert(Ke),he.convert(ft),ve)}finally{let Ne=Y!==null?He.get(Y).__webglFramebuffer:null;xe.bindFramebuffer(z.FRAMEBUFFER,Ne)}}},this.readRenderTargetPixelsAsync=async function(R,B,$,V,X,ve,Pe,_e=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let we=He.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&Pe!==void 0&&(we=we[Pe],Array.isArray(we)&&(we=we[0])),we)if(B>=0&&B<=R.width-V&&$>=0&&$<=R.height-X){xe.bindFramebuffer(z.FRAMEBUFFER,we);let Ne=R.textures[_e],Ke=Ne.format,ft=Ne.type;R.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+_e);let Ie=cp(Ne);if(Ie.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ie.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let dt=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,dt),z.bufferData(z.PIXEL_PACK_BUFFER,ve.byteLength,z.STREAM_READ),z.readPixels(B,$,V,X,he.convert(Ke),he.convert(ft),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let Xt=Y!==null?He.get(Y).__webglFramebuffer:null;xe.bindFramebuffer(z.FRAMEBUFFER,Xt);let At=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Cm(z,At,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,dt),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,ve),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(dt),z.deleteSync(At),ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,B=null,$=0){let V=Math.pow(2,-$),X=Math.floor(R.image.width*V),ve=Math.floor(R.image.height*V),Pe=B!==null?B.x:0,_e=B!==null?B.y:0;qe.setTexture2D(R,0),z.copyTexSubImage2D(z.TEXTURE_2D,$,0,0,Pe,_e,X,ve),xe.unbindTexture()},this.copyTextureToTexture=function(R,B,$=null,V=null,X=0,ve=0){let Pe,_e,we,Ne,Ke,ft,Ie,dt,Xt,At=R.isCompressedTexture?R.mipmaps[ve]:R.image;if($!==null)Pe=$.max.x-$.min.x,_e=$.max.y-$.min.y,we=$.isBox3?$.max.z-$.min.z:1,Ne=$.min.x,Ke=$.min.y,ft=$.isBox3?$.min.z:0;else{let mt=Math.pow(2,-X);Pe=Math.floor(At.width*mt),_e=Math.floor(At.height*mt),R.isDataArrayTexture?we=At.depth:R.isData3DTexture?we=Math.floor(At.depth*mt):we=1,Ne=0,Ke=0,ft=0}V!==null?(Ie=V.x,dt=V.y,Xt=V.z):(Ie=0,dt=0,Xt=0);let wt=he.convert(B.format),dn=he.convert(B.type),Le;B.isData3DTexture?(qe.setTexture3D(B,0),Le=z.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(qe.setTexture2DArray(B,0),Le=z.TEXTURE_2D_ARRAY):(qe.setTexture2D(B,0),Le=z.TEXTURE_2D),xe.activeTexture(z.TEXTURE0),xe.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,B.flipY),xe.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),xe.pixelStorei(z.UNPACK_ALIGNMENT,B.unpackAlignment);let En=xe.getParameter(z.UNPACK_ROW_LENGTH),xt=xe.getParameter(z.UNPACK_IMAGE_HEIGHT),ms=xe.getParameter(z.UNPACK_SKIP_PIXELS),pn=xe.getParameter(z.UNPACK_SKIP_ROWS),Ha=xe.getParameter(z.UNPACK_SKIP_IMAGES);xe.pixelStorei(z.UNPACK_ROW_LENGTH,At.width),xe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,At.height),xe.pixelStorei(z.UNPACK_SKIP_PIXELS,Ne),xe.pixelStorei(z.UNPACK_SKIP_ROWS,Ke),xe.pixelStorei(z.UNPACK_SKIP_IMAGES,ft);let Wi=R.isDataArrayTexture||R.isData3DTexture,gs=B.isDataArrayTexture||B.isData3DTexture;if(R.isDepthTexture){let mt=He.get(R),on=He.get(B),Qn=He.get(mt.__renderTarget),Ot=He.get(on.__renderTarget);xe.bindFramebuffer(z.READ_FRAMEBUFFER,Qn.__webglFramebuffer),xe.bindFramebuffer(z.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let Qt=0;Qt<we;Qt++)Wi&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,He.get(R).__webglTexture,X,ft+Qt),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,He.get(B).__webglTexture,ve,Xt+Qt)),z.blitFramebuffer(Ne,Ke,Ne+Pe,Ke+_e,Ie,dt,Ie+Pe,dt+_e,z.DEPTH_BUFFER_BIT,z.NEAREST);xe.bindFramebuffer(z.READ_FRAMEBUFFER,null),xe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(X!==0||R.isRenderTargetTexture||He.has(R)){let mt=He.get(R),on=He.get(B);xe.bindFramebuffer(z.READ_FRAMEBUFFER,L),xe.bindFramebuffer(z.DRAW_FRAMEBUFFER,k);for(let Qn=0;Qn<we;Qn++)Wi?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,mt.__webglTexture,X,ft+Qn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,mt.__webglTexture,X),gs?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,on.__webglTexture,ve,Xt+Qn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,on.__webglTexture,ve),X!==0?z.blitFramebuffer(Ne,Ke,Ne+Pe,Ke+_e,Ie,dt,Ie+Pe,dt+_e,z.COLOR_BUFFER_BIT,z.NEAREST):gs?z.copyTexSubImage3D(Le,ve,Ie,dt,Xt+Qn,Ne,Ke,Pe,_e):z.copyTexSubImage2D(Le,ve,Ie,dt,Ne,Ke,Pe,_e);xe.bindFramebuffer(z.READ_FRAMEBUFFER,null),xe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else gs?R.isDataTexture||R.isData3DTexture?z.texSubImage3D(Le,ve,Ie,dt,Xt,Pe,_e,we,wt,dn,At.data):B.isCompressedArrayTexture?z.compressedTexSubImage3D(Le,ve,Ie,dt,Xt,Pe,_e,we,wt,At.data):z.texSubImage3D(Le,ve,Ie,dt,Xt,Pe,_e,we,wt,dn,At):R.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,ve,Ie,dt,Pe,_e,wt,dn,At.data):R.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,ve,Ie,dt,At.width,At.height,wt,At.data):z.texSubImage2D(z.TEXTURE_2D,ve,Ie,dt,Pe,_e,wt,dn,At);xe.pixelStorei(z.UNPACK_ROW_LENGTH,En),xe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,xt),xe.pixelStorei(z.UNPACK_SKIP_PIXELS,ms),xe.pixelStorei(z.UNPACK_SKIP_ROWS,pn),xe.pixelStorei(z.UNPACK_SKIP_IMAGES,Ha),ve===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&z.generateMipmap(Le),xe.unbindTexture()},this.initRenderTarget=function(R){He.get(R).__webglFramebuffer===void 0&&qe.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?qe.setTextureCube(R,0):R.isData3DTexture?qe.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?qe.setTexture2DArray(R,0):qe.setTexture2D(R,0),xe.unbindTexture()},this.resetState=function(){H=0,F=0,Y=null,xe.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=pt._getUnpackColorSpace()}};var Or=function(i,e){let s=i,r=ca[e],o=null,a=0,c=null,l=[],h={},u=function(g,b){a=s*4+17,o=(function(w){let A=new Array(w);for(let I=0;I<w;I+=1){A[I]=new Array(w);for(let P=0;P<w;P+=1)A[I][P]=null}return A})(a),f(0,0),f(a-7,0),f(0,a-7),x(),_(),p(g,b),s>=7&&m(g),c==null&&(c=v(s,r,l)),y(c,b)},f=function(g,b){for(let w=-1;w<=7;w+=1)if(!(g+w<=-1||a<=g+w))for(let A=-1;A<=7;A+=1)b+A<=-1||a<=b+A||(0<=w&&w<=6&&(A==0||A==6)||0<=A&&A<=6&&(w==0||w==6)||2<=w&&w<=4&&2<=A&&A<=4?o[g+w][b+A]=!0:o[g+w][b+A]=!1)},d=function(){let g=0,b=0;for(let w=0;w<8;w+=1){u(!0,w);let A=os.getLostPoint(h);(w==0||g>A)&&(g=A,b=w)}return b},_=function(){for(let g=8;g<a-8;g+=1)o[g][6]==null&&(o[g][6]=g%2==0);for(let g=8;g<a-8;g+=1)o[6][g]==null&&(o[6][g]=g%2==0)},x=function(){let g=os.getPatternPosition(s);for(let b=0;b<g.length;b+=1)for(let w=0;w<g.length;w+=1){let A=g[b],I=g[w];if(o[A][I]==null)for(let P=-2;P<=2;P+=1)for(let M=-2;M<=2;M+=1)P==-2||P==2||M==-2||M==2||P==0&&M==0?o[A+P][I+M]=!0:o[A+P][I+M]=!1}},m=function(g){let b=os.getBCHTypeNumber(s);for(let w=0;w<18;w+=1){let A=!g&&(b>>w&1)==1;o[Math.floor(w/3)][w%3+a-8-3]=A}for(let w=0;w<18;w+=1){let A=!g&&(b>>w&1)==1;o[w%3+a-8-3][Math.floor(w/3)]=A}},p=function(g,b){let w=r<<3|b,A=os.getBCHTypeInfo(w);for(let I=0;I<15;I+=1){let P=!g&&(A>>I&1)==1;I<6?o[I][8]=P:I<8?o[I+1][8]=P:o[a-15+I][8]=P}for(let I=0;I<15;I+=1){let P=!g&&(A>>I&1)==1;I<8?o[8][a-I-1]=P:I<9?o[8][15-I-1+1]=P:o[8][15-I-1]=P}o[a-8][8]=!g},y=function(g,b){let w=-1,A=a-1,I=7,P=0,M=os.getMaskFunction(b);for(let L=a-1;L>0;L-=2)for(L==6&&(L-=1);;){for(let k=0;k<2;k+=1)if(o[A][L-k]==null){let H=!1;P<g.length&&(H=(g[P]>>>I&1)==1),M(A,L-k)&&(H=!H),o[A][L-k]=H,I-=1,I==-1&&(P+=1,I=7)}if(A+=w,A<0||a<=A){A-=w,w=-w;break}}},S=function(g,b){let w=0,A=0,I=0,P=new Array(b.length),M=new Array(b.length);for(let F=0;F<b.length;F+=1){let Y=b[F].dataCount,G=b[F].totalCount-Y;A=Math.max(A,Y),I=Math.max(I,G),P[F]=new Array(Y);for(let ie=0;ie<P[F].length;ie+=1)P[F][ie]=255&g.getBuffer()[ie+w];w+=Y;let Z=os.getErrorCorrectPolynomial(G),Me=la(P[F],Z.getLength()-1).mod(Z);M[F]=new Array(Z.getLength()-1);for(let ie=0;ie<M[F].length;ie+=1){let q=ie+Me.getLength()-M[F].length;M[F][ie]=q>=0?Me.getAt(q):0}}let L=0;for(let F=0;F<b.length;F+=1)L+=b[F].totalCount;let k=new Array(L),H=0;for(let F=0;F<A;F+=1)for(let Y=0;Y<b.length;Y+=1)F<P[Y].length&&(k[H]=P[Y][F],H+=1);for(let F=0;F<I;F+=1)for(let Y=0;Y<b.length;Y+=1)F<M[Y].length&&(k[H]=M[Y][F],H+=1);return k},v=function(g,b,w){let A=_0.getRSBlocks(g,b),I=x0();for(let M=0;M<w.length;M+=1){let L=w[M];I.put(L.getMode(),4),I.put(L.getLength(),os.getLengthInBits(L.getMode(),g)),L.write(I)}let P=0;for(let M=0;M<A.length;M+=1)P+=A[M].dataCount;if(I.getLengthInBits()>P*8)throw"code length overflow. ("+I.getLengthInBits()+">"+P*8+")";for(I.getLengthInBits()+4<=P*8&&I.put(0,4);I.getLengthInBits()%8!=0;)I.putBit(!1);for(;!(I.getLengthInBits()>=P*8||(I.put(236,8),I.getLengthInBits()>=P*8));)I.put(17,8);return S(I,A)};h.addData=function(g,b){b=b||"Byte";let w=null;switch(b){case"Numeric":w=vS(g);break;case"Alphanumeric":w=bS(g);break;case"Byte":w=SS(g);break;case"Kanji":w=MS(g);break;default:throw"mode:"+b}l.push(w),c=null},h.isDark=function(g,b){if(g<0||a<=g||b<0||a<=b)throw g+","+b;return o[g][b]},h.getModuleCount=function(){return a},h.make=function(){if(s<1){let g=1;for(;g<40;g++){let b=_0.getRSBlocks(g,r),w=x0();for(let I=0;I<l.length;I++){let P=l[I];w.put(P.getMode(),4),w.put(P.getLength(),os.getLengthInBits(P.getMode(),g)),P.write(w)}let A=0;for(let I=0;I<b.length;I++)A+=b[I].dataCount;if(w.getLengthInBits()<=A*8)break}s=g}u(!1,d())},h.createTableTag=function(g,b){g=g||2,b=typeof b>"u"?g*4:b;let w="";w+='<table style="',w+=" border-width: 0px; border-style: none;",w+=" border-collapse: collapse;",w+=" padding: 0px; margin: "+b+"px;",w+='">',w+="<tbody>";for(let A=0;A<h.getModuleCount();A+=1){w+="<tr>";for(let I=0;I<h.getModuleCount();I+=1)w+='<td style="',w+=" border-width: 0px; border-style: none;",w+=" border-collapse: collapse;",w+=" padding: 0px; margin: 0px;",w+=" width: "+g+"px;",w+=" height: "+g+"px;",w+=" background-color: ",w+=h.isDark(A,I)?"#000000":"#ffffff",w+=";",w+='"/>';w+="</tr>"}return w+="</tbody>",w+="</table>",w},h.createSvgTag=function(g,b,w,A){let I={};typeof arguments[0]=="object"&&(I=arguments[0],g=I.cellSize,b=I.margin,w=I.alt,A=I.title),g=g||2,b=typeof b>"u"?g*4:b,w=typeof w=="string"?{text:w}:w||{},w.text=w.text||null,w.id=w.text?w.id||"qrcode-description":null,A=typeof A=="string"?{text:A}:A||{},A.text=A.text||null,A.id=A.text?A.id||"qrcode-title":null;let P=h.getModuleCount()*g+b*2,M,L,k,H,F="",Y;for(Y="l"+g+",0 0,"+g+" -"+g+",0 0,-"+g+"z ",F+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',F+=I.scalable?"":' width="'+P+'px" height="'+P+'px"',F+=' viewBox="0 0 '+P+" "+P+'" ',F+=' preserveAspectRatio="xMinYMin meet"',F+=A.text||w.text?' role="img" aria-labelledby="'+E([A.id,w.id].join(" ").trim())+'"':"",F+=">",F+=A.text?'<title id="'+E(A.id)+'">'+E(A.text)+"</title>":"",F+=w.text?'<description id="'+E(w.id)+'">'+E(w.text)+"</description>":"",F+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',F+='<path d="',k=0;k<h.getModuleCount();k+=1)for(H=k*g+b,M=0;M<h.getModuleCount();M+=1)h.isDark(k,M)&&(L=M*g+b,F+="M"+L+","+H+Y);return F+='" stroke="transparent" fill="black"/>',F+="</svg>",F},h.createDataURL=function(g,b){g=g||2,b=typeof b>"u"?g*4:b;let w=h.getModuleCount()*g+b*2,A=b,I=w-b;return AS(w,w,function(P,M){if(A<=P&&P<I&&A<=M&&M<I){let L=Math.floor((P-A)/g),k=Math.floor((M-A)/g);return h.isDark(k,L)?0:1}else return 1})},h.createImgTag=function(g,b,w){g=g||2,b=typeof b>"u"?g*4:b;let A=h.getModuleCount()*g+b*2,I="";return I+="<img",I+=' src="',I+=h.createDataURL(g,b),I+='"',I+=' width="',I+=A,I+='"',I+=' height="',I+=A,I+='"',w&&(I+=' alt="',I+=E(w),I+='"'),I+="/>",I};let E=function(g){let b="";for(let w=0;w<g.length;w+=1){let A=g.charAt(w);switch(A){case"<":b+="&lt;";break;case">":b+="&gt;";break;case"&":b+="&amp;";break;case'"':b+="&quot;";break;default:b+=A;break}}return b},C=function(g){g=typeof g>"u"?2:g;let w=h.getModuleCount()*1+g*2,A=g,I=w-g,P,M,L,k,H,F={"██":"█","█ ":"▀"," █":"▄","  ":" "},Y={"██":"▀","█ ":"▀"," █":" ","  ":" "},G="";for(P=0;P<w;P+=2){for(L=Math.floor((P-A)/1),k=Math.floor((P+1-A)/1),M=0;M<w;M+=1)H="█",A<=M&&M<I&&A<=P&&P<I&&h.isDark(L,Math.floor((M-A)/1))&&(H=" "),A<=M&&M<I&&A<=P+1&&P+1<I&&h.isDark(k,Math.floor((M-A)/1))?H+=" ":H+="█",G+=g<1&&P+1>=I?Y[H]:F[H];G+=`
`}return w%2&&g>0?G.substring(0,G.length-w-1)+Array(w+1).join("▀"):G.substring(0,G.length-1)};return h.createASCII=function(g,b){if(g=g||1,g<2)return C(b);g-=1,b=typeof b>"u"?g*2:b;let w=h.getModuleCount()*g+b*2,A=b,I=w-b,P,M,L,k,H=Array(g+1).join("██"),F=Array(g+1).join("  "),Y="",G="";for(P=0;P<w;P+=1){for(L=Math.floor((P-A)/g),G="",M=0;M<w;M+=1)k=1,A<=M&&M<I&&A<=P&&P<I&&h.isDark(L,Math.floor((M-A)/g))&&(k=0),G+=k?H:F;for(L=0;L<g;L+=1)Y+=G+`
`}return Y.substring(0,Y.length-1)},h.renderTo2dContext=function(g,b){b=b||2;let w=h.getModuleCount();for(let A=0;A<w;A++)for(let I=0;I<w;I++)g.fillStyle=h.isDark(A,I)?"black":"white",g.fillRect(I*b,A*b,b,b)},h};Or.stringToBytes=function(i){let e=[];for(let t=0;t<i.length;t+=1){let n=i.charCodeAt(t);e.push(n&255)}return e};Or.createStringToBytes=function(i,e){let t=(function(){let s=ES(i),r=function(){let c=s.read();if(c==-1)throw"eof";return c},o=0,a={};for(;;){let c=s.read();if(c==-1)break;let l=r(),h=r(),u=r(),f=String.fromCharCode(c<<8|l),d=h<<8|u;a[f]=d,o+=1}if(o!=e)throw o+" != "+e;return a})(),n=63;return function(s){let r=[];for(let o=0;o<s.length;o+=1){let a=s.charCodeAt(o);if(a<128)r.push(a);else{let c=t[s.charAt(o)];typeof c=="number"?(c&255)==c?r.push(c):(r.push(c>>>8),r.push(c&255)):r.push(n)}}return r}};var yn={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},ca={L:1,M:0,Q:3,H:2},rs={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},os=(function(){let i=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,t=7973,n=21522,s={},r=function(o){let a=0;for(;o!=0;)a+=1,o>>>=1;return a};return s.getBCHTypeInfo=function(o){let a=o<<10;for(;r(a)-r(e)>=0;)a^=e<<r(a)-r(e);return(o<<10|a)^n},s.getBCHTypeNumber=function(o){let a=o<<12;for(;r(a)-r(t)>=0;)a^=t<<r(a)-r(t);return o<<12|a},s.getPatternPosition=function(o){return i[o-1]},s.getMaskFunction=function(o){switch(o){case rs.PATTERN000:return function(a,c){return(a+c)%2==0};case rs.PATTERN001:return function(a,c){return a%2==0};case rs.PATTERN010:return function(a,c){return c%3==0};case rs.PATTERN011:return function(a,c){return(a+c)%3==0};case rs.PATTERN100:return function(a,c){return(Math.floor(a/2)+Math.floor(c/3))%2==0};case rs.PATTERN101:return function(a,c){return a*c%2+a*c%3==0};case rs.PATTERN110:return function(a,c){return(a*c%2+a*c%3)%2==0};case rs.PATTERN111:return function(a,c){return(a*c%3+(a+c)%2)%2==0};default:throw"bad maskPattern:"+o}},s.getErrorCorrectPolynomial=function(o){let a=la([1],0);for(let c=0;c<o;c+=1)a=a.multiply(la([1,as.gexp(c)],0));return a},s.getLengthInBits=function(o,a){if(1<=a&&a<10)switch(o){case yn.MODE_NUMBER:return 10;case yn.MODE_ALPHA_NUM:return 9;case yn.MODE_8BIT_BYTE:return 8;case yn.MODE_KANJI:return 8;default:throw"mode:"+o}else if(a<27)switch(o){case yn.MODE_NUMBER:return 12;case yn.MODE_ALPHA_NUM:return 11;case yn.MODE_8BIT_BYTE:return 16;case yn.MODE_KANJI:return 10;default:throw"mode:"+o}else if(a<41)switch(o){case yn.MODE_NUMBER:return 14;case yn.MODE_ALPHA_NUM:return 13;case yn.MODE_8BIT_BYTE:return 16;case yn.MODE_KANJI:return 12;default:throw"mode:"+o}else throw"type:"+a},s.getLostPoint=function(o){let a=o.getModuleCount(),c=0;for(let u=0;u<a;u+=1)for(let f=0;f<a;f+=1){let d=0,_=o.isDark(u,f);for(let x=-1;x<=1;x+=1)if(!(u+x<0||a<=u+x))for(let m=-1;m<=1;m+=1)f+m<0||a<=f+m||x==0&&m==0||_==o.isDark(u+x,f+m)&&(d+=1);d>5&&(c+=3+d-5)}for(let u=0;u<a-1;u+=1)for(let f=0;f<a-1;f+=1){let d=0;o.isDark(u,f)&&(d+=1),o.isDark(u+1,f)&&(d+=1),o.isDark(u,f+1)&&(d+=1),o.isDark(u+1,f+1)&&(d+=1),(d==0||d==4)&&(c+=3)}for(let u=0;u<a;u+=1)for(let f=0;f<a-6;f+=1)o.isDark(u,f)&&!o.isDark(u,f+1)&&o.isDark(u,f+2)&&o.isDark(u,f+3)&&o.isDark(u,f+4)&&!o.isDark(u,f+5)&&o.isDark(u,f+6)&&(c+=40);for(let u=0;u<a;u+=1)for(let f=0;f<a-6;f+=1)o.isDark(f,u)&&!o.isDark(f+1,u)&&o.isDark(f+2,u)&&o.isDark(f+3,u)&&o.isDark(f+4,u)&&!o.isDark(f+5,u)&&o.isDark(f+6,u)&&(c+=40);let l=0;for(let u=0;u<a;u+=1)for(let f=0;f<a;f+=1)o.isDark(f,u)&&(l+=1);let h=Math.abs(100*l/a/a-50)/5;return c+=h*10,c},s})(),as=(function(){let i=new Array(256),e=new Array(256);for(let n=0;n<8;n+=1)i[n]=1<<n;for(let n=8;n<256;n+=1)i[n]=i[n-4]^i[n-5]^i[n-6]^i[n-8];for(let n=0;n<255;n+=1)e[i[n]]=n;let t={};return t.glog=function(n){if(n<1)throw"glog("+n+")";return e[n]},t.gexp=function(n){for(;n<0;)n+=255;for(;n>=256;)n-=255;return i[n]},t})(),la=function(i,e){if(typeof i.length>"u")throw i.length+"/"+e;let t=(function(){let s=0;for(;s<i.length&&i[s]==0;)s+=1;let r=new Array(i.length-s+e);for(let o=0;o<i.length-s;o+=1)r[o]=i[o+s];return r})(),n={};return n.getAt=function(s){return t[s]},n.getLength=function(){return t.length},n.multiply=function(s){let r=new Array(n.getLength()+s.getLength()-1);for(let o=0;o<n.getLength();o+=1)for(let a=0;a<s.getLength();a+=1)r[o+a]^=as.gexp(as.glog(n.getAt(o))+as.glog(s.getAt(a)));return la(r,0)},n.mod=function(s){if(n.getLength()-s.getLength()<0)return n;let r=as.glog(n.getAt(0))-as.glog(s.getAt(0)),o=new Array(n.getLength());for(let a=0;a<n.getLength();a+=1)o[a]=n.getAt(a);for(let a=0;a<s.getLength();a+=1)o[a]^=as.gexp(as.glog(s.getAt(a))+r);return la(o,0).mod(s)},n},_0=(function(){let i=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e=function(s,r){let o={};return o.totalCount=s,o.dataCount=r,o},t={},n=function(s,r){switch(r){case ca.L:return i[(s-1)*4+0];case ca.M:return i[(s-1)*4+1];case ca.Q:return i[(s-1)*4+2];case ca.H:return i[(s-1)*4+3];default:return}};return t.getRSBlocks=function(s,r){let o=n(s,r);if(typeof o>"u")throw"bad rs block @ typeNumber:"+s+"/errorCorrectionLevel:"+r;let a=o.length/3,c=[];for(let l=0;l<a;l+=1){let h=o[l*3+0],u=o[l*3+1],f=o[l*3+2];for(let d=0;d<h;d+=1)c.push(e(u,f))}return c},t})(),x0=function(){let i=[],e=0,t={};return t.getBuffer=function(){return i},t.getAt=function(n){let s=Math.floor(n/8);return(i[s]>>>7-n%8&1)==1},t.put=function(n,s){for(let r=0;r<s;r+=1)t.putBit((n>>>s-r-1&1)==1)},t.getLengthInBits=function(){return e},t.putBit=function(n){let s=Math.floor(e/8);i.length<=s&&i.push(0),n&&(i[s]|=128>>>e%8),e+=1},t},vS=function(i){let e=yn.MODE_NUMBER,t=i,n={};n.getMode=function(){return e},n.getLength=function(o){return t.length},n.write=function(o){let a=t,c=0;for(;c+2<a.length;)o.put(s(a.substring(c,c+3)),10),c+=3;c<a.length&&(a.length-c==1?o.put(s(a.substring(c,c+1)),4):a.length-c==2&&o.put(s(a.substring(c,c+2)),7))};let s=function(o){let a=0;for(let c=0;c<o.length;c+=1)a=a*10+r(o.charAt(c));return a},r=function(o){if("0"<=o&&o<="9")return o.charCodeAt(0)-48;throw"illegal char :"+o};return n},bS=function(i){let e=yn.MODE_ALPHA_NUM,t=i,n={};n.getMode=function(){return e},n.getLength=function(r){return t.length},n.write=function(r){let o=t,a=0;for(;a+1<o.length;)r.put(s(o.charAt(a))*45+s(o.charAt(a+1)),11),a+=2;a<o.length&&r.put(s(o.charAt(a)),6)};let s=function(r){if("0"<=r&&r<="9")return r.charCodeAt(0)-48;if("A"<=r&&r<="Z")return r.charCodeAt(0)-65+10;switch(r){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+r}};return n},SS=function(i){let e=yn.MODE_8BIT_BYTE,t=i,n=Or.stringToBytes(i),s={};return s.getMode=function(){return e},s.getLength=function(r){return n.length},s.write=function(r){for(let o=0;o<n.length;o+=1)r.put(n[o],8)},s},MS=function(i){let e=yn.MODE_KANJI,t=i,n=Or.stringToBytes;(function(o,a){let c=n(o);if(c.length!=2||(c[0]<<8|c[1])!=a)throw"sjis not supported."})("友",38726);let s=n(i),r={};return r.getMode=function(){return e},r.getLength=function(o){return~~(s.length/2)},r.write=function(o){let a=s,c=0;for(;c+1<a.length;){let l=(255&a[c])<<8|255&a[c+1];if(33088<=l&&l<=40956)l-=33088;else if(57408<=l&&l<=60351)l-=49472;else throw"illegal char at "+(c+1)+"/"+l;l=(l>>>8&255)*192+(l&255),o.put(l,13),c+=2}if(c<a.length)throw"illegal char at "+(c+1)},r},y0=function(){let i=[],e={};return e.writeByte=function(t){i.push(t&255)},e.writeShort=function(t){e.writeByte(t),e.writeByte(t>>>8)},e.writeBytes=function(t,n,s){n=n||0,s=s||t.length;for(let r=0;r<s;r+=1)e.writeByte(t[r+n])},e.writeString=function(t){for(let n=0;n<t.length;n+=1)e.writeByte(t.charCodeAt(n))},e.toByteArray=function(){return i},e.toString=function(){let t="";t+="[";for(let n=0;n<i.length;n+=1)n>0&&(t+=","),t+=i[n];return t+="]",t},e},TS=function(){let i=0,e=0,t=0,n="",s={},r=function(a){n+=String.fromCharCode(o(a&63))},o=function(a){if(a<0)throw"n:"+a;if(a<26)return 65+a;if(a<52)return 97+(a-26);if(a<62)return 48+(a-52);if(a==62)return 43;if(a==63)return 47;throw"n:"+a};return s.writeByte=function(a){for(i=i<<8|a&255,e+=8,t+=1;e>=6;)r(i>>>e-6),e-=6},s.flush=function(){if(e>0&&(r(i<<6-e),i=0,e=0),t%3!=0){let a=3-t%3;for(let c=0;c<a;c+=1)n+="="}},s.toString=function(){return n},s},ES=function(i){let e=i,t=0,n=0,s=0,r={};r.read=function(){for(;s<8;){if(t>=e.length){if(s==0)return-1;throw"unexpected end of file./"+s}let c=e.charAt(t);if(t+=1,c=="=")return s=0,-1;if(c.match(/^\s$/))continue;n=n<<6|o(c.charCodeAt(0)),s+=6}let a=n>>>s-8&255;return s-=8,a};let o=function(a){if(65<=a&&a<=90)return a-65;if(97<=a&&a<=122)return a-97+26;if(48<=a&&a<=57)return a-48+52;if(a==43)return 62;if(a==47)return 63;throw"c:"+a};return r},wS=function(i,e){let t=i,n=e,s=new Array(i*e),r={};r.setPixel=function(l,h,u){s[h*t+l]=u},r.write=function(l){l.writeString("GIF87a"),l.writeShort(t),l.writeShort(n),l.writeByte(128),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(0),l.writeByte(255),l.writeByte(255),l.writeByte(255),l.writeString(","),l.writeShort(0),l.writeShort(0),l.writeShort(t),l.writeShort(n),l.writeByte(0);let h=2,u=a(h);l.writeByte(h);let f=0;for(;u.length-f>255;)l.writeByte(255),l.writeBytes(u,f,255),f+=255;l.writeByte(u.length-f),l.writeBytes(u,f,u.length-f),l.writeByte(0),l.writeString(";")};let o=function(l){let h=l,u=0,f=0,d={};return d.write=function(_,x){if(_>>>x)throw"length over";for(;u+x>=8;)h.writeByte(255&(_<<u|f)),x-=8-u,_>>>=8-u,f=0,u=0;f=_<<u|f,u=u+x},d.flush=function(){u>0&&h.writeByte(f)},d},a=function(l){let h=1<<l,u=(1<<l)+1,f=l+1,d=c();for(let y=0;y<h;y+=1)d.add(String.fromCharCode(y));d.add(String.fromCharCode(h)),d.add(String.fromCharCode(u));let _=y0(),x=o(_);x.write(h,f);let m=0,p=String.fromCharCode(s[m]);for(m+=1;m<s.length;){let y=String.fromCharCode(s[m]);m+=1,d.contains(p+y)?p=p+y:(x.write(d.indexOf(p),f),d.size()<4095&&(d.size()==1<<f&&(f+=1),d.add(p+y)),p=y)}return x.write(d.indexOf(p),f),x.write(u,f),x.flush(),_.toByteArray()},c=function(){let l={},h=0,u={};return u.add=function(f){if(u.contains(f))throw"dup key:"+f;l[f]=h,h+=1},u.size=function(){return h},u.indexOf=function(f){return l[f]},u.contains=function(f){return typeof l[f]<"u"},u};return r},AS=function(i,e,t){let n=wS(i,e);for(let a=0;a<e;a+=1)for(let c=0;c<i;c+=1)n.setPixel(c,a,t(c,a));let s=y0();n.write(s);let r=TS(),o=s.toByteArray();for(let a=0;a<o.length;a+=1)r.writeByte(o[a]);return r.flush(),"data:image/gif;base64,"+r},v0=Or,Gw=Or.stringToBytes;function M0(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new Dt;c.morphTargetsRelative=a;let l=0;for(let h=0;h<i.length;++h){let u=i[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in u.attributes){if(!n.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;r[_]===void 0&&(r[_]=[]),r[_].push(u.attributes[_]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in u.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[_].length!==i[0].morphAttributes[_].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+_+'" morph attribute.'),null;o[_]===void 0&&(o[_]=[]),o[_].push(u.morphAttributes[_]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let _;if(t)_=u.index.count;else if(u.attributes.position!==void 0)_=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,_,h),l+=_}}if(t){let h=0,u=[];for(let f=0;f<i.length;++f){let d=i[f].index;for(let _=0;_<d.count;++_)u.push(d.getX(_)+h);h+=i[f].attributes.position.count}c.setIndex(u)}for(let h in r){let u=b0(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let x=0;x<o[h].length;++x)d.push(o[h][x][f]);let _=b0(d);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(_)}}}return c}function b0(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new St(o,t,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let u=c/t;for(let f=0,d=h.count;f<d;f++)for(let _=0;_<t;_++){let x=h.getComponent(f,_);a.setComponent(f+u,_,x)}}else o.set(h.array,c);c+=h.count*t}return s!==void 0&&(a.gpuType=s),a}function T0(i,e=1e-4){e=Math.max(e,Number.EPSILON);let t={},n=i.getIndex(),s=i.getAttribute("position"),r=n?n.count:s.count,o=0,a=Object.keys(i.attributes),c=[],l=new Map,h=[],u=["getX","getY","getZ","getW"],f=e*.5,d=Math.log10(1/e),_=Math.pow(10,d),x=f*_;for(let p=0;p<r;p++){let y=n?n.getX(p):p,S="";for(let v=0,E=a.length;v<E;v++){let C=a[v],g=i.getAttribute(C),b=g.itemSize;for(let w=0;w<b;w++)S+=`${Math.trunc(g[u[w]](y)*_+x)},`}S in t?h.push(t[S]):(c.push(y),t[S]=o,h.push(o),o++)}let m=i.clone();for(let p in i.attributes)m.setAttribute(p,S0(i.attributes[p],c,l));for(let p in i.morphAttributes)m.morphAttributes[p]=i.morphAttributes[p].map(y=>S0(y,c,l));return m.setIndex(h),m}function S0(i,e,t=new Map){let n=i.isInterleavedBufferAttribute,s=n?i.data:i,r=n?s.stride:i.itemSize,o=n?t.get(s):void 0;if(o===void 0){let c=new s.array.constructor(e.length*r);for(let l=0;l<e.length;l++)for(let h=0;h<r;h++)c[l*r+h]=s.array[e[l]*r+h];o=n?new s.constructor(c,r,s.meshPerAttribute):new i.constructor(c,i.itemSize,i.normalized,i.meshPerAttribute),o.setUsage(s.usage),n&&t.set(s,o)}let a=n?new i.constructor(o,i.itemSize,i.offset,i.normalized):o;return a.name=i.name,n||(a.gpuType=i.gpuType),a}var Ht=(i,e,t)=>i<e?e:i>t?t:i;var Ze=(i,e,t,n)=>i+(e-i)*(1-Math.exp(-t*n));function Zn(i){let e=i>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var Vn={get(i,e){try{let t=localStorage.getItem(i);return t==null?e:JSON.parse(t)}catch{return e}},set(i,e){try{return localStorage.setItem(i,JSON.stringify(e)),!0}catch{return!1}}};function Jl(i){return String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e])}var $l=class{constructor(){this.y=null}f(e,t){return this.y=this.y==null?e:t*e+(1-t)*this.y,this.y}},E0=(i,e)=>1/(1+1/(2*Math.PI*i*e)),ha=class{constructor(e=1,t=8,n=1){this.minCutoff=e,this.beta=t,this.dCutoff=n,this.reset()}reset(){this.x=new $l,this.dx=new $l,this.tPrev=null,this.prev=null}filter(e,t){if(this.tPrev==null)return this.tPrev=t,this.prev=e,this.x.y=e,this.dx.y=0,e;let n=Math.max(.001,t-this.tPrev);this.tPrev=t;let s=this.dx.f((e-this.prev)/n,E0(this.dCutoff,n)),r=this.x.f(e,E0(this.minCutoff+this.beta*Math.abs(s),n));return this.prev=r,r}},w0="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";function A0(){let i="",e=new Uint32Array(6);(self.crypto||window.crypto).getRandomValues(e);for(let t=0;t<6;t++)i+=w0[e[t]%w0.length];return i}var Sf=i=>i.slice(0,3)+" "+i.slice(3);async function C0(i,{removeBg:e=!0,maxSize:t=384}={}){let n=await Zl(i),s=Math.min(1,t/Math.max(n.naturalWidth,n.naturalHeight)),r=Math.max(8,Math.round(n.naturalWidth*s)),o=Math.max(8,Math.round(n.naturalHeight*s)),a=document.createElement("canvas");a.width=r,a.height=o;let c=a.getContext("2d",{willReadFrequently:!0});c.drawImage(n,0,0,r,o);let l=c.getImageData(0,0,r,o),h=l.data,u=0;for(let v=3;v<h.length;v+=16)h[v]<200&&u++;let f=u>h.length/16*.02;e&&!f&&CS(h,r,o),c.putImageData(l,0,0);let d=r,_=o,x=-1,m=-1;for(let v=0;v<o;v++)for(let E=0;E<r;E++)h[(v*r+E)*4+3]>24&&(E<d&&(d=E),E>x&&(x=E),v<_&&(_=v),v>m&&(m=v));x<0&&(d=0,_=0,x=r-1,m=o-1);let p=x-d+1,y=m-_+1,S=document.createElement("canvas");return S.width=p,S.height=y,S.getContext("2d").drawImage(a,d,_,p,y,0,0,p,y),{dataUrl:S.toDataURL("image/png"),width:p,height:y}}function CS(i,e,t){let n=[[0,0],[e-1,0],[0,t-1],[e-1,t-1]],s=0,r=0,o=0;for(let[h,u]of n){let f=(u*e+h)*4;s+=i[f],r+=i[f+1],o+=i[f+2]}s/=4,r/=4,o/=4;let a=1764*3,c=new Uint8Array(e*t),l=[];for(let h=0;h<e;h++)l.push(h,0,h,t-1);for(let h=0;h<t;h++)l.push(0,h,e-1,h);for(;l.length;){let h=l.pop(),u=l.pop(),f=h*e+u;if(c[f])continue;c[f]=1;let d=f*4,_=i[d]-s,x=i[d+1]-r,m=i[d+2]-o;_*_+x*x+m*m>a||(i[d+3]=0,u>0&&l.push(u-1,h),u<e-1&&l.push(u+1,h),h>0&&l.push(u,h-1),h<t-1&&l.push(u,h+1))}for(let h=1;h<t-1;h++)for(let u=1;u<e-1;u++){let f=h*e+u;c[f]&&i[f*4+3]===0||(i[(f-1)*4+3]===0||i[(f+1)*4+3]===0||i[(f-e)*4+3]===0||i[(f+e)*4+3]===0)&&(i[f*4+3]=Math.min(i[f*4+3],150))}}function Zl(i){return new Promise((e,t)=>{let n=new Image;n.onload=()=>e(n),n.onerror=()=>t(new Error("Không đọc được ảnh")),n.src=i})}function R0(i){return new Promise((e,t)=>{let n=new FileReader;n.onload=()=>e(n.result),n.onerror=()=>t(n.error),n.readAsDataURL(i)})}var bi={uBendY:{value:.0011},uBendX:{value:0}},ua={uRimColor:{value:new Fe(16777215)},uRimStrength:{value:.3}},fa={uTime:{value:0}},Fr={tier:"high"},P0=`
  mvPosition.y -= uBendY * mvPosition.z * mvPosition.z;
  mvPosition.x += uBendX * mvPosition.z * mvPosition.z;
  gl_Position = projectionMatrix * mvPosition;`,RS=i=>`
  #ifdef USE_INSTANCING
    float swPh = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.6;
  #else
    float swPh = 0.0;
  #endif
  float swK = position.y * position.y * ${i.toFixed(3)};
  transformed.x += sin(uTime * 1.5 + swPh + position.y * 2.0) * swK;
  transformed.z += cos(uTime * 1.1 + swPh * 1.3) * swK * 0.5;`;function Mf(i,{rimK:e=0,fresnel:t=0,sway:n=0,flatWorld:s=!1}={}){return i.onBeforeCompile=r=>{let o=r.vertexShader;if(s||(r.uniforms.uBendY=bi.uBendY,r.uniforms.uBendX=bi.uBendX,o=`uniform float uBendY;
uniform float uBendX;
`+o,o.includes("#include <project_vertex>")?o=o.replace("#include <project_vertex>","#include <project_vertex>"+P0):o=o.replace("gl_Position = projectionMatrix * mvPosition;",P0)),n&&(r.uniforms.uTime=fa.uTime,o=`uniform float uTime;
`+o.replace("#include <begin_vertex>","#include <begin_vertex>"+RS(n))),r.vertexShader=o,e||t){r.uniforms.uRimColor=ua.uRimColor,r.uniforms.uRimStrength=ua.uRimStrength;let a=`
        float rimF = 1.0 - saturate(dot(normalize(normal), normalize(vViewPosition)));
        rimF = rimF * rimF * (0.4 + 0.6 * rimF);
        outgoingLight += mix(uRimColor, diffuseColor.rgb, 0.35) * (rimF * uRimStrength * ${e.toFixed(2)} * (0.6 + 0.4 * normal.y));
        ${t?`diffuseColor.a = mix(diffuseColor.a, 1.0, min(1.0, rimF * ${t.toFixed(2)}));`:""}
        #include <opaque_fragment>`;r.fragmentShader=`uniform vec3 uRimColor;
uniform float uRimStrength;
`+r.fragmentShader.replace("#include <opaque_fragment>",a)}},i.customProgramCacheKey=()=>"soft3|"+e+"|"+t+"|"+n+"|"+s,i}var Ql=i=>Mf(i);function Wn(i,{rough:e=.62,metal:t=0,rimK:n=1,vc:s=!1,emissive:r=null,emissiveIntensity:o=1,map:a=null,emissiveMap:c=null,transparent:l=!1,opacity:h=1,side:u=null,fresnel:f=0,depthWrite:d=null,fog:_=!0,flat:x=!1,sway:m=0,flatWorld:p=!1}={}){let y={color:i,vertexColors:s,transparent:l,opacity:h,fog:_,flatShading:x};a&&(y.map=a),r!=null&&(y.emissive=r,y.emissiveIntensity=o),c&&(y.emissiveMap=c),u!=null&&(y.side=u),d!=null&&(y.depthWrite=d);let S;return Fr.tier==="high"?S=new Ho({...y,roughness:e,metalness:t}):e<.35?S=new Go({...y,shininess:70,specular:5592405}):S=new Vo(y),Mf(S,{rimK:n,fresnel:f,sway:m,flatWorld:p})}var jl=new Map;function yt(i,e){let t=Fr.tier+"|"+i+"|"+(e?JSON.stringify(e):""),n=jl.get(t);return n||(n=Wn(i,e||{}),jl.set(t,n)),n}var Xe=(i,e)=>yt(i,{rough:.24,...e||{}}),vn=(i,e)=>yt(i,{rough:.92,rimK:.6,...e||{}}),Nn=(i,e=.6,t)=>yt(i,{rough:.3,emissive:i,emissiveIntensity:e,...t||{}});function Is(i=14677759,e=.25,t=.75){return yt(i,{rough:.08,transparent:!0,opacity:e,fresnel:t,depthWrite:!1,emissive:i,emissiveIntensity:.22,rimK:1.8})}function bn(i,e={}){return Mf(new mi({color:i,toneMapped:!1,...e}))}function Tf(i){if(i=i==="low"?"low":"high",Fr.tier===i)return!1;Fr.tier=i;for(let e of jl.values())e.dispose();return jl.clear(),!0}var Yt=()=>Fr.tier==="high";function Ye(i,e=.7,t=1,n=1){i.computeBoundingBox();let{min:s,max:r}=i.boundingBox,o=i.attributes.position,a=new Float32Array(o.count*3),c=Math.max(1e-6,r.y-s.y);for(let l=0;l<o.count;l++){let h=Math.pow(PS((o.getY(l)-s.y)/c),n),u=e+(t-e)*h;a[l*3]=u*(.94+.06*h),a[l*3+1]=u*(.97+.03*h),a[l*3+2]=u}return i.setAttribute("color",new St(a,3)),i}var PS=i=>i<0?0:i>1?1:i;function da(i=2){let e=new Er(1,i);return e.deleteAttribute("uv"),e}function Sn(i,e=2,t=.18,n=1){let s=new Er(1,e);s.deleteAttribute("uv"),s.deleteAttribute("normal"),s=T0(s,1e-4);let r=s.attributes.position,o=new O,a=Zn(i),c=Array.from({length:6},()=>a()*6.283);for(let l=0;l<r.count;l++){o.fromBufferAttribute(r,l).normalize();let h=Math.sin(o.x*n*3.1+c[0])*Math.sin(o.y*n*2.7+c[1])*Math.sin(o.z*n*3.3+c[2])+.5*Math.sin(o.x*n*5.3+c[3])*Math.sin(o.y*n*4.7+c[4])*Math.sin(o.z*n*5.9+c[5]);o.multiplyScalar(1+h*t),r.setXYZ(l,o.x,o.y,o.z)}return s.computeVertexNormals(),s}function ci(i){let e=i.map(([n,s,r,o])=>{let a=n.index?n.toNonIndexed():n.clone();for(let l of Object.keys(a.attributes))l!=="position"&&l!=="normal"&&a.deleteAttribute(l);let c=new at().compose(new O(...s||[0,0,0]),new cn().setFromEuler(new _n(...o||[0,0,0])),Array.isArray(r)?new O(...r):new O(r||1,r||1,r||1));return a.applyMatrix4(c),a}),t=M0(e,!1);for(let n of e)n.dispose();return t}function IS(i=.5,e=.24){let t=[];for(let o=0;o<10;o++){let a=o%2?e:i,c=Math.PI/2+o*Math.PI/5;t.push([Math.cos(c)*a,Math.sin(c)*a])}let n=new Mr,s=(o,a)=>[(o[0]+a[0])/2,(o[1]+a[1])/2],r=s(t[9],t[0]);n.moveTo(r[0],r[1]);for(let o=0;o<10;o++){let a=t[o],c=s(t[o],t[(o+1)%10]);n.quadraticCurveTo(a[0],a[1],c[0],c[1])}return n.closePath(),n}var Kl={};function Ls(){let i=Fr.tier;if(!Kl[i]){let e=i==="high";Kl[i]=new zo(IS(.5,.25),{depth:.08,bevelEnabled:!0,bevelThickness:.09,bevelSize:.07,bevelSegments:e?4:2,curveSegments:e?5:2}),Kl[i].center()}return Kl[i]}function eh(i,{font:e='800 72px "Baloo 2", sans-serif',color:t="#ffffff",bg:n=null,stroke:s=null,strokeW:r=10,pad:o=24,radius:a=40,w:c=0,h:l=0}={}){let h=document.createElement("canvas"),u=h.getContext("2d");u.font=e;let f=Math.ceil(u.measureText(i).width),d=parseInt(e.match(/(\d+)px/)[1],10);if(h.width=c||f+o*2,h.height=l||Math.ceil(d*1.5)+o,u.font=e,n){u.fillStyle=n,I0(u,0,0,h.width,h.height,a),u.fill();let m=u.createLinearGradient(0,0,0,h.height);m.addColorStop(0,"rgba(255,255,255,0.28)"),m.addColorStop(.5,"rgba(255,255,255,0)"),m.addColorStop(1,"rgba(40,20,60,0.16)"),u.fillStyle=m,I0(u,0,0,h.width,h.height,a),u.fill()}u.textAlign="center",u.textBaseline="middle";let _=h.height/2+d*.08;s&&(u.lineWidth=r,u.strokeStyle=s,u.lineJoin="round",u.strokeText(i,h.width/2,_)),u.fillStyle=t,u.fillText(i,h.width/2,_);let x=new ln(h);return x.colorSpace=It,x.anisotropy=4,{tex:x,aspect:h.width/h.height}}function I0(i,e,t,n,s,r){i.beginPath(),i.moveTo(e+r,t),i.arcTo(e+n,t,e+n,t+s,r),i.arcTo(e+n,t+s,e,t+s,r),i.arcTo(e,t+s,e,t,r),i.arcTo(e,t,e+n,t,r),i.closePath()}function kr(i="rgba(40,20,60,0.45)",e="rgba(40,20,60,0)"){let t=document.createElement("canvas");t.width=t.height=64;let n=t.getContext("2d"),s=n.createRadialGradient(32,32,2,32,32,31);return s.addColorStop(0,i),s.addColorStop(1,e),n.fillStyle=s,n.fillRect(0,0,64,64),new ln(t)}function Si(i,e=!0,t=!0){return i.traverse(n=>{if(!n.isMesh||n.userData.noShadow)return;let s=n.material;!s||s.transparent||s.isMeshBasicMaterial||s.isShaderMaterial||(n.castShadow=e&&!n.userData.noCast,n.receiveShadow=t)}),i}var Ef={value:500};function L0(i){let e=document.createElement("canvas");e.width=e.height=64;let t=e.getContext("2d");if(i==="star"){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.25,"rgba(255,255,255,0.8)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,64,64),t.fillStyle="#ffffff",t.beginPath();for(let s=0;s<8;s++){let r=s%2?7:30,o=s*Math.PI/4;t.lineTo(32+Math.cos(o)*r,32+Math.sin(o)*r)}t.fill()}else if(i==="square")t.fillStyle="#ffffff",t.fillRect(14,6,36,52);else{let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.5,"rgba(255,255,255,0.7)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,64,64)}return new ln(e)}var D0=`
attribute vec3 pcolor; attribute float psize; attribute float palpha;
uniform float uScale; uniform float uBendY; uniform float uBendX;
varying vec3 vC; varying float vA;
void main() {
  vC = pcolor; vA = palpha;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  mvPosition.y -= uBendY * mvPosition.z * mvPosition.z;
  mvPosition.x += uBendX * mvPosition.z * mvPosition.z;
  gl_PointSize = psize * uScale / max(0.2, -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}`,N0=`
uniform sampler2D map; varying vec3 vC; varying float vA;
void main() {
  vec4 t = texture2D(map, gl_PointCoord);
  float a = t.a * vA;
  if (a < 0.02) discard;
  gl_FragColor = vec4(vC * t.rgb, a);
  #include <colorspace_fragment>
}`,Br=class{constructor(e,{max:t=400,kind:n="soft",additive:s=!1}={}){this.max=t,this.n=0,this.pos=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t),this.vel=new Float32Array(t*3),this.life=new Float32Array(t),this.maxLife=new Float32Array(t),this.grav=new Float32Array(t),this.drag=new Float32Array(t),this.size0=new Float32Array(t),this.grow=new Float32Array(t);let r=new Dt;r.setAttribute("position",new St(this.pos,3).setUsage(xi)),r.setAttribute("pcolor",new St(this.col,3).setUsage(xi)),r.setAttribute("psize",new St(this.size,1).setUsage(xi)),r.setAttribute("palpha",new St(this.alpha,1).setUsage(xi)),r.setDrawRange(0,0),this.geo=r,this.mat=new un({uniforms:{map:{value:L0(n)},uScale:Ef,uBendY:bi.uBendY,uBendX:bi.uBendX},vertexShader:D0,fragmentShader:N0,transparent:!0,depthWrite:!1,blending:s?ki:is}),this.points=new ji(r,this.mat),this.points.frustumCulled=!1,this.points.renderOrder=4,e.add(this.points),this.c=new Fe}setScale(e){Ef.value=e}emit(e,t){let{x:n=0,y:s=0,z:r=0,spread:o=.3,speed:a=3,up:c=2,life:l=.8,size:h=.35,gravity:u=6,drag:f=.5,colors:d=[16777215],vx:_=0,vz:x=0,grow:m=0}=t;for(let p=0;p<e;p++){let y=this.n;y>=this.max?y=Math.floor(Math.random()*this.max):this.n++;let S=Math.random()*Math.PI*2,v=Math.acos(Math.random()*2-1),E=a*(.4+Math.random()*.6);this.pos[y*3]=n+(Math.random()-.5)*o,this.pos[y*3+1]=s+(Math.random()-.5)*o,this.pos[y*3+2]=r+(Math.random()-.5)*o,this.vel[y*3]=Math.sin(v)*Math.cos(S)*E+_,this.vel[y*3+1]=Math.abs(Math.cos(v))*E*.6+c*(.6+Math.random()*.4),this.vel[y*3+2]=Math.sin(v)*Math.sin(S)*E+x,this.c.setHex(d[Math.floor(Math.random()*d.length)]),this.col[y*3]=this.c.r,this.col[y*3+1]=this.c.g,this.col[y*3+2]=this.c.b;let C=l*(.7+Math.random()*.6);this.life[y]=C,this.maxLife[y]=C,this.size0[y]=h*(.7+Math.random()*.6),this.grav[y]=u,this.drag[y]=f,this.grow[y]=m}}update(e){let t=this.n;for(let n=0;n<t;n++){if(this.life[n]-=e,this.life[n]<=0){if(t--,n!==t){for(let o of[this.pos,this.vel,this.col])o[n*3]=o[t*3],o[n*3+1]=o[t*3+1],o[n*3+2]=o[t*3+2];for(let o of[this.life,this.maxLife,this.size0,this.grav,this.drag,this.grow])o[n]=o[t]}n--;continue}let s=Math.exp(-this.drag[n]*e);this.vel[n*3]*=s,this.vel[n*3+2]*=s,this.vel[n*3+1]=this.vel[n*3+1]*s-this.grav[n]*e,this.pos[n*3]+=this.vel[n*3]*e,this.pos[n*3+1]+=this.vel[n*3+1]*e,this.pos[n*3+2]+=this.vel[n*3+2]*e;let r=this.life[n]/this.maxLife[n];this.alpha[n]=Math.min(1,r*2.2),this.size[n]=this.size0[n]*(1+this.grow[n]*(1-r))}this.n=t,this.geo.setDrawRange(0,t);for(let n of["position","pcolor","psize","palpha"])this.geo.attributes[n].needsUpdate=!0}clear(){this.n=0,this.geo.setDrawRange(0,0)}},zr=class{constructor(e,t=160){this.max=t,this.pos=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t);let n=new Dt;n.setAttribute("position",new St(this.pos,3).setUsage(xi)),n.setAttribute("pcolor",new St(this.col,3).setUsage(xi)),n.setAttribute("psize",new St(this.size,1).setUsage(xi)),n.setAttribute("palpha",new St(this.alpha,1).setUsage(xi)),n.setDrawRange(0,0),this.geo=n,this.mat=new un({uniforms:{map:{value:L0("soft")},uScale:Ef,uBendY:bi.uBendY,uBendX:bi.uBendX},vertexShader:D0,fragmentShader:N0,transparent:!0,depthWrite:!1,blending:ki}),this.points=new ji(n,this.mat),this.points.frustumCulled=!1,this.points.renderOrder=3,e.add(this.points),this.c=new Fe,this.n=0}begin(){this.n=0}add(e,t,n,s,r,o=.5){let a=this.n;a>=this.max||(this.n++,this.pos[a*3]=e,this.pos[a*3+1]=t,this.pos[a*3+2]=n,this.c.setHex(s),this.col[a*3]=this.c.r,this.col[a*3+1]=this.c.g,this.col[a*3+2]=this.c.b,this.size[a]=r,this.alpha[a]=o)}commit(){this.geo.setDrawRange(0,this.n);for(let e of["position","pcolor","psize","palpha"])this.geo.attributes[e].needsUpdate=!0}dispose(){this.points.parent&&this.points.parent.remove(this.points),this.geo.dispose(),this.mat.uniforms.map.value.dispose(),this.mat.dispose()}};var pa=2.4,Rn=[-pa,0,pa],Kn=pa*3,Xn=260,wf=8,th=24,ma=[16735324,16753981,16767293,6279272,4033533,10182117],st=16777215,cs={rainbow:{id:"rainbow",name:"Cầu Vồng",twist:"Nhảy qua khúc gỗ, chui cổng kẹo",sky:[4170495,10475775,16771570],fog:[16639728,80,260],light:{hemi:[16775406,10478474,.5,2.1],sun:[16773330,2.1,1.9],kick:[16762076,.7],rim:[16774886,.5],env:[8176895,16774122,10476678,.4]},skyFx:{mode:0,sun:[-.29,.24,-.93],sunCol:16773296,glow:1},lanes:["#ffa9c4","#ffdf85","#9fe6cb"],curb:[16735370,16777215],arch:ma,foot:16777215,star:[16765503,14256640],banner:["#3d8bfd","#ff5c8a"],balloons:ma,puff:{colors:[16774890,16772854],gravity:0},sparkle:[16769126,16777215,16761564],physics:{grav:24,jumpV:8.6},bounces:!1,music:"race",ambient:null},ocean:{id:"ocean",name:"Đại Dương",twist:"Giẫm lên bong bóng để bay thật cao",sky:[680624,1872847,8381405],fog:[6278104,40,190],light:{hemi:[14088447,3515325,.6,2.2],sun:[15269375,1.8,1.6],kick:[9431807,.7],rim:[13170943,.65],env:[3121120,12579824,15325604,.46]},skyFx:{mode:1,sun:[.1,.95,-.3],sunCol:13171711,glow:.7},lanes:["#96e6dc","#ffe6a6","#ffbccb"],curb:[2864064,16777215],arch:[16743050,16753259,16765286,8118258,7317759,11765995],foot:16748465,star:[16747100,13124380],banner:["#1c8ec9","#ff7a8a"],balloons:[10479871,13235455,8118258,16777215],puff:{colors:[16777215,14284799],gravity:-3},sparkle:[16777215,12448767,16767400],physics:{grav:17,jumpV:7.6},bounces:!0,music:"ocean",ambient:"bubbles"},space:{id:"space",name:"Vũ Trụ",twist:"Nhảy thật cao, rơi thật chậm",sky:[592428,1775184,4861050],fog:[5519756,80,255],light:{hemi:[14080767,8549056,.8,2.15],sun:[16773586,2.4,2],kick:[16752344,.9],rim:[10478847,.7],env:[5921464,12032998,10853590,.5]},skyFx:{mode:2,sun:[.32,.26,-.91],sunCol:10471679,glow:.5},lanes:["#c4b0ff","#93e4ff","#ffb2e2"],curb:[8255999,5917649],arch:[8255999,16752344,11967743,16774026,8255999,16752344],foot:11967743,star:[9434879,2792128],banner:["#5a4bd1","#ff6fb5"],balloons:[8255999,16752344,16774026,11967743],puff:{colors:[15328511,13620991],gravity:-.5},sparkle:[9434879,16777215,16752344],physics:{grav:11,jumpV:6.9},bounces:!1,music:"space",ambient:null,trackGlow:.16}},Af=["rainbow","ocean","space"];function Ds(i,e,t,n=!0){let s=document.createElement("canvas");s.width=i,s.height=e,t(s.getContext("2d"),i,e);let r=new ln(s);return r.colorSpace=It,n&&(r.wrapS=r.wrapT=fi),r.anisotropy=8,r}function Gi(i,e,t,n,s,r,o,a){for(let c of[-e,0,e])for(let l of[-t,0,t]){if(n+c+r<0||n+c-r>e||s+l+r<0||s+l-r>t)continue;let h=i.createRadialGradient(n+c,s+l,0,n+c,s+l,r);h.addColorStop(0,`rgba(${o},${a})`),h.addColorStop(1,`rgba(${o},0)`),i.fillStyle=h,i.fillRect(n+c-r,s+l-r,r*2,r*2)}}var LS={rainbow(i,e,t){i.fillStyle="#84d862",i.fillRect(0,0,e,t);let n=Zn(5);for(let r=0;r<70;r++)Gi(i,e,t,n()*e,n()*t,30+n()*70,n()<.5?"112,200,84":"164,232,120",.5);for(let r=0;r<260;r++)Gi(i,e,t,n()*e,n()*t,4+n()*7,n()<.5?"104,196,80":"182,240,134",.55);let s=["255,255,255","255,209,227","255,241,166","226,208,255"];for(let r=0;r<40;r++)Gi(i,e,t,n()*e,n()*t,5,s[r%s.length],.9)},ocean(i,e,t){i.fillStyle="#f2e0ae",i.fillRect(0,0,e,t);let n=Zn(8);for(let r=0;r<60;r++)Gi(i,e,t,n()*e,n()*t,30+n()*80,n()<.5?"226,202,146":"255,243,208",.5);i.lineWidth=5,i.lineCap="round";for(let r=0;r<16;r++){let o=(r+.5)*(t/16),a=n()*6;i.strokeStyle=r%2?"rgba(255,248,224,0.5)":"rgba(214,186,128,0.4)",i.beginPath();for(let c=0;c<=e;c+=8){let l=o+Math.sin(c/e*Math.PI*4+a)*7;c?i.lineTo(c,l):i.moveTo(c,l)}i.stroke()}let s=["255,255,255","255,201,217","255,217,168","191,238,230"];for(let r=0;r<26;r++)Gi(i,e,t,n()*e,n()*t,5,s[r%s.length],.9)},space(i,e,t){i.fillStyle="#b6afd8",i.fillRect(0,0,e,t);let n=Zn(11);for(let s=0;s<60;s++)Gi(i,e,t,n()*e,n()*t,30+n()*80,n()<.5?"160,150,206":"208,202,236",.5);for(let s=0;s<220;s++)Gi(i,e,t,n()*e,n()*t,3+n()*6,n()<.5?"150,140,198":"214,208,240",.6);for(let s=0;s<9;s++){let r=n()*e,o=n()*t,a=14+n()*22;Gi(i,e,t,r-a*.12,o-a*.14,a*1.25,"226,220,246",.6),Gi(i,e,t,r,o,a,"120,108,176",.75)}}};function DS(i,e,t,n){let s=i.createRadialGradient(e-n*.4,t-n*.45,n*.1,e,t,n*1.05);s.addColorStop(0,"rgba(255,255,255,0.45)"),s.addColorStop(.5,"rgba(255,255,255,0)"),s.addColorStop(1,"rgba(20,10,60,0.42)"),i.fillStyle=s,i.fillRect(e-n*1.2,t-n*1.2,n*2.4,n*2.4)}var NS={rainbow(i){let e=i.createRadialGradient(128,128,30,128,128,128);e.addColorStop(0,"rgba(255,248,190,1)"),e.addColorStop(.5,"rgba(255,232,120,1)"),e.addColorStop(.53,"rgba(255,236,150,0.55)"),e.addColorStop(1,"rgba(255,240,170,0)"),i.fillStyle=e,i.fillRect(0,0,256,256),i.save(),i.beginPath(),i.arc(128,128,66,0,7),i.clip();let t=i.createRadialGradient(104,100,6,128,128,70);t.addColorStop(0,"rgba(255,255,255,0.55)"),t.addColorStop(.6,"rgba(255,255,255,0)"),t.addColorStop(1,"rgba(255,150,40,0.3)"),i.fillStyle=t,i.fillRect(0,0,256,256),i.restore(),i.fillStyle="#d98f2c",i.beginPath(),i.arc(106,120,9,0,7),i.arc(150,120,9,0,7),i.fill(),i.fillStyle="#fff",i.beginPath(),i.arc(109,117,3,0,7),i.arc(153,117,3,0,7),i.fill(),i.strokeStyle="#d98f2c",i.lineWidth=7,i.lineCap="round",i.beginPath(),i.arc(128,132,26,.25*Math.PI,.75*Math.PI),i.stroke(),i.fillStyle="rgba(255,130,140,.7)",i.beginPath(),i.arc(90,144,10,0,7),i.arc(166,144,10,0,7),i.fill()},ocean(i){i.fillStyle="#4f9fe0",i.beginPath(),i.moveTo(196,126),i.quadraticCurveTo(232,96,250,62),i.quadraticCurveTo(228,82,212,80),i.quadraticCurveTo(226,60,214,40),i.quadraticCurveTo(196,78,176,108),i.closePath(),i.fill(),i.beginPath(),i.ellipse(112,132,100,62,0,0,7),i.fill(),i.save(),i.beginPath(),i.ellipse(112,132,100,62,0,0,7),i.clip(),i.fillStyle="#d6efff",i.beginPath(),i.ellipse(96,196,120,56,0,0,7),i.fill();let e=i.createLinearGradient(0,70,0,196);e.addColorStop(0,"rgba(190,240,255,0.55)"),e.addColorStop(.35,"rgba(255,255,255,0)"),e.addColorStop(1,"rgba(10,40,110,0.35)"),i.fillStyle=e,i.fillRect(0,60,256,150),i.restore(),i.fillStyle="#3f8bcc",i.beginPath(),i.ellipse(124,164,22,11,.5,0,7),i.fill(),i.fillStyle="#ffffff",i.beginPath(),i.arc(58,118,12,0,7),i.fill(),i.fillStyle="#2b1d3a",i.beginPath(),i.arc(56,119,7.5,0,7),i.fill(),i.fillStyle="#ffffff",i.beginPath(),i.arc(59,116,2.6,0,7),i.fill(),i.strokeStyle="#2b4f7a",i.lineWidth=5,i.lineCap="round",i.beginPath(),i.arc(50,140,18,.15*Math.PI,.7*Math.PI),i.stroke(),i.fillStyle="rgba(255,150,170,.75)",i.beginPath(),i.arc(80,146,9,0,7),i.fill()},space(i){let e=i.createRadialGradient(128,128,80,128,128,126);e.addColorStop(0,"rgba(140,210,255,.7)"),e.addColorStop(1,"rgba(140,200,255,0)"),i.fillStyle=e,i.fillRect(0,0,256,256),i.fillStyle="#4aa3ff",i.beginPath(),i.arc(128,128,86,0,7),i.fill(),i.save(),i.beginPath(),i.arc(128,128,86,0,7),i.clip(),i.fillStyle="#6fdc8c",i.beginPath(),i.ellipse(86,84,40,26,-.4,0,7),i.fill(),i.beginPath(),i.ellipse(184,176,44,26,.5,0,7),i.fill(),i.beginPath(),i.ellipse(60,186,26,16,.2,0,7),i.fill(),i.fillStyle="rgba(255,255,255,.85)",i.beginPath(),i.ellipse(168,76,34,9,-.2,0,7),i.fill(),i.beginPath(),i.ellipse(92,214,30,8,.1,0,7),i.fill(),DS(i,128,128,86),i.restore(),i.fillStyle="#1d3b6b",i.beginPath(),i.arc(106,124,8,0,7),i.arc(150,124,8,0,7),i.fill(),i.fillStyle="#fff",i.beginPath(),i.arc(109,121,2.6,0,7),i.arc(153,121,2.6,0,7),i.fill(),i.strokeStyle="#1d3b6b",i.lineWidth=7,i.lineCap="round",i.beginPath(),i.arc(128,136,24,.25*Math.PI,.75*Math.PI),i.stroke(),i.fillStyle="rgba(255,150,170,.75)",i.beginPath(),i.arc(88,146,10,0,7),i.arc(168,146,10,0,7),i.fill()}},US={rainbow:[70,70,-120,95,-380,0],ocean:[84,84,-150,34,-330,5],space:[78,78,130,105,-380,0]},U0="varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",OS=`
uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol;
uniform float sunGlow; uniform float mode; uniform float time; uniform float detail;
varying vec3 vP;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 d = normalize(vP);
  float h = d.y;
  vec3 c = mix(mid, top, smoothstep(0.05, 0.6, h));
  c = mix(bottom, c, smoothstep(-0.03, 0.2, h));
  float sd = max(dot(d, sunDir), 0.0);
  c += sunCol * (pow(sd, 5.0) * 0.22 + pow(sd, 40.0) * 0.3) * sunGlow;
  if (mode > 0.5 && mode < 1.5) {
    // Đại Dương: mặt nước sáng phía trên và các vệt nắng xuyên xuống
    float a = atan(d.x, d.z);
    float rays = pow(0.5 + 0.5 * sin(a * 13.0 + sin(a * 5.0 + time * 0.25) * 2.0 + time * 0.15), 3.0);
    c += vec3(0.5, 0.92, 1.0) * rays * smoothstep(0.02, 0.85, h) * 0.2;
    c += vec3(0.7, 1.0, 1.0) * smoothstep(0.55, 1.0, h) * 0.35;
  } else if (mode > 1.5 && detail > 0.5) {
    // Vũ Trụ: tinh vân màu mềm
    float n = noise(d * 2.6 + 3.0) * 0.6 + noise(d * 5.4 + 9.0) * 0.3 + noise(d * 11.0) * 0.1;
    float n2 = noise(d * 1.8 + 20.0);
    vec3 neb = mix(vec3(1.0, 0.45, 0.8), vec3(0.3, 0.85, 1.0), n2);
    c += neb * smoothstep(0.45, 0.85, n) * 0.34 * smoothstep(-0.05, 0.3, h);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`,FS=`
uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;
void main(){ vec3 d = normalize(vP); vec3 c = mix(mid, top, smoothstep(0.0, 0.7, d.y)); c = mix(bottom, c, smoothstep(-0.25, 0.05, d.y));
  float sd = max(dot(d, sunDir), 0.0); c += sunCol * (pow(sd, 8.0) * 1.2 + pow(sd, 90.0) * 6.0); gl_FragColor = vec4(c, 1.0); }`;function kS(i=256,e=6,t=3){let n=Zn(t),s=[];for(let a=0;a<e;a++)for(let c=0;c<e;c++)s.push([(c+.15+n()*.7)/e,(a+.15+n()*.7)/e]);let r=new Uint8Array(i*i*4);for(let a=0;a<i;a++)for(let c=0;c<i;c++){let l=c/i,h=a/i,u=Math.floor(l*e),f=Math.floor(h*e),d=9,_=9;for(let p=-1;p<=1;p++)for(let y=-1;y<=1;y++){let S=u+y,v=f+p,E=s[(v+e)%e*e+(S+e)%e],C=E[0]+Math.floor(S/e)*1,g=E[1]+Math.floor(v/e)*1,b=Math.hypot(l-C,h-g);b<d?(_=d,d=b):b<_&&(_=b)}let x=Math.max(0,1-(_-d)*e*3.4),m=Math.round(255*Math.pow(x,3));r.set([m,m,m,255],(a*i+c)*4)}let o=new Ms(r,i,i,Gn);return o.wrapS=o.wrapT=fi,o.minFilter=ri,o.magFilter=an,o.generateMipmaps=!0,o.needsUpdate=!0,o}var nh=class{constructor(e){this.renderer=e;let t=this.scene=new xr;this.camera=new An(60,16/9,.1,700),t.fog=new Mo(16770032,70,250),this.hemi=new qo(16777215,9428079,2.3),t.add(this.hemi),this.sunDir=new O(-.62,.74,-.18).normalize(),this.sunLight=new wr(16773590,2.2),t.add(this.sunLight,this.sunLight.target);let n=this.sunLight.shadow;n.mapSize.set(2048,1024),n.bias=-5e-4,n.normalBias=.07,n.radius=3.2,n.intensity=.86;let s=new O().crossVectors(new O(0,1,0),this.sunDir).normalize(),r=new O().crossVectors(this.sunDir,s).normalize();this.lightX=s,this.lightY=r;let o={x:[-27,27],y:[0,9],z:[-44,44]},a=1e9,c=-1e9,l=1e9,h=-1e9,u=new O;for(let f of o.x)for(let d of o.y)for(let _ of o.z)u.set(f,d,_),a=Math.min(a,u.dot(s)),c=Math.max(c,u.dot(s)),l=Math.min(l,u.dot(r)),h=Math.max(h,u.dot(r));Object.assign(n.camera,{left:a,right:c,bottom:l,top:h,near:1,far:220}),n.camera.updateProjectionMatrix(),this.texel=[(c-a)/n.mapSize.x,(h-l)/n.mapSize.y],this.kick=new wr(16777215,0),t.add(this.kick,this.kick.target),this._skyDome(),this.root=new $e,t.add(this.root),this.owned=[],this.envs={},this.theme=null,this.tracks=0,this.trackX=[0],this.halfW=Kn/2,this.focusZ=0,this.shadowsOn=!0,this.configure("rainbow",1)}own(e){return this.owned.push(e),e}rebuild(){let e=this.theme?this.theme.id:"rainbow",t=this.tracks||1;this.theme=null;for(let n in this.envs)this.envs[n].dispose();return this.envs={},this.configure(e,t)}setShadows(e){this.shadowsOn=e,this.sunLight.castShadow=e&&Yt()}configure(e,t=1){let n=cs[e]||cs.rainbow;if(t=t===2?2:1,this.theme===n&&this.tracks===t)return!1;for(let h of this.owned)h&&h.dispose&&h.dispose();this.owned=[],this.root.clear(),this.theme=n,this.tracks=t,this.trackX=t===2?[-(Kn/2+.3),Kn/2+.3]:[0],this.halfW=t===2?Kn+.3:Kn/2,this.sideOff=this.halfW-Kn/2,this.R=Zn(20261214+Af.indexOf(n.id)*977),this.pools=[],this.arches=[],this.floaters=[],this.anim=[],this.sprites=[],this.archGeos={},this.banners={},this.glowItems=[],this.hideArchesBefore=null,this.stars=null,this.caustics=null;let s=Yt(),r=this.scene,o=n.light;r.fog.color.setHex(n.fog[0]),r.fog.near=n.fog[1],r.fog.far=n.fog[2],this.hemi.color.setHex(o.hemi[0]),this.hemi.groundColor.setHex(o.hemi[1]),this.hemi.intensity=o.hemi[s?2:3],this.sunLight.color.setHex(o.sun[0]),this.sunLight.intensity=o.sun[s?1:2],this.sunLight.castShadow=s&&this.shadowsOn,this.kick.color.setHex(o.kick[0]),this.kick.intensity=s?o.kick[1]:0,this.kick.visible=s,ua.uRimColor.value.setHex(o.rim[0]),ua.uRimStrength.value=o.rim[1]*(s?1:1.25);let a=n.skyFx,c=this.sky.material.uniforms;c.top.value.setHex(n.sky[0]),c.mid.value.setHex(n.sky[1]),c.bottom.value.setHex(n.sky[2]),c.sunDir.value.set(...a.sun).normalize(),c.sunCol.value.setHex(a.sunCol),c.sunGlow.value=a.glow,c.mode.value=a.mode,c.detail.value=s?1:0;let l=null;if(s)try{l=this._env(n)}catch(h){console.warn("Không tạo được bầu sáng phản chiếu:",h)}return r.environment=l,r.environmentIntensity=o.env[3],s&&!l&&(this.hemi.intensity+=.9),this.decor=new $e,this.root.add(this.decor),this._ground(),this._track(),this._sprite(),this["_scenery_"+n.id](),this._arches(),this.glows=new zr(this.root,140),this.own(this.glows),this.decor.traverse(h=>{h.userData.noShadow=!0}),Si(this.root),this.update(0,this.focusZ,0),!0}_skyDome(){let e=n=>({value:new Fe(n)}),t=new un({side:sn,depthWrite:!1,fog:!1,uniforms:{top:e(5222655),mid:e(10475775),bottom:e(16770032),sunDir:{value:new O(0,1,0)},sunCol:e(16777215),sunGlow:{value:0},mode:{value:0},time:fa.uTime,detail:{value:1}},vertexShader:U0,fragmentShader:OS});this.sky=new Ae(new je(600,32,16),t),this.sky.renderOrder=-10,this.scene.add(this.sky)}_env(e){if(this.envs[e.id])return this.envs[e.id].texture;this.pmrem||(this.pmrem=new Dr(this.renderer));let t=c=>({value:new Fe(c)}),n=e.light.env,s=new un({side:sn,depthWrite:!1,fog:!1,uniforms:{top:t(n[0]),mid:t(n[1]),bottom:t(n[2]),sunDir:{value:this.sunDir.clone()},sunCol:t(e.light.sun[0])},vertexShader:U0,fragmentShader:FS}),r=new xr,o=new Ae(new je(30,32,16),s);r.add(o);let a=this.pmrem.fromScene(r,.03);return o.geometry.dispose(),s.dispose(),this.envs[e.id]=a,a.texture}_sprite(){let e=this.theme.id,[t,n,s,r,o,a]=US[e],c=this.own(Ds(256,256,NS[e],!1)),l=this.own(new mi({map:c,transparent:!0,fog:!1,depthWrite:!1,toneMapped:!1})),h=new Ae(this.own(new zt(t,n)),l);h.renderOrder=-8,this.root.add(h),this.sprites.push({m:h,off:[s,r,o],bob:a})}_ground(){let e=this.own(Ds(512,512,LS[this.theme.id]));e.repeat.set(600/th,600/th);let t=this.own(Wn(st,{map:e,rough:.96,rimK:0}));this.ground=new Ae(this.own(new zt(600,600,1,150)),t),this.ground.rotation.x=-Math.PI/2,this.ground.position.y=-.045,this.ground.userData.noCast=!0,this.root.add(this.ground)}_track(){let e=this.theme,t=this.own(Ds(512,512,(m,p,y)=>{let S=p/3;e.lanes.forEach((v,E)=>{m.fillStyle=v,m.fillRect(E*S,0,S,y);let C=m.createLinearGradient(E*S,0,(E+1)*S,0);C.addColorStop(0,"rgba(70,40,110,0.17)"),C.addColorStop(.2,"rgba(255,255,255,0)"),C.addColorStop(.5,"rgba(255,255,255,0.22)"),C.addColorStop(.8,"rgba(255,255,255,0)"),C.addColorStop(1,"rgba(70,40,110,0.17)"),m.fillStyle=C,m.fillRect(E*S,0,S,y),m.strokeStyle="rgba(255,255,255,0.34)",m.lineWidth=13,m.lineCap="round",m.lineJoin="round";for(let g=0;g<y;g+=128)m.beginPath(),m.moveTo(E*S+S*.3,g+88),m.lineTo(E*S+S*.5,g+50),m.lineTo(E*S+S*.7,g+88),m.stroke()}),m.strokeStyle="#ffffff",m.lineWidth=9,m.lineCap="round";for(let v of[S,S*2])for(let E=0;E<y;E+=128)m.beginPath(),m.moveTo(v,E+18),m.lineTo(v,E+74),m.stroke();m.fillStyle="rgba(255,255,255,0.92)",m.fillRect(0,0,8,y),m.fillRect(p-8,0,8,y)}));t.repeat.set(1,420/wf);let n=e.trackGlow||0,s=this.own(Wn(st,{map:t,rough:.5,rimK:0,...n?{emissive:st,emissiveMap:t,emissiveIntensity:n}:{}})),r=this.own(new zt(Kn,420,1,140)),o=this.own(Ds(64,4,(m,p,y)=>{let S=m.createLinearGradient(0,0,p,0);S.addColorStop(0,"rgba(40,20,70,0)"),S.addColorStop(.16,"rgba(40,20,70,0.3)"),S.addColorStop(.84,"rgba(40,20,70,0.3)"),S.addColorStop(1,"rgba(40,20,70,0)"),m.fillStyle=S,m.fillRect(0,0,p,y)},!1)),a=this.own(bn(st,{map:o,transparent:!0,depthWrite:!1})),c=this.own(new zt(Kn+2.6,420,1,140));this.trackMeshes=[];for(let m of this.trackX){let p=new Ae(c,a);p.rotation.x=-Math.PI/2,p.position.set(m,-.016,0),p.renderOrder=-1,this.root.add(p);let y=new Ae(r,s);y.rotation.x=-Math.PI/2,y.position.set(m,.01,0),y.userData.noCast=!0,this.root.add(y),this.trackMeshes.push(y,p)}let l=[];for(let m of this.trackX)for(let p of[-1,1]){let y=m+p*(Kn/2+.2),S=l.findIndex(v=>Math.abs(v-y)<.5);S>=0?l[S]=(l[S]+y)/2:l.push(y)}let h=420,u=this.own(new Ln(.17,.56,Yt()?3:1,Yt()?10:6));u.rotateX(Math.PI/2);let f=new si(u,Xe(st),h*l.length),d=new at,_=new Fe,x=0;for(let m=0;m<h;m++)for(let p of l)f.setMatrixAt(x,d.makeTranslation(p,.12,h/2-m-.5)),f.setColorAt(x,_.setHex(e.curb[m%2])),x++;f.frustumCulled=!1,this.root.add(f),this.own(f),this.curb=f}_layout(e,t,n,s,r,o){let a=this.R;return Array.from({length:e},()=>({x:(a()<.5?-1:1)*(this.sideOff+t+a()*(n-t)),z:-a()*Xn,s:s+a()*(r-s),r:a()*Math.PI*2,c:o?o[Math.floor(a()*o.length)]:st}))}_pool(e,t,n,s,{cast:r=!0}={}){if(!n.length)return null;t.vertexColors&&!e.attributes.color&&Ye(e);let o=new si(this.own(e),t,n.length);o.frustumCulled=!1,r||(o.userData.noCast=!0);let a=new Fe;return n.forEach((c,l)=>{let h=s(c);h.c!=null&&o.setColorAt(l,a.setHex(h.c))}),this.root.add(o),this.own(o),this.pools.push({mesh:o,items:n,part:s,ns:new Int32Array(n.length).fill(-999999)}),o}_poolByColor(e,t,n,s,r){let o=new Map;for(let c of t)o.has(c.c)||o.set(c.c,[]),o.get(c.c).push(c);let a=!0;for(let[c,l]of o)this._pool(a?e:e.clone(),s(c),l,n,r),a=!1}_glow(e,t,n,s,r){for(let o of e)this.glowItems.push({x:o.x,y:typeof t=="function"?t(o):t*o.s,z:o.z,c:r??o.c,size:n*o.s,a:s})}_scenery_rainbow(){let e=Yt(),t=e?3:2,n=(...M)=>this._layout(...M),s=()=>yt(st,{vc:!0,rough:.8}),r=n(e?64:36,7,30,.8,1.5,[6738298,4177807,16751297,16763213,9166970,12165887]);this._pool(Ye(new Nt(.13,.25,1.9,10,3),.7),vn(st,{vc:!0}),r,M=>({y:.95*M.s,s:[M.s,M.s,M.s],c:13209438})),this._pool(Ye(Sn(11,t,.15),.58,1,.85),s(),r,M=>({y:2.55*M.s,s:[1.22*M.s,1.1*M.s,1.22*M.s],c:M.c})),this._pool(Ye(Sn(12,t,.15),.66,1,.85),s(),r,M=>({y:3.4*M.s,dx:.3*M.s,s:[.78*M.s,.72*M.s,.78*M.s],c:M.c})),this._pool(Ye(Sn(13,t-1,.15),.6,1,.85),s(),r,M=>({y:2.2*M.s,dx:-.62*M.s,dz:.3*M.s,s:[.7*M.s,.62*M.s,.7*M.s],c:M.c}));let o=n(e?50:28,4.8,12,.45,.95,[6080874,8050794,4831595]);this._pool(Ye(Sn(14,t-1,.14),.6),s(),o,M=>({y:.36*M.s,s:[M.s,.78*M.s,M.s],c:M.c})),this._pool(Ye(Sn(15,t-1,.14),.64),s(),o,M=>({y:.5*M.s,dx:.6*M.s,dz:.2*M.s,s:[.62*M.s,.55*M.s,.62*M.s],c:M.c}));let a=da(e?1:0),c=ci([[a,[.3,.95,.5],.1],[a,[-.45,.8,.45],.09],[a,[.05,1.08,.1],.1],[a,[.6,.6,.35],.085],[a,[-.2,.55,.8],.09],[a,[.75,.85,-.1],.09]]);a.dispose(),this._pool(c,Xe(st),o.filter((M,L)=>L%2===0),M=>({y:0,s:[M.s,.8*M.s,M.s],c:M.r>3?16735370:16731469}));let l=n(e?140:64,4.3,14,.8,1.3,[16744118,16767053,16777215,11701759,16752451]),h=new Nt(.022,.028,.42,5,2);h.translate(0,.21,0),this._pool(h,yt(5025616,{sway:.3}),l,M=>({y:0,s:[M.s,M.s,M.s]}),{cast:!1});let u=da(e?1:0),f=ci(Array.from({length:5},(M,L)=>{let k=L/5*Math.PI*2;return[u,[Math.cos(k)*.105,.45,Math.sin(k)*.105],[.085,.04,.085]]}));this._pool(f,yt(st,{sway:.3,rough:.7}),l,M=>({y:0,s:[M.s,M.s,M.s],c:M.c}));let d=ci([[u,[0,.47,0],[.06,.05,.06]]]);if(u.dispose(),this._pool(d,Xe(16763197,{sway:.3}),l,M=>({y:0,s:[M.s,M.s,M.s]}),{cast:!1}),e){let M=new hn(.035,.36,4,2);M.translate(0,.18,0);let L=ci([[M,[0,0,0],1],[M,[.07,0,.02],.8,[0,0,-.3]],[M,[-.07,0,-.02],.85,[0,0,.3]],[M,[.01,0,.07],.7,[.3,0,0]],[M,[-.02,0,-.07],.75,[-.3,0,0]]]);M.dispose();let k=n(190,4.25,16,.8,1.5,[6539610,8312936,5552984]);this._pool(Ye(L,.62),yt(st,{vc:!0,sway:.45,rough:.85}),k,H=>({y:0,s:[H.s,H.s,H.s],c:H.c}),{cast:!1})}let _=n(e?24:12,4.6,11,.6,1.2);this._pool(Ye(new Nt(.11,.17,.42,12,2),.72),yt(16774111,{vc:!0}),_,M=>({y:.21*M.s,s:[M.s,M.s,M.s]})),this._pool(new je(.36,22,10,0,Math.PI*2,0,Math.PI/2),Xe(16732754),_,M=>({y:.37*M.s,s:[M.s,M.s,M.s]}));let x=da(e?1:0),m=ci([[x,[0,.72,0],[.07,.03,.07]],[x,[.2,.62,.12],[.06,.035,.06]],[x,[-.18,.63,.14],[.055,.035,.055]],[x,[.05,.6,-.24],[.06,.035,.06]],[x,[-.1,.58,.27],[.045,.03,.045]],[x,[.26,.52,-.14],[.05,.035,.05]]]);x.dispose(),this._pool(m,yt(st),_,M=>({y:0,s:[M.s,M.s,M.s]}),{cast:!1});let p=n(e?16:8,4.5,6.5,.8,1.2,[16735370,16765503,4033533,10182117,3523690]);this._pool(new Nt(.045,.045,1.6,8),Xe(st),p,M=>({y:.8*M.s,s:[M.s,M.s,M.s]}));let y=this.own(Ds(128,128,M=>{M.fillStyle="#ffffff",M.fillRect(0,0,128,128),M.strokeStyle="rgba(255,255,255,0)",M.lineCap="round";for(let L=0;L<2;L++){M.strokeStyle="rgba(120,120,120,0.55)",M.lineWidth=9,M.beginPath();for(let k=0;k<26;k+=.2){let H=k*2.4,F=64+Math.cos(k+L*Math.PI)*H,Y=64+Math.sin(k+L*Math.PI)*H;k?M.lineTo(F,Y):M.moveTo(F,Y)}M.stroke()}},!1)),S=new Nt(.44,.44,.1,28,1);S.rotateX(Math.PI/2);let v=this.own(Wn(st,{map:y,rough:.2}));this._pool(S,v,p,M=>({y:1.85*M.s,s:[M.s,M.s,M.s],c:M.c})),this._pool(new Jt(.44,.05,8,28),Xe(st),p,M=>({y:1.85*M.s,s:[M.s,M.s,M.s],c:M.c}));let E=n(26,30,90,10,24,[9166970,7655788,10413706]);this._pool(Ye(new je(1,e?36:24,e?18:12),.6,1.08,.55),vn(st,{vc:!0}),E,M=>({y:-.35*M.s,s:[M.s*1.4,M.s*.65,M.s],c:M.c}),{cast:!1}),this._pool(new je(1.012,e?36:24,e?8:6,0,Math.PI*2,0,.5),yt(16775163,{rough:.5}),E.filter((M,L)=>L%3===0),M=>({y:-.35*M.s,s:[M.s*1.4,M.s*.65,M.s]}),{cast:!1});let C=this.own(new je(.5,22,16)),g=this.own(new hn(.09,.14,8)),b=this.own(new Nt(.008,.008,1.5,4)),w=this.R;for(let M=0;M<(e?8:4);M++){let L=new $e,k=1+M%3;for(let H=0;H<k;H++){let F=ma[(M*2+H*3)%6],Y=new Ae(C,Xe(F,{rough:.16}));Y.scale.set(1,1.18,1),Y.position.set((H-(k-1)/2)*.72,H%2?.35:0,H%2*.2),L.add(Y);let G=new Ae(g,Xe(F));G.position.set(Y.position.x,Y.position.y-.62,Y.position.z),L.add(G);let Z=new Ae(b,vn(16777215));Z.position.set(Y.position.x,Y.position.y-1.4,Y.position.z),L.add(Z)}L.scale.setScalar(.9+w()*.5),this.root.add(L),this.floaters.push({g:L,x:(M%2?1:-1)*(this.sideOff+5+w()*7),y:3.4+w()*2.2,base:-w()*Xn,ph:w()*6,bob:.35,sway:.09,spin:0})}let A=this.own(Wn(st,{vc:!0,emissive:16773878,emissiveIntensity:.42,fog:!1,rimK:.4,rough:1,flatWorld:!0})),I=this.own(Ye(Sn(21,2,.1),.72,1,.7)),P=Zn(77);for(let M=0;M<14;M++){let L=new $e,k=3+Math.floor(P()*3);for(let F=0;F<k;F++){let Y=new Ae(I,A);Y.position.set((F-k/2)*5.6+P()*2.5,P()*2.4,P()*2.5),Y.scale.setScalar(4.2+P()*3.4),Y.scale.y*=.72,Y.rotation.y=P()*6,L.add(Y)}let H=M/14*Math.PI*2+P()*.3;L.position.set(Math.sin(H)*(180+P()*80),45+P()*35,-Math.cos(H)*(180+P()*80)),L.userData.speed=.6+P()*.8,this.decor.add(L)}this.anim.push(M=>{for(let L of this.decor.children)L.position.x+=L.userData.speed*M,L.position.x>320&&(L.position.x=-320)})}_scenery_ocean(){let e=Yt(),t=e?3:2,n=(...P)=>this._layout(...P),s=[16743050,16753259,16740261,11765995,16765286,16752344],r=P=>yt(st,{vc:!0,rough:.46,...P||{}}),o=n(e?44:24,4.7,24,.6,1.5,s);this._pool(Ye(Sn(31,t,.09,2.6),.58),r(),o,P=>({y:.45*P.s,s:[P.s,.78*P.s,P.s],c:P.c})),this._pool(Ye(Sn(32,t-1,.09,2.6),.62),r(),o,P=>({y:.95*P.s,dx:.5*P.s,s:[.6*P.s,.55*P.s,.6*P.s],c:P.c}));let a=new Ln(.1,.8,3,e?9:6),c=ci([[a,[0,.55,0],[1.25,1,1.25]],[a,[.34,1,0],[.9,.75,.9],[0,0,-.75]],[a,[-.33,.9,.05],[.9,.7,.9],[0,0,.8]],[a,[.06,1.3,.2],[.8,.6,.8],[.55,0,.1]],[a,[-.05,1.15,-.24],[.75,.55,.75],[-.6,0,-.1]],[a,[.62,1.42,0],[.7,.4,.7],[0,0,-.25]]]);a.dispose();let l=n(e?38:20,4.6,20,.8,1.6,s);this._pool(Ye(c,.56),r(),l,P=>({y:0,s:[P.s,P.s,P.s],c:P.c}));let h=new Ln(.045,.46,2,6),u=new je(.4,14,8,0,Math.PI*2,0,Math.PI/2),f=ci([[u,[0,0,0],[1,1.1,1]],...Array.from({length:10},(P,M)=>{let L=M/10*Math.PI*2,k=M%2?.26:.13;return[h,[Math.cos(L)*k,.6,Math.sin(L)*k],1,[Math.sin(L)*.4,0,-Math.cos(L)*.4]]})]);h.dispose(),u.dispose();let d=n(e?26:12,4.5,14,.7,1.4,[16752344,16765286,12165887,16747100,8118258]);this._pool(Ye(f,.55,1.05),r({sway:.22}),d,P=>({y:0,s:[P.s,P.s,P.s],c:P.c}));let _=new Nt(.014,.085,1,5,8);_.translate(0,.5,0);let x=ci([[_,[0,0,0],[1,1,.4]],[_,[.17,0,.04],[.9,.7,.4],[0,1.1,0]],[_,[-.15,0,-.05],[.85,.52,.4],[0,2.2,0]]]);_.dispose();let m=n(e?80:36,4.5,26,1.3,3.2,[3127410,5755274,2071914,9365160]);this._pool(Ye(x,.5,1.1),r({sway:.2}),m,P=>({y:0,s:[1.3,P.s,1.3],c:P.c}),{cast:!1});let p=n(e?34:18,4.6,26,.5,1.4,[8165301,9678539,6981288]);this._pool(Ye(Sn(33,2,.2),.6),vn(st,{vc:!0}),p,P=>({y:.3*P.s,s:[P.s,.65*P.s,P.s],c:P.c}));let y=Ls().clone();y.rotateX(-Math.PI/2);let S=n(e?24:12,4.4,13,.45,.8,[16747100,16740261,16757575,11765995]);this._pool(y,yt(st,{rough:.5}),S,P=>({y:.07,s:[P.s,P.s*.9,P.s],c:P.c}),{cast:!1});let v=n(e?36:18,4.3,9,.6,1.2,[16765411,16777215,16771504,13235455]);this._pool(Ye(new je(.3,14,8,0,Math.PI*2,0,Math.PI/2),.75),Xe(st,{vc:!0,rough:.3}),v,P=>({y:.02,s:[P.s,.7*P.s,P.s],c:P.c}),{cast:!1});let E=n(e?9:4,4.5,8.5,.9,1.3,[16761558,14271231,12578534]),C=()=>new je(.42,18,9,0,Math.PI*2,0,Math.PI/2),g=C();g.rotateX(Math.PI),g.translate(0,.2,0),this._pool(g,Xe(st,{rough:.32,side:fn}),E,P=>({y:.02,s:[P.s,.5*P.s,P.s],c:P.c}));let b=C();b.translate(0,0,.42),b.rotateX(-.9),b.translate(0,.2,-.42),this._pool(b,Xe(st,{rough:.32,side:fn}),E,P=>({y:.02,s:[P.s,.5*P.s,P.s],c:P.c})),this._pool(new je(.15,16,12),Xe(16777215,{rough:.12,emissive:16773882,emissiveIntensity:.3}),E,P=>({y:.17*P.s,s:[P.s,P.s,P.s]})),this._glow(E,.2,1.1,.3,16777215);let w=n(24,30,90,10,22,[15916974,15257493,16246976]);if(this._pool(Ye(new je(1,e?36:24,e?16:10),.66,1.06,.6),vn(st,{vc:!0}),w,P=>({y:-.2*P.s,s:[P.s*1.5,P.s*.4,P.s],c:P.c}),{cast:!1}),this._fish(e?14:8),this._jelly(e?6:3),e){let P=this.own(kS()),M=this.own(new un({uniforms:{map:{value:P},time:fa.uTime,uBendY:bi.uBendY,uBendX:bi.uBendX},vertexShader:`uniform float uBendY; uniform float uBendX; varying vec2 vW; varying float vD;
          void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; vec4 mv = viewMatrix * wp; vD = -mv.z;
            mv.y -= uBendY * mv.z * mv.z; mv.x += uBendX * mv.z * mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform sampler2D map; uniform float time; varying vec2 vW; varying float vD;
          void main(){ float a = texture2D(map, vW * 0.16 + vec2(time * 0.03, time * 0.019)).r; float b = texture2D(map, vW * 0.21 + vec2(-time * 0.024, time * 0.027) + 0.37).r;
            float c = min(a, b) * 1.5 + a * b * 0.5; float fade = 1.0 - smoothstep(20.0, 90.0, vD);
            gl_FragColor = vec4(vec3(0.7, 1.0, 0.95) * c * 0.2 * fade, 1.0); }`,transparent:!0,depthWrite:!1,blending:ki,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),L=new Ae(this.own(new zt(600,600,1,150)),M);L.rotation.x=-Math.PI/2,L.position.y=.045,L.renderOrder=2,this.root.add(L),this.caustics=L}let A=this.own(Ds(128,128,P=>{let M=P.createRadialGradient(64,64,4,64,64,62);M.addColorStop(0,"rgba(255,255,255,.8)"),M.addColorStop(1,"rgba(255,255,255,0)"),P.fillStyle=M,P.fillRect(0,0,128,128)},!1)),I=new Ae(this.own(new zt(300,300)),this.own(new mi({map:A,transparent:!0,fog:!1,depthWrite:!1,toneMapped:!1})));I.renderOrder=-9,this.root.add(I),this.sprites.push({m:I,off:[40,190,-300],bob:0})}_fish(e){let t=[16752451,16765503,16743074,7317759,16777215,9365160],n=new si(this.own(Ye(new je(1,16,10),.72,1.05)),Xe(st,{vc:!0,rough:.3}),e),s=new si(this.own(new hn(1,1,4)),Xe(st,{rough:.35}),e),r=new si(this.own(new je(1,8,6)),Xe(2825530,{rough:.15}),e*2),o=new Fe,a=this.R,c=Array.from({length:e},(_,x)=>(o.setHex(t[x%t.length]),n.setColorAt(x,o),s.setColorAt(x,o),{ph:a()*6.28,sp:.22+a()*.3,y:1.8+a()*4.5,z:-a()*90,amp:9+a()*10+this.sideOff,s:.3+a()*.3}));for(let _ of[n,s,r])_.frustumCulled=!1,this.root.add(_),this.own(_);let l=new at,h=new cn,u=new O,f=new O,d=new _n;this.anim.push((_,x,m)=>{c.forEach((p,y)=>{let S=x*p.sp+p.ph,v=Math.sin(S)*p.amp,E=Math.cos(S)>=0?1:-1,C=p.z-Math.ceil((p.z-m+8)/90)*90,g=p.y+Math.sin(S*2.3)*.4;h.identity(),u.set(v,g,C),f.set(p.s*1.5,p.s*.9,p.s*.55),n.setMatrixAt(y,l.compose(u,h,f));for(let b of[0,1])u.set(v+E*p.s*.95,g+p.s*.2,C+(b?1:-1)*p.s*.4),f.setScalar(p.s*.14),r.setMatrixAt(y*2+b,l.compose(u,h,f));d.set(0,0,E>0?-Math.PI/2:Math.PI/2),h.setFromEuler(d),u.set(v-E*p.s*1.75,g,C),f.set(p.s*.8,p.s*.9,p.s*.22),s.setMatrixAt(y,l.compose(u,h,f))}),n.instanceMatrix.needsUpdate=!0,s.instanceMatrix.needsUpdate=!0,r.instanceMatrix.needsUpdate=!0})}_jelly(e){let t=this.own(new je(.7,20,10,0,Math.PI*2,0,Math.PI/2)),n=new Nt(.045,.02,1,6,6);n.translate(0,-.5,0),n.rotateX(Math.PI);let s=this.own(n),r=this.own(new je(.075,10,8)),o=[16752344,12165887,10479871,16765286],a=this.R;for(let c=0;c<e;c++){let l=new $e,h=o[c%o.length],u=this.own(Wn(h,{transparent:!0,opacity:.6,fresnel:.6,rough:.2,emissive:h,emissiveIntensity:.35,rimK:1.6})),f=this.own(Wn(h,{transparent:!0,opacity:.75,rough:.3,emissive:h,emissiveIntensity:.3,sway:.16})),d=new Ae(t,u);d.renderOrder=2,l.add(d);let _=new $e;_.rotation.x=Math.PI,l.add(_);for(let m=0;m<6;m++){let p=new Ae(s,f),y=m/6*Math.PI*2;p.position.set(Math.cos(y)*.38,0,Math.sin(y)*.38),p.scale.y=.8+m%3*.25,_.add(p)}for(let m of[-1,1]){let p=new Ae(r,Xe(2825530,{rough:.12}));p.position.set(m*.2,.26,.6),l.add(p)}let x=.9+a()*.8;l.scale.setScalar(x),this.root.add(l),this.floaters.push({g:l,x:(c%2?1:-1)*(this.sideOff+5.5+a()*9),y:3+a()*3,base:-a()*Xn,ph:a()*6,bob:.5,sway:.08,spin:0,glow:[h,3.2*x,.22,.2]})}}_scenery_space(){let e=Yt(),t=e?3:2,n=(...M)=>this._layout(...M),s=n(e?56:30,4.6,28,.4,1.6,[10129360,8352698,12037599]);this._pool(Ye(Sn(41,2,.24),.56),vn(st,{vc:!0}),s,M=>({y:.3*M.s,s:[M.s,.7*M.s,M.s],c:M.c}));let r=n(e?38:20,5.6,30,.8,2.6),o=new Jt(1,.2,8,e?32:20);o.rotateX(Math.PI/2),this._pool(Ye(o,.7,1.1),vn(11708893,{vc:!0}),r,M=>({y:.02,s:[M.s,.55,M.s]}),{cast:!1});let a=this.own(kr("rgba(52,38,104,0.62)","rgba(52,38,104,0)")),c=new Io(1,24);c.rotateX(-Math.PI/2),this._pool(c,this.own(bn(st,{map:a,transparent:!0,depthWrite:!1})),r,M=>({y:.012,s:[M.s,1,M.s]}));let l=new hn(1,1,6),h=ci([[l,[0,.8,0],[.28,1.6,.28]],[l,[.3,.5,.05],[.2,1,.2],[0,0,-.55]],[l,[-.28,.45,-.05],[.18,.9,.18],[0,0,.6]],[l,[.02,.4,.26],[.15,.8,.15],[.55,0,0]]]);l.dispose();let u=n(e?44:24,4.6,20,.5,1.4,[8255999,16752344,11967743,16774026]);this._poolByColor(Ye(h,.75,1.15),u,M=>({y:0,s:[M.s,M.s,M.s]}),M=>yt(M,{vc:!0,flat:!0,rough:.18,emissive:M,emissiveIntensity:.45,rimK:1.4})),this._glow(u,.9,3,.26);let f=n(e?10:6,9,26,1.6,3,[16777215,13625855,16767468,14998783]);this._pool(Ye(new je(1,28,12,0,Math.PI*2,0,Math.PI/2),.72,1.05),Xe(st,{vc:!0,rough:.3}),f,M=>({y:0,s:[M.s,.8*M.s,M.s],c:M.c}));let d=da(1),_=ci(Array.from({length:6},(M,L)=>{let k=L/6*Math.PI*2+.3;return[d,[Math.cos(k)*.86,.36,Math.sin(k)*.86],[.1,.12,.1]]}));d.dispose(),this._pool(_,Nn(16773288,.9),f,M=>({y:0,s:[M.s,.8*M.s,M.s]}),{cast:!1}),this._pool(new Nt(.035,.035,1,6),Xe(st,{metal:.4}),f,M=>({y:.8*M.s+.5,s:[1,1,1]})),this._pool(new je(.14,12,8),Nn(16735370,.9),f,M=>({y:.8*M.s+1.05,s:[1,1,1]}),{cast:!1}),this._glow(f,M=>.8*M.s+1.05,.5,.4,16735370);let x=new Jt(1,.06,8,40);x.rotateX(Math.PI/2),this._pool(x,Nn(8255999,.7),f,M=>({y:.22*M.s,s:[.985*M.s,M.s,.985*M.s]}),{cast:!1});let m=n(e?7:4,8,24,.9,1.5,[16735370,16752451,4033533,3523690]);this._pool(Ye(new Nt(.45,.45,2.2,20),.82),Xe(st,{vc:!0,rough:.22}),m,M=>({y:1.9*M.s,s:[M.s,M.s,M.s]})),this._pool(new je(.45,20,12,0,Math.PI*2,0,Math.PI/2),Xe(st,{rough:.2}),m,M=>({y:3*M.s,s:[M.s,2.1*M.s,M.s],c:M.c})),this._pool(new hn(.78,.95,20),Xe(st,{rough:.25}),m,M=>({y:.58*M.s,s:[M.s,M.s,M.s],c:M.c}));let p=new Jt(.455,.05,8,24);p.rotateX(Math.PI/2),this._pool(p,Xe(st),m,M=>({y:2.75*M.s,s:[M.s,M.s,M.s],c:M.c}),{cast:!1}),this._pool(new je(.2,14,10),Nn(8255999,.55,{rough:.1}),m,M=>({y:2.2*M.s,dz:.4*M.s,s:[M.s,M.s,.5*M.s]}),{cast:!1});let y=n(e?16:8,4.4,7,.8,1.3,[8255999,16752344,16774026]);this._pool(new Nt(.035,.05,1.4,6),Xe(st,{metal:.4}),y,M=>({y:.7*M.s,s:[M.s,M.s,M.s]})),this._poolByColor(new je(.16,14,10),y,M=>({y:1.5*M.s,s:[M.s,M.s,M.s]}),M=>Nn(M,.9),{cast:!1}),this._glow(y,1.5,1.5,.4);let S=n(24,34,95,8,20,[7168680,8352698,9405892]);this._pool(Ye(Sn(44,3,.16,.8),.6,1.12,.6),vn(st,{vc:!0}),S,M=>({y:-.1*M.s,s:[M.s*1.3,M.s*.7,M.s],c:M.c}),{cast:!1}),this._ufos(e?3:2);let v=Zn(404),E=e?650:350,C=new Float32Array(E*3),g=new Float32Array(E*3),b=[[1,1,1],[1,.95,.75],[.75,.9,1],[1,.8,.95]];for(let M=0;M<E;M++){let L=v()*Math.PI*2,k=-.02+v()*.98,H=Math.sqrt(1-k*k);C.set([Math.cos(L)*H*520,k*520,Math.sin(L)*H*520],M*3),g.set(b[Math.floor(v()*4)],M*3)}let w=this.own(new Dt);w.setAttribute("position",new St(C,3)),w.setAttribute("color",new St(g,3)),this.stars=new ji(w,this.own(new br({size:2.4,sizeAttenuation:!1,vertexColors:!0,fog:!1,depthWrite:!1,toneMapped:!1}))),this.stars.frustumCulled=!1,this.stars.renderOrder=-9,this.root.add(this.stars);let A=M=>this.own(Ds(64,128,(L,k,H)=>{let F=L.createLinearGradient(0,0,0,H);M.forEach((Y,G)=>F.addColorStop(G/(M.length-1),Y)),L.fillStyle=F,L.fillRect(0,0,k,H)},!1)),I=[[-190,95,-330,34,["#ffd9a0","#ffb86b","#ffe2b8","#f79a5a","#ffcf94","#ffb86b"],16769704],[150,130,-380,20,["#a8f0ff","#7bdff2","#c9f8ff","#5fc8e6"],0],[250,60,-240,13,["#ffc2e6","#ff9ed8","#ffd9ec","#f582c6"],16767468],[-90,170,-420,12,["#d2c2ff","#b69cff","#c9b6ff"],0],[40,210,-300,8,["#fff8b8","#fff38a","#ffe36b"],0]],P=this.own(new je(1,32,20));for(let[M,L,k,H,F,Y]of I){let G=new $e,Z=new Ae(P,this.own(Wn(st,{map:A(F),fog:!1,rough:.75,rimK:1.5,emissive:new Fe(F[1]).getHex(),emissiveIntensity:.16,flatWorld:!0})));if(Z.scale.setScalar(H),G.add(Z),Y){let ee=new Ae(this.own(new Jt(H*1.65,H*.13,2,64)),this.own(new mi({color:Y,fog:!1,toneMapped:!1})));ee.rotation.x=1.25,G.add(ee)}G.position.set(M,L,k),G.rotation.z=.3,this.decor.add(G)}this.anim.push(M=>{for(let L of this.decor.children)L.rotation.y+=M*.05})}_ufos(e){let t=this.own(new je(1,28,14)),n=this.own(new je(.55,20,10,0,Math.PI*2,0,Math.PI/2)),s=this.own(new je(.1,10,8)),r=this.own(new Nt(.35,1.5,4.2,20,1,!0)),o=new Float32Array(r.attributes.position.count*3);for(let l=0;l<r.attributes.position.count;l++){let h=(r.attributes.position.getY(l)+2.1)/4.2;o.set([h*.5,h*.5,h*.5],l*3)}r.setAttribute("color",new St(o,3));let a=[11967743,16752344,8255999],c=this.R;for(let l=0;l<e;l++){let h=new $e,u=new Ae(t,Xe(a[l%a.length],{rough:.2,metal:.35}));u.scale.set(1.3,.28,1.3),h.add(u);let f=new Ae(n,Is(13629695,.4));f.position.y=.15,f.renderOrder=2,h.add(f);for(let x=0;x<7;x++){let m=new Ae(s,Nn(16774026,1)),p=x/7*Math.PI*2;m.position.set(Math.cos(p)*1.05,-.06,Math.sin(p)*1.05),h.add(m)}let d=new Ae(r,this.own(bn(12580607,{vertexColors:!0,transparent:!0,depthWrite:!1,blending:ki,side:fn,opacity:.5})));d.position.y=-2.2,d.renderOrder=3,h.add(d);let _=1.1+c()*.6;h.scale.setScalar(_),this.root.add(h),this.floaters.push({g:h,x:(l%2?1:-1)*(this.sideOff+7+c()*8),y:5+c()*3,base:-c()*Xn,ph:c()*6,bob:.6,sway:.1,spin:.8,glow:[16774026,4.2*_,.16,0]})}}_arches(){let e=this.halfW+2.6;for(let t=0;t<2;t++){let n=this.makeArch(e);n.userData.base=-60-t*(Xn/2),this.root.add(n),this.arches.push(n)}}makeArch(e){let t=this.theme,n=Yt(),s=e.toFixed(2),r=this.archGeos[s]||(this.archGeos[s]={rings:t.arch.map((a,c)=>this.own(new Jt(e-c*.32,.17,n?12:8,n?72:40,Math.PI))),foot:this.own(t.id==="space"?Ye(new hn(.6,1.6,6),.75,1.15):Ye(Sn(51,n?3:2,.12),.7))}),o=new $e;t.arch.forEach((a,c)=>o.add(new Ae(r.rings[c],t.id==="space"?Nn(a,.5):Xe(a,{rough:.3}))));for(let a of[-1,1])for(let[c,l,h]of[[0,.3,1],[.8,.1,.75],[-.8,.1,.75],[.3,.9,.7]]){let u=t.id==="rainbow"?st:c>0?t.foot:t.arch[Math.abs(Math.round(c*2+l*3))%t.arch.length],f=t.id==="space"?yt(u,{vc:!0,flat:!0,rough:.18,emissive:u,emissiveIntensity:.4}):yt(u,{vc:!0,rough:t.id==="rainbow"?.9:.5,...t.id==="rainbow"?{emissive:16773878,emissiveIntensity:.25}:{}}),d=new Ae(r.foot,f);d.position.set(a*(e-.8)+c,l+(t.id==="space"?.5:0),0),d.scale.setScalar(h),o.add(d)}return Si(o)}makeBanner(e,t,n){let s=e+"|"+t.toFixed(1)+"|"+n;if(this.banners[s])return this.banners[s];let{tex:r}=eh(e,{font:'800 120px "Baloo 2", sans-serif',bg:n,color:"#ffffff",stroke:"rgba(58,35,80,0.35)",strokeW:12,w:1024,h:200,radius:60});this.own(r);let o=this.own(bn(st,{map:r,transparent:!0,side:fn}));return this.banners[s]=new Ae(this.own(new zt(t,t*200/1024)),o)}update(e,t,n=0){this.focusZ=t,fa.uTime.value=n,this.ground.position.z=Math.round((t-200)/th)*th,this.caustics&&(this.caustics.position.z=this.ground.position.z);let s=Math.round((t-160)/wf)*wf;for(let x of this.trackMeshes)x.position.z=s;this.curb.position.z=Math.round((t-160)/2)*2;let r=new at,o=new cn,a=new O,c=new O,l=new _n(0,0,0,"YXZ");for(let x of this.pools){let m=!1;for(let p=0;p<x.items.length;p++){let y=x.items[p],S=Math.ceil((y.z-t-30)/Xn);if(S===x.ns[p])continue;x.ns[p]=S;let v=x.part(y);a.set(y.x+(v.dx||0),v.y,y.z-S*Xn+(v.dz||0)),l.set(v.e?v.e[0]:0,y.r,v.e?v.e[1]:0),o.setFromEuler(l),c.set(v.s[0],v.s[1],v.s[2]),x.mesh.setMatrixAt(p,r.compose(a,o,c)),m=!0}m&&(x.mesh.instanceMatrix.needsUpdate=!0)}for(let x of this.arches){let m=Math.ceil((x.userData.base-t-30)/Xn);x.position.z=x.userData.base-m*Xn,x.visible=!this.hideArchesBefore||x.position.z>this.hideArchesBefore}let h=this.glows;h.begin();for(let x of this.floaters){let m=x.base-Math.ceil((x.base-t-20)/Xn)*Xn;x.g.position.set(x.x,x.y+Math.sin(n*1.3+x.ph)*x.bob,m),x.g.rotation.z=Math.sin(n+x.ph)*x.sway,x.spin&&(x.g.rotation.y+=e*x.spin),x.glow&&m<t+10&&m>t-150&&h.add(x.x,x.g.position.y+x.glow[3],m,x.glow[0],x.glow[1],x.glow[2])}for(let x of this.glowItems){let m=x.z-Math.ceil((x.z-t-30)/Xn)*Xn;m>t+10||m<t-150||h.add(x.x,x.y,m,x.c,x.size,x.a*(.85+.15*Math.sin(n*2+x.x)))}h.commit();for(let x of this.anim)x(e,n,t);let u=this.camera.position;this.sky.position.copy(u),this.stars&&this.stars.position.copy(u);for(let x of this.sprites)x.m.position.set(u.x+x.off[0],u.y+x.off[1]+(x.bob?Math.sin(n*.5)*x.bob:0),u.z+x.off[2]),x.m.lookAt(u);this.decor.position.set(u.x*.9,0,u.z*.92);let f=this.sunLight.target.position.set(0,0,t-36),d=f.dot(this.lightX),_=f.dot(this.lightY);f.addScaledVector(this.lightX,Math.round(d/this.texel[0])*this.texel[0]-d),f.addScaledVector(this.lightY,Math.round(_/this.texel[1])*this.texel[1]-_),this.sunLight.position.copy(f).addScaledVector(this.sunDir,110),this.sunLight.target.updateMatrixWorld(),this.kick.target.position.set(0,1,t-12),this.kick.position.set(26,16,t-46),this.kick.target.updateMatrixWorld()}};var Ns=[{id:"meo",name:"Mèo Cam",kind:"cat",color:16752451,belly:16773340,accent:16743074,shoe:4033533,css:"#ff9f43",desc:"Nhanh nhẹn, thích nhảy thật cao"},{id:"tho",name:"Thỏ Hồng",kind:"bunny",color:16752324,belly:16774136,accent:16735370,shoe:3523690,css:"#ff8fbd",desc:"Tai dài, chân chạy thoăn thoắt"},{id:"gau",name:"Gấu Nâu",kind:"bear",color:12617042,belly:16178356,accent:8014372,shoe:16763197,css:"#c08552",desc:"Khoẻ mạnh, không ngại vật cản"},{id:"khung",name:"Khủng Long Xanh",kind:"dino",color:6279272,belly:14874536,accent:16747586,shoe:10182117,css:"#4fc463",desc:"Đuôi dài, dũng cảm vô cùng"}],BS=Ye(new je(1,36,24),.74,1.04,.9),zS=Ye(new je(1,20,14),.74,1.04,.9),HS=new je(1,16,12),GS=new je(1,10,8),VS=Ye(new Ln(.085,.22,5,14),.8,1.02),WS=Ye(new Ln(.1,.16,5,14),.78,1.02),O0=Ye(new Ln(.085,.36,5,14),.82,1.04),F0=Ye(new Ln(.065,.2,5,12),.82,1.02),ga=Ye(new hn(1,1,20,4),.8,1.04),XS=new Jt(.055,.017,8,18,Math.PI),qS=new gi(.1,.07,.03),YS=new zt(1.3,1.3),$S=new Jt(.34,.05,6,18),Cf=null;function JS(i){let e=i.naturalWidth||i.width,t=i.naturalHeight||i.height,n=Math.round(Math.max(e,t)*.045)+3,s=e+n*2,r=t+n*2,o=document.createElement("canvas");o.width=s,o.height=r;let a=o.getContext("2d");a.drawImage(i,n,n),a.globalCompositeOperation="source-in",a.fillStyle="#ffffff",a.fillRect(0,0,s,r);let c=document.createElement("canvas");c.width=s,c.height=r;let l=c.getContext("2d"),h=n*.75;for(let u=0;u<20;u++)l.drawImage(o,Math.cos(u/20*Math.PI*2)*h,Math.sin(u/20*Math.PI*2)*h);return l.drawImage(i,n,n),c}var ih=class{constructor(e){this.def=e,this.root=new $e,this.pivot=new $e,this.root.add(this.pivot),this.phase=Math.random()*6,this.time=Math.random()*5,this.blinkT=1+Math.random()*3,this.spin=0,this.baseYaw=0,this.wasStumble=!1,Cf||(Cf=bn(16777215,{map:kr(),transparent:!0,depthWrite:!1}));let t=new Ae(YS,Cf);t.userData.noShadow=!0,t.rotation.x=-Math.PI/2,t.position.y=.03,t.renderOrder=1,this.root.add(t),this.shadow=t,e.img?this._buildImage(e):this._buildMesh(e),this.headY=e.img?this.spriteH+.15:1.62,this._buildDizzy(),Si(this.root)}_buildMesh(e){let t=new $e;this.pivot.add(t),this.body=t;let n=Yt()?BS:zS,s=Yt()?HS:GS,r=m=>yt(m,{vc:!0,rough:.66,rimK:1.5}),o=(m,p,y,S,v,E,C)=>{let g=new Ae(p,C||r(y));return g.position.set(S[0],S[1],S[2]),v&&g.scale.set(v[0],v[1],v[2]),E&&g.rotation.set(E[0],E[1],E[2]),m.add(g),g},a=(m,p,y,S,v)=>o(m,v?s:n,p,y,S,null,v),c=(m,p=.2)=>Xe(m,{rough:p});a(t,e.color,[0,.6,0],[.36,.4,.33]),a(t,e.belly,[0,.57,.13],[.26,.3,.23]);let l=new $e;l.position.set(0,1.1,0),t.add(l),this.head=l,a(l,e.color,[0,0,0],[.42,.39,.39]),this.eyes=[];for(let m of[-1,1]){let p=new $e;p.position.set(.15*m,.03,.31),l.add(p),this.eyes.push(p),a(p,16777215,[0,0,0],[.108,.128,.07],c(16777215,.25)),a(p,2825530,[.008*m,-.008,.04],[.08,.098,.045],c(2825530,.08));let y=a(p,16777215,[.03,.04,.078],[.03,.03,.02],bn(16777215)),S=a(p,16777215,[-.028,-.035,.08],[.014,.014,.01],bn(16777215));y.userData.noShadow=S.userData.noShadow=!0;let v=a(l,16748465,[.25*m,-.115,.285],[.075,.048,.03],yt(16744360,{transparent:!0,opacity:.55,depthWrite:!1,rough:.9,rimK:0}));v.renderOrder=1}let h=o(l,XS,6958151,[0,-.13,.37],null,[0,0,Math.PI],yt(6958151,{rough:.5}));if(e.kind==="cat"){for(let p of[-1,1])o(l,ga,e.color,[.24*p,.37,-.02],[.14,.3,.1],[0,0,-.35*p]),o(l,ga,16757703,[.235*p,.35,.035],[.075,.18,.03],[0,0,-.35*p]);a(l,16743074,[0,-.05,.39],[.04,.03,.03],c(16743074));let m=new $e;m.position.set(0,.42,-.28),t.add(m),this.tail=m,o(m,F0,e.color,[0,.08,-.1],null,[-.9,0,0]),o(m,F0,e.color,[0,.3,-.2],null,[-.2,0,0]),a(m,16777215,[0,.46,-.21],[.075,.075,.075])}else if(e.kind==="bunny"){this.ears=[];for(let m of[-1,1]){let p=new $e;p.position.set(.14*m,.3,-.02),p.rotation.z=-.14*m,l.add(p),this.ears.push(p),o(p,O0,e.color,[0,.26,0],[1,1,.7]),o(p,O0,16765409,[0,.26,.045],[.55,.82,.35])}a(l,16740250,[0,-.05,.39],[.045,.035,.03],c(16740250)),o(l,qS,16777215,[0,-.205,.345],null,null,c(16777215,.3)),h.position.y=-.15,a(t,16777215,[0,.42,-.33],[.13,.13,.13])}else if(e.kind==="bear"){for(let m of[-1,1])a(l,e.color,[.27*m,.28,-.03],[.13,.13,.08]),a(l,e.belly,[.27*m,.28,.03],[.075,.075,.05]);a(l,e.belly,[0,-.12,.31],[.17,.12,.11]),a(l,3810128,[0,-.07,.415],[.06,.045,.04],c(3810128,.12)),h.position.set(0,-.17,.41),a(t,e.color,[0,.42,-.32],[.09,.09,.09])}else if(e.kind==="dino"){let m=[[.4,-.05,.1,l],[.3,-.26,.09,l],[.12,-.37,.075,l],[.88,-.26,.09,t],[.66,-.36,.085,t],[.44,-.36,.075,t]];for(let[y,S,v,E]of m)o(E,ga,e.accent,[0,y,S],[v,v*1.8,v*.6],[Math.atan2(S-0,E===t?y-.6:y),0,0]);for(let y of[-1,1])a(l,2825530,[.07*y,-.06,.38],[.022,.018,.015],c(2825530));let p=new $e;p.position.set(0,.42,-.25),t.add(p),this.tail=p,o(p,ga,e.color,[0,-.08,-.3],[.17,.62,.17],[-1.85,0,0])}let u=new $e,f=e.kind==="bunny",d=new Ae(n,Is(14677759,.1,.8));d.scale.set(.6,f?.9:.6,.6),d.position.y=f?.27:.03,d.renderOrder=2,u.add(d);let _=new Ae(s,bn(16777215,{transparent:!0,opacity:.7,depthWrite:!1}));_.scale.set(.09,.17,.04),_.position.set(.3,.3,.44),_.rotation.z=-.5,_.renderOrder=3,u.add(_);let x=new Ae($S,Xe(16777215,{rough:.2,metal:.3}));x.rotation.x=Math.PI/2,x.position.y=-.36,u.add(x),u.visible=!1,l.add(u),this.helmet=u,this.arms=[],this.legs=[];for(let m of[-1,1]){let p=new $e;p.position.set(.3*m,.82,0),t.add(p),this.arms.push(p),o(p,VS,e.color,[.03*m,-.15,0],null,[0,0,.18*m]),a(p,e.belly,[.06*m,-.3,0],[.085,.085,.085]);let y=new $e;y.position.set(.15*m,.34,0),t.add(y),this.legs.push(y),o(y,WS,e.color,[0,-.12,0]),a(y,e.shoe,[0,-.27,.06],[.12,.08,.17],Xe(e.shoe,{rough:.3})),a(y,16777215,[0,-.31,.06],[.125,.03,.175],Xe(16777215,{rough:.35}))}}_buildImage(e){let t=new $e;this.pivot.add(t),this.body=t;let n=JS(e.img),s=new ln(n);s.colorSpace=It,s.anisotropy=4;let r=n.width/n.height,o=1.75,a=o*r;a>1.9&&(a=1.9,o=a/r);let c=bn(16777215,{map:s,transparent:!0,alphaTest:.06,side:fn}),l=new Ae(new zt(a,o),c);l.position.y=o/2,l.castShadow=!0,t.add(l),this.sprite=l,this.spriteH=o,this.eyes=[]}_buildDizzy(){let e=new $e;e.position.y=this.headY+.12,e.visible=!1;for(let t=0;t<3;t++){let n=new Ae(Ls(),Xe(16765503,{rough:.22,emissive:14256640,emissiveIntensity:.5}));n.scale.setScalar(.32),n.userData.noShadow=!0;let s=t/3*Math.PI*2;n.position.set(Math.cos(s)*.38,0,Math.sin(s)*.38),e.add(n)}this.root.add(e),this.dizzy=e}setTag(e,t){if(this.tag&&(this.root.remove(this.tag),this.tag=null),!e)return;let{tex:n,aspect:s}=eh(e,{font:'800 56px "Baloo 2", sans-serif',bg:t,color:"#ffffff",pad:26,radius:44}),r=new Ss(Ql(new Zi({map:n,depthWrite:!1,toneMapped:!1}))),o=.34;r.scale.set(o*s,o,1),r.position.y=this.headY+.42,this.root.add(r),this.tag=r}setGear(e){this.helmet&&(this.helmet.visible=e==="ocean"||e==="space")}setMarker(e,t=16765503){if(e&&(!this.marker||this.markerColor!==t)){this.marker&&this.root.remove(this.marker),this.markerColor=t;let n=new Ae(ga,Xe(t,{vc:!0,rough:.25,emissive:t,emissiveIntensity:.35}));n.scale.set(.16,.26,.16),n.rotation.x=Math.PI,n.userData.noShadow=!0,this.root.add(n),this.marker=n}this.marker&&(this.marker.visible=e)}setFacing(e){this.baseYaw=e==="away"&&!this.def.img?Math.PI:0}animate(e,t){let n=t.mode||"idle",s=t.speed||0,r=t.stumble||0;this.time+=e,r>0&&!this.wasStumble&&(this.spin=Math.PI*2),this.wasStumble=r>0,this.spin=Ze(this.spin,0,4.5,e),this.pivot.rotation.y=this.baseYaw+this.spin+(t.yaw||0),this.pivot.rotation.z=Ze(this.pivot.rotation.z,Ht(-(t.laneV||0)*.05,-.32,.32),10,e),this.dizzy.visible=r>0,r>0&&(this.dizzy.rotation.y+=e*7),this.marker&&(this.marker.position.y=this.headY+.45+Math.abs(Math.sin(this.time*4))*.18),this.tag&&(this.tag.position.y=this.headY+.42),this.shadow.scale.setScalar(Ht(1-(t.y||0)*.25,.5,1)*(Yt()?.85:1)),this.shadow.position.y=.03-(t.y||0);let o=n==="run"?Ht(.35+s/14,.3,1.25):0;this.phase+=e*(n==="run"?1.3+s*.12:0)*Math.PI*2;let a=Math.sin(this.phase);if(this.def.img)return this._animImage(e,t,n,o,a);let c=0,l=0,h=0,u=0,f=0,d=0,_=0;if(n==="run")t.slide?(h=-1.35,u=-1.2,f=.7,d=.7,c=-.3,l=-.95,_=.4):t.air?(h=-1,u=-.3,f=-.5,d=-.5,_=1.9,l=.08):(h=a*.95*o,u=-h,f=-a*.85*o,d=-f,c=Math.abs(a)*.07*o,l=.13*o,_=.1);else if(n==="cheer"){let p=Math.sin(this.time*9);c=Math.max(0,p)*.32,_=2.5+p*.3,h=u=-.35*Math.max(0,p)}else if(n==="clap"){let p=Math.sin(this.time*15);f=d=-1.15,_=-.38-.18*p,c=.02*Math.abs(p)}else c=Math.sin(this.time*2.2)*.015,f=Math.sin(this.time*1.6)*.08,d=-f;let x=this.body;x.position.y=Ze(x.position.y,c,18,e),x.rotation.x=Ze(x.rotation.x,l,12,e),this.legs[0].rotation.x=Ze(this.legs[0].rotation.x,h,22,e),this.legs[1].rotation.x=Ze(this.legs[1].rotation.x,u,22,e),this.arms[0].rotation.x=Ze(this.arms[0].rotation.x,f,18,e),this.arms[1].rotation.x=Ze(this.arms[1].rotation.x,d,18,e),this.arms[0].rotation.z=Ze(this.arms[0].rotation.z,-_,12,e),this.arms[1].rotation.z=Ze(this.arms[1].rotation.z,_,12,e),this.tail&&(this.tail.rotation.y=Math.sin(this.time*(n==="run"?9:4))*.35),this.ears&&this.ears.forEach((p,y)=>{p.rotation.x=-.3*o+Math.sin(this.phase+y)*.12*o}),this.head.rotation.x=Ze(this.head.rotation.x,n==="run"&&!t.slide?-.1*o:0,8,e),this.blinkT-=e;let m=this.blinkT<.12;this.blinkT<0&&(this.blinkT=2.2+Math.random()*3);for(let p of this.eyes)p.scale.y=m?.15:1}_animImage(e,t,n,s,r){let o=0,a=0,c=1,l=0;if(n==="run")t.slide?(c=.6,l=-.5):t.air?c=1.07:(o=Math.abs(r)*.13*s,a=r*.1*s,c=1-(1-Math.abs(r))*.05*s);else if(n==="cheer"){let u=Math.sin(this.time*9);o=Math.max(0,u)*.35,a=Math.sin(this.time*4)*.08}else n==="clap"?a=Math.sin(this.time*7)*.07:c=1+Math.sin(this.time*2.2)*.02;let h=this.body;h.position.y=Ze(h.position.y,o,18,e),h.rotation.z=Ze(h.rotation.z,a,14,e),h.rotation.x=Ze(h.rotation.x,l,12,e),h.scale.y=Ze(h.scale.y,c,16,e)}dispose(){this.root.traverse(e=>{e.isSprite&&e.material.map&&(e.material.map.dispose(),e.material.dispose()),e===this.sprite&&(e.material.map.dispose(),e.material.dispose(),e.geometry.dispose())})}};function sh(i){if(i.img)return`<img alt="" src="${i.image}">`;let e=i.css;return`<svg viewBox="0 0 64 64" aria-hidden="true">${{cat:`<path d="M14 22 L18 4 L30 16Z M50 22 L46 4 L34 16Z" fill="${e}" stroke="#3a2350" stroke-width="3" stroke-linejoin="round"/>`,bunny:`<ellipse cx="23" cy="8" rx="6" ry="13" fill="${e}" stroke="#3a2350" stroke-width="3"/><ellipse cx="41" cy="8" rx="6" ry="13" fill="${e}" stroke="#3a2350" stroke-width="3"/>`,bear:`<circle cx="14" cy="16" r="8" fill="${e}" stroke="#3a2350" stroke-width="3"/><circle cx="50" cy="16" r="8" fill="${e}" stroke="#3a2350" stroke-width="3"/>`,dino:'<path d="M26 10 L32 0 L38 10Z" fill="#ff8c42" stroke="#3a2350" stroke-width="3" stroke-linejoin="round"/>'}[i.kind]||""}<circle cx="32" cy="36" r="24" fill="${e}" stroke="#3a2350" stroke-width="3"/><circle cx="24" cy="34" r="4.5" fill="#2b1d3a"/><circle cx="40" cy="34" r="4.5" fill="#2b1d3a"/><circle cx="25.5" cy="32.5" r="1.5" fill="#fff"/><circle cx="41.5" cy="32.5" r="1.5" fill="#fff"/><circle cx="17" cy="43" r="4" fill="#ff8fb1" opacity=".8"/><circle cx="47" cy="43" r="4" fill="#ff8fb1" opacity=".8"/><path d="M27 44 Q32 49 37 44" fill="none" stroke="#6a2c47" stroke-width="3" stroke-linecap="round"/></svg>`}var k0=2.5,B0=15,ZS=6.5,KS=8,z0={short:650,medium:1300,long:1950},Us=9,H0={easy:[38,50],normal:[30,42],hard:[24,34]},jS={easy:[8.6,10.2],normal:[10.4,12.2],hard:[12.2,13.8]},QS={easy:[.55,.8],normal:[.7,.9],hard:[.82,.97]},eM={easy:{fullLog:3,fullBar:3,log:2,bar:2,boxes2:1,box:2,stars:2,mixed:0},normal:{fullLog:2,fullBar:2,log:2,bar:2,boxes2:2,box:2,stars:1,mixed:1},hard:{fullLog:1,fullBar:1,log:2,bar:2,boxes2:3,box:1,stars:1,mixed:2}},tM={lane:0,run:0,jump:!1,crouch:!1,boost:!1};function G0(i,e,t,n,s){return{def:i,isPlayer:e,lane:t,d:n,track:s,idx:0,x:Rn[t+1],laneV:0,y:0,vy:0,speed:0,slideT:0,stumbleT:0,invulnT:0,boostT:0,jumpBuf:0,finished:!1,finishTime:0,ai:null,meter:0,starCount:0,bumps:0}}var _a=class{constructor({length:e="short",difficulty:t="easy",seed:n=Date.now()&65535,playerDefs:s,rivalDefs:r,physics:o,bounces:a=!1}){this.length=z0[e]||z0.short,this.diff=H0[t]?t:"easy",this.rand=Zn(n),this.grav=o&&o.grav||24,this.jumpV=o&&o.jumpV||8.6,this.airT=2*this.jumpV/this.grav,this.apex=this.jumpV*this.jumpV/(2*this.grav),this.bounceV=Math.sqrt(2*this.grav*3.3),this.hasBounces=!!a,this.time=0,this.started=!1,this.practice=!0,this.stars=[],this.obstacles=[],this.pads=[],this.bounces=[],this.players=s.map((l,h)=>G0(l,!0,0,0,h)),this.tracks=this.players.length,this.player=this.players[0],this.racers=[...this.players];let c=(l,h,u,f)=>{let d=G0(l,!1,h,u,f),[_,x]=jS[this.diff],[m,p]=QS[this.diff];d.ai={base:_+this.rand()*(x-_),skill:m+this.rand()*(p-m),ph:this.rand()*6,wob:.4+this.rand()*.5,lastO:null,ok:!0,dodge:h,wander:2+this.rand()*3},this.racers.push(d)};if(this.tracks===1){let l=[[-1,1],[1,1],[-1,3.6],[1,3.6]];r.forEach((h,u)=>c(h,l[u%4][0],l[u%4][1],0))}else r.slice(0,2).forEach((l,h)=>c(l,h===0?-1:1,1,h));this.racers.forEach((l,h)=>{l.idx=h}),this._generate()}_generate(){let e=this.rand,t=this.length,[n,s]=H0[this.diff],r={...eM[this.diff],bubble:this.hasBounces?2:0},o=Object.keys(r),a=o.reduce((v,E)=>v+r[E],0),c=()=>{let v=e()*a;for(let E of o)if(v-=r[E],v<0)return E;return"stars"},l=()=>Math.floor(e()*3)-1,h=v=>{let E=[-1,0,1].filter(C=>C!==v);return E[Math.floor(e()*E.length)]},u=(v,E,C)=>this.obstacles.push({d:v,lane:E,type:C,hit:0,passed:0,hitT:[-9,-9],color:Math.floor(e()*5)}),f=(v,E,C)=>this.stars.push({d:v,lane:E,h:C,taken:0}),d=(v,E,C,g=.9,b=2.2)=>{for(let w=0;w<C;w++)f(v+w*b,E,g)},_=this.apex/1.54,x=this.airT/.717,m=(v,E)=>{[[-2.6,1.3],[-1.2,2],[0,2.3],[1.2,2],[2.6,1.3]].forEach(([C,g])=>f(v+C*x,E,.9+(g-.9)*_))},p=["fullLog","fullBar","box"];this.hasBounces&&p.push("bubble");let y=48,S=0;for(;y<t-30;){switch(S<p.length?p[S]:c()){case"fullLog":u(y,Us,"log"),m(y,l());break;case"fullBar":u(y,Us,"bar"),d(y-4.4,l(),5,.55);break;case"log":{let C=l();u(y,C,"log"),m(y,C),d(y-8,h(C),4);break}case"bar":{let C=l();u(y,C,"bar"),d(y-4.4,C,5,.55);break}case"boxes2":{let C=S<p.length?1:l();for(let g of[-1,0,1])g!==C&&u(y,g,"box");d(y-6,C,5);break}case"box":{let C=S<p.length?0:l();u(y,C,"box"),d(y-6,h(C),5);break}case"mixed":{let C=[-1,0,1].sort(()=>e()-.5);u(y,C[0],"log"),u(y,C[1],"bar"),u(y,C[2],"box"),m(y,C[0]);break}case"bubble":{let C=S<p.length?0:l();this.bounces.push({d:y,lane:C,used:0,popT:[-9,-9]});let g=2*this.bounceV/this.grav;for(let b=1;b<=6;b++){let w=g*b/7;f(y+10*w,C,Math.max(.9,this.bounceV*w-.5*this.grav*w*w+.8))}d(y-7,C,3);break}default:{let C=l();for(let g=0;g<9;g++)g%3===0&&g&&(C=h(C)),f(y-8+g*2.2,C,.9)}}let E=n+e()*(s-n);S%4===2&&this.pads.push({d:y+E*.5,lane:l(),used:0}),y+=E,S++}this.obstacles.sort((v,E)=>v.d-E.d),this.stars.sort((v,E)=>v.d-E.d)}start(){this.started=!0,this.practice=!1,this.time=0}update(e,t){let n=[];this.started&&(this.time+=e);let s=this.tracks===2;this.players.forEach((r,o)=>{let a=t[o]||tM;r.lane=Ht(a.lane|0,-1,1);let c=k0+(B0-k0)*Ht(a.run,0,1);if(a.jump&&(r.jumpBuf=.28),r.jumpBuf>0&&r.y<=.01&&r.stumbleT<=0&&(r.vy=this.jumpV,r.jumpBuf=0,r.slideT=0,n.push({t:"jump",p:o})),r.jumpBuf-=e,a.crouch&&(r.y>.3?r.vy=Math.min(r.vy,-9):(r.slideT<=0&&n.push({t:"slide",p:o}),r.slideT=Math.max(r.slideT,r.slideT>0?.25:.85))),a.boost&&!this.practice&&(r.meter>=1?(r.meter=0,r.boostT=3.2,n.push({t:"boost",p:o})):n.push({t:"needstars",p:o})),r.slideT>0&&(c*=.92),s&&this.started){let l=this.players[1-o];if(!l.finished&&!r.finished){let h=l.d-r.d;h>1?c*=1+Ht((h-1)/8,0,.4):h<-3&&(c*=1-Ht((-h-3)/8,0,.45),h<-10&&(c=Math.min(c,l.speed+.3)))}}this._physics(r,e,this.started&&!r.finished?c:r.finished?Math.max(4,r.speed*.98):c)});for(let r of this.racers)r.isPlayer||this._ai(r,e);if(!this.started)return n;for(let r of this.racers){let o=1<<r.idx;for(let a of this.obstacles){if(a.d<r.d-1)continue;if(a.d>r.d+1)break;if(a.hit&o||Math.abs(a.d-r.d)>.75||a.lane!==Us&&Math.abs(r.x-Rn[a.lane+1])>1.15)continue;if(a.type==="log"?r.y>.42:a.type==="bar"?r.slideT>0||r.y>1.95:r.y>2.05){r.isPlayer&&!(a.passed&o)&&(a.passed|=o,n.push({t:"nice",p:r.track}));continue}r.invulnT>0||(a.hit|=o,a.hitT[r.track]=this.time,r.stumbleT=1,r.invulnT=1.6,r.boostT=0,r.slideT=0,r.isPlayer&&(r.bumps++,n.push({t:"bump",p:r.track})))}for(let a of this.pads)Math.abs(a.d-r.d)<1.2&&Math.abs(r.x-Rn[a.lane+1])<1.1&&!(a.used&o)&&(a.used|=o,r.boostT=Math.max(r.boostT,1.6),r.isPlayer&&n.push({t:"pad",p:r.track}));for(let a of this.bounces)Math.abs(a.d-r.d)<1&&Math.abs(r.x-Rn[a.lane+1])<1.1&&r.y<.3&&!(a.used&o)&&(a.used|=o,a.popT[r.track]=this.time,r.vy=this.bounceV,r.slideT=0,r.jumpBuf=0,r.isPlayer&&n.push({t:"bounce",p:r.track}))}for(let r of this.players){let o=1<<r.track;for(let a of this.stars){if(a.d<r.d-1.2)continue;if(a.d>r.d+1.2)break;if(a.taken&o)continue;let c=r.slideT>0?.45:r.y+.8;if(Math.abs(r.x-Rn[a.lane+1])<1.05&&Math.abs(c-a.h)<1){a.taken|=o,r.starCount++;let l=r.meter;r.meter=Math.min(1,r.meter+1/KS),n.push({t:"star",p:r.track,s:a}),l<1&&r.meter>=1&&n.push({t:"meterfull",p:r.track})}}}for(let r of this.racers)!r.finished&&r.d>=this.length&&(r.finished=!0,r.finishTime=this.time-(r.d-this.length)/Math.max(1,r.speed),r.isPlayer&&n.push({t:"finish",p:r.track}));return n}_physics(e,t,n){e.stumbleT>0&&(n*=.35),e.boostT>0&&(n=Math.max(n,B0)+ZS),e.speed=n>e.speed?Ze(e.speed,n,e.boostT>0?4:1.9,t):Ze(e.speed,n,e.stumbleT>0?6:2.4,t),this.started&&!this.practice&&(e.d+=e.speed*t);let s=Ze(e.x,Rn[e.lane+1],11,t);e.laneV=(s-e.x)/Math.max(t,.001),e.x=s,e.vy-=this.grav*t,e.y+=e.vy*t,e.y<=0&&(e.y=0,e.vy=0),e.slideT-=t,e.stumbleT-=t,e.invulnT-=t,e.boostT-=t}_ai(e,t){let n=e.ai;if(this.practice||!this.started){this._physics(e,t,0);return}let s=this.players[e.track]||this.player,r=s.d-e.d,o=n.base*(1+Ht(r/70,-.3,.25))*(1+.06*Math.sin(this.time*n.wob+n.ph));s.finished&&(o=n.base);let a=null;for(let c of this.obstacles)if(!(c.d<e.d+.5)){if(c.d>e.d+16)break;if(c.lane===Us||c.lane===e.lane){a=c;break}}if(a&&a!==n.lastO&&(n.lastO=a,n.ok=this.rand()<n.skill,a.type==="box")){let c=new Set(this.obstacles.filter(h=>Math.abs(h.d-a.d)<3&&h.type==="box").map(h=>h.lane)),l=[-1,0,1].filter(h=>!c.has(h));n.dodge=l.length?l.sort((h,u)=>Math.abs(h-e.lane)-Math.abs(u-e.lane))[0]:e.lane}if(a&&n.ok){let c=a.d-e.d;a.type==="log"&&c<1.2+e.speed*this.airT*.5&&e.y<=.01&&(e.vy=this.jumpV,e.slideT=0),a.type==="bar"&&c<2.4+e.speed*.12&&(e.slideT=Math.max(e.slideT,.5)),a.type==="box"&&c<12&&(e.lane=n.dodge)}if(n.wander-=t,n.wander<0&&!a){n.wander=2.5+this.rand()*4;let c=Math.floor(this.rand()*3)-1;!this.obstacles.some(h=>h.d>e.d&&h.d<e.d+22&&(h.lane===c||h.lane===Us)&&h.type==="box")&&(e.lane=c)}this._physics(e,t,o)}rank(e=this.player){let t=1;for(let n of this.racers)n!==e&&(e.finished?n.finished&&n.finishTime<e.finishTime&&t++:(n.finished||n.d>e.d)&&t++);return t}get allPlayersFinished(){return this.players.every(e=>e.finished)}results(){let e=t=>t.finished?t.finishTime:this.time+(this.length-t.d)/Math.max(5,t.ai?t.ai.base:t.speed);return this.racers.map(t=>({R:t,t:e(t)})).sort((t,n)=>t.t-n.t).map((t,n)=>({...t,place:n+1}))}get progress(){return Ht(this.player.d/this.length,0,1)}};var xa=new O;function jn(i,e,t,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;xa.copy(e),xa[n]=0,xa.normalize();let l=.5*o/(o+a),h=1-xa.angleTo(i)/c;return Math.sign(xa[t])===1?h*l:a/(o+a)+l+l*(1-h)}var Mi=class i extends gi{constructor(e=1,t=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new O,l=new O,h=new O(e,t,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,d=this.attributes.uv.array,_=u.length/6,x=new O,m=.5/o;for(let p=0,y=0;p<u.length;p+=3,y+=2)switch(c.fromArray(u,p),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),u[p+0]=h.x*Math.sign(c.x)+l.x*r,u[p+1]=h.y*Math.sign(c.y)+l.y*r,u[p+2]=h.z*Math.sign(c.z)+l.z*r,f[p+0]=l.x,f[p+1]=l.y,f[p+2]=l.z,Math.floor(p/_)){case 0:x.set(1,0,0),d[y+0]=jn(x,l,"z","y",r,n),d[y+1]=1-jn(x,l,"y","z",r,t);break;case 1:x.set(-1,0,0),d[y+0]=1-jn(x,l,"z","y",r,n),d[y+1]=1-jn(x,l,"y","z",r,t);break;case 2:x.set(0,1,0),d[y+0]=1-jn(x,l,"x","z",r,e),d[y+1]=jn(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),d[y+0]=1-jn(x,l,"x","z",r,e),d[y+1]=1-jn(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),d[y+0]=1-jn(x,l,"x","y",r,e),d[y+1]=1-jn(x,l,"y","x",r,t);break;case 5:x.set(0,0,-1),d[y+0]=jn(x,l,"x","y",r,e),d[y+1]=1-jn(x,l,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var Rf=[16748472,9423359,16767083,12100351,9429936],nM=[16777215,16735370,4033533,16777215,10182117],rh=150,Pf=220,V0={rainbow:{log:{body:11826239,cap:15976843,deco:6279272,shape:"leaf"},bar:{post:["#ffffff","#3d8bfd"],rail:["#ffffff","#ff5c8a"],knob:16765503,flags:ma,flag:"pennant"},box:"gift",pad:["#ff5c5c","#ffa53d","#ffd93d","#5fd068","#3d8bfd","#9b5de5"]},ocean:{log:{body:16748395,cap:16765112,deco:16740261,shape:"ball"},bar:{post:["#d9f7f2","#3aa6a0"],rail:["#8ee6a8","#2fb872"],knob:16777215,flags:[3127410,5755274,9365160],flag:"weed"},box:"chest",pad:["#1c8ec9","#3fc1d8","#7fe3dd","#d6fbf6"]},space:{log:{body:7035829,cap:8255999,deco:8255999,shape:"crystal"},bar:{post:["#ffffff","#7a6cff"],rail:["#ff9ed8","#7df9ff"],knob:8255999,flags:[8255999,16752344,16774026],flag:"orb"},box:"rock",pad:["#5a4bd1","#9b7bff","#ff9ed8","#7df9ff"]}};function W0(i,e,t=6){let n=document.createElement("canvas");n.width=64,n.height=64;let s=n.getContext("2d");s.fillStyle=i,s.fillRect(0,0,64,64),s.fillStyle=e;for(let o=-2;o<t+2;o++){s.beginPath();let a=o*64/t;s.moveTo(a,0),s.lineTo(a+64/t/1.6,0),s.lineTo(a+64/t/1.6+32,64),s.lineTo(a+32,64),s.fill()}let r=new ln(n);return r.colorSpace=It,r.wrapS=r.wrapT=fi,r}function If(i){let e=document.createElement("canvas");e.width=e.height=128;let t=e.getContext("2d"),n={log:"#35c46a",bar:"#3d8bfd",box:"#ff9f43"}[i];t.fillStyle="#ffffff",t.beginPath(),t.arc(64,64,62,0,7),t.fill(),t.fillStyle=n,t.beginPath(),t.arc(64,64,54,0,7),t.fill(),t.strokeStyle="#ffffff",t.fillStyle="#ffffff",t.lineWidth=14,t.lineCap="round",t.lineJoin="round";let s=(o,a,c,l)=>{t.beginPath(),t.moveTo(o,a),t.lineTo(c,l),t.stroke();let h=Math.atan2(l-a,c-o);t.beginPath(),t.moveTo(c+Math.cos(h)*6,l+Math.sin(h)*6),t.lineTo(c+Math.cos(h+2.4)*26,l+Math.sin(h+2.4)*26),t.lineTo(c+Math.cos(h-2.4)*26,l+Math.sin(h-2.4)*26),t.closePath(),t.fill()};i==="log"?s(64,96,64,34):i==="bar"?s(64,32,64,94):(s(58,64,24,64),s(70,64,104,64));let r=new ln(e);return r.colorSpace=It,r}function iM(i){let e=document.createElement("canvas");e.width=128,e.height=256;let t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,256);i.forEach((r,o)=>n.addColorStop(o/(i.length-1),r)),t.fillStyle=n,t.fillRect(0,0,128,256),t.fillStyle="rgba(255,255,255,0.9)";for(let r=20;r<256;r+=80)t.beginPath(),t.moveTo(20,r+50),t.lineTo(64,r),t.lineTo(108,r+50),t.lineTo(108,r+72),t.lineTo(64,r+26),t.lineTo(20,r+72),t.closePath(),t.fill();let s=new ln(e);return s.colorSpace=It,s}var oh=class{constructor(e){this.world=e,this.scene=e.scene,this.group=new $e,this.scene.add(this.group),this.static=new $e,this.scene.add(this.static),this.shadowMat=bn(16777215,{map:kr("rgba(40,20,60,0.35)"),transparent:!0,depthWrite:!1}),this.iconMats={log:If("log"),bar:If("bar"),box:If("box")},this.icons=[],this.padGeo=new zt(1.9,3.6),this.padPool=[],this.bubblePool=[],this.pools={log:[],logF:[],bar:[],barF:[],box:[]},this.used={},this.owned=[],this.G={},this.starMesh=new si(Ls(),Xe(16765503),Pf),this.starMesh.frustumCulled=!1,this.starMesh.count=0,this.starMesh.castShadow=!0,this.group.add(this.starMesh),this.starGlow=new zr(this.group,Pf),this.setTheme(e.theme)}own(e){return this.owned.push(e),e}geo(e,t){return this.G[e]||(this.G[e]=this.own(t()))}setTheme(e){this.theme=e,this.skin=V0[e.id]||V0.rainbow;for(let n in this.pools){for(let s of this.pools[n])this.group.remove(s);this.pools[n]=[]}for(let n of this.padPool)this.group.remove(n);for(let n of this.bubblePool)this.group.remove(n);this.padPool=[],this.bubblePool=[];for(let n of this.owned)n&&n.dispose&&n.dispose();this.owned=[],this.G={};let t=this.skin;this.shadowMat.opacity=Yt()?.6:1,this.postMat=this.own(Wn(16777215,{map:this.own(W0(t.bar.post[0],t.bar.post[1],4)),rough:.28})),this.railTex=this.own(W0(t.bar.rail[0],t.bar.rail[1],5)),this.railMats={},this.padMat=this.own(bn(16777215,{map:this.own(iM(t.pad)),transparent:!0,opacity:.95})),this.starMesh.geometry=Ls(),this.starMesh.material=Xe(e.star[0],{rough:.22,emissive:e.star[1],emissiveIntensity:.55}),this.starMesh.count=0,this.lineMat=this.own(bn(16777215)),this.checkerMats={};for(let n of[...this.static.children])this.static.remove(n);this.start=null,this.finish=null,this.podium=null}_get(e){let t=this.pools[e],n=this.used[e]||0;if(this.used[e]=n+1,t[n])return t[n].visible=!0,t[n];let s=Si(this["_make_"+e]());return t.push(s),this.group.add(s),s}_shadow(e,t){let n=new Ae(this.geo("sh"+e.toFixed(1)+t.toFixed(1),()=>new zt(e,t)),this.shadowMat);return n.rotation.x=-Math.PI/2,n.position.y=.025,n}_make_log(){return this._logOf(2)}_make_logF(){return this._logOf(Kn-.1)}_logOf(e){let t=this.skin.log,n=e.toFixed(1),s=Yt()?20:12,r=new $e,o=new $e;if(r.add(o),t.shape==="leaf"){let c=this.geo("log"+n,()=>{let h=new Nt(.34,.34,e,s,1);return h.rotateZ(Math.PI/2),Ye(h,.66,1.05)}),l=new Ae(c,vn(t.body,{vc:!0,rimK:1}));l.position.y=.34,o.add(l);for(let h of[-1,1]){let u=new Ae(this.geo("cap",()=>new Nt(.3,.3,.04,s)),yt(t.cap));u.rotation.z=Math.PI/2,u.position.set(h*(e/2+.01),.34,0),o.add(u);let f=new Ae(this.geo("capRing",()=>new Jt(.16,.018,6,20)),vn(14263654));f.rotation.y=Math.PI/2,f.position.set(h*(e/2+.035),.34,0),o.add(f)}}else{let c=this.geo("log"+n,()=>{let h=new Ln(.34,e-.68,5,s);return h.rotateZ(Math.PI/2),Ye(h,.66,1.05)}),l=new Ae(c,t.shape==="crystal"?Xe(t.body,{vc:!0,rough:.3,metal:.25}):yt(t.body,{vc:!0,rough:.5}));l.position.y=.34,o.add(l);for(let h of[-1,1]){let u=new Ae(this.geo("band",()=>new Jt(.345,.035,8,24)),t.shape==="crystal"?Nn(t.cap,.7):Xe(t.cap));u.rotation.y=Math.PI/2,u.position.set(h*(e/2-.42),.34,0),o.add(u)}}let a=Math.max(1,Math.round(e/(t.shape==="leaf"?2.4:1.2)));for(let c=0;c<a;c++){let l,h=-e/2+e/a*(c+.5);t.shape==="crystal"?(l=new Ae(this.geo("cry",()=>Ye(new hn(.13,.42,6),.8,1.15)),yt(t.deco,{vc:!0,flat:!0,rough:.18,emissive:t.deco,emissiveIntensity:.5})),l.position.set(h,.84,0),l.rotation.z=(c%2?1:-1)*.25):t.shape==="ball"?(l=new Ae(this.geo("ball",()=>new je(.17,16,12)),Xe(c%2?t.deco:16765286,{rough:.2})),l.position.set(h,.74,.04)):(l=new Ae(this.geo("leaf",()=>Ye(Sn(61,2,.14),.7)),yt(t.deco,{vc:!0,rough:.8})),l.position.set(h,.7,.05),l.scale.set(.24,.12,.2)),o.add(l)}return r.add(this._shadow(e+.4,1.2)),r.userData.body=o,r}_make_bar(){return this._barOf(pa-.15)}_make_barF(){return this._barOf(Kn+.2)}_barOf(e){let t=this.skin.bar,n=e.toFixed(1),s=Yt()?16:10,r=new $e,o=new $e;r.add(o);for(let h of[-1,1]){let u=new Ae(this.geo("post",()=>new Nt(.1,.1,1.55,s)),this.postMat);u.position.set(h*e/2,.78,0),o.add(u);let f=new Ae(this.geo("foot",()=>new je(.2,s,8,0,Math.PI*2,0,Math.PI/2)),Xe(t.knob));f.position.set(h*e/2,0,0),f.scale.y=.6,o.add(f);let d=new Ae(this.geo("knob",()=>new je(.17,s,12)),t.flag==="orb"?Nn(t.knob,.7):Xe(t.knob,{rough:.18}));d.position.set(h*e/2,1.6,0),o.add(d)}let a=this.railMats[n];if(!a){let h=this.own(this.railTex.clone());h.repeat.set(1,Math.max(2,e*1.5)),h.needsUpdate=!0,a=this.railMats[n]=this.own(Wn(16777215,t.flag==="orb"?{map:h,rough:.3,emissive:16777215,emissiveMap:h,emissiveIntensity:.55}:{map:h,rough:.28}))}let c=new Ae(this.geo("rail"+n,()=>new Nt(.16,.16,e,s)),a);c.rotation.z=Math.PI/2,c.position.y=1.32,o.add(c);let l=Math.max(3,Math.round(e*2.2));for(let h=0;h<l;h++){let u=t.flags[h%t.flags.length],f;t.flag==="weed"?(f=new Ae(this.geo("weed",()=>Ye(new hn(.07,.5,6,3),.7)),yt(u,{vc:!0,rough:.5})),f.rotation.x=Math.PI,f.position.set(-e/2+(h+.5)*(e/l),.98-h%2*.06,0),f.scale.y=1+h%3*.25):t.flag==="orb"?(f=new Ae(this.geo("orb",()=>new je(.09,12,8)),Nn(u,.9)),f.position.set(-e/2+(h+.5)*(e/l),1.06,0)):(f=new Ae(this.geo("flag",()=>{let d=new hn(.14,.3,3);return d.scale(1,1,.25),d}),yt(u,{rough:.6})),f.rotation.x=Math.PI,f.position.set(-e/2+(h+.5)*(e/l),1.06,0)),o.add(f)}return r.add(this._shadow(e+.3,.7)),r.userData.body=o,r}_make_box(){let e=this.skin.box,t=Yt()?4:2,n=new $e,s=new $e;n.add(s),n.userData.body=s,n.add(this._shadow(2.3,2));let r=(d,_,x,m,p)=>{let y=new Ae(d,_);return y.position.set(x,m,p),s.add(y),y};if(e==="chest"){let d=vn(11104575,{vc:!0,rimK:1}),_=Xe(16765503,{rough:.25,metal:.55});r(this.geo("chB",()=>Ye(new Mi(1.7,1,1.3,t,.1),.68)),d,0,.5,0);let x=r(this.geo("chL",()=>Ye(new Nt(.65,.65,1.7,20,1,!1,0,Math.PI),.8)),vn(9396017,{vc:!0,rimK:1}),0,1,0);x.rotation.z=Math.PI/2;for(let m of[-.6,.6]){r(this.geo("chBand",()=>new Mi(.16,1.04,1.36,2,.03)),_,m,.5,0);let p=r(this.geo("chArc",()=>new Jt(.67,.08,8,20,Math.PI)),_,m,1,0);p.rotation.y=Math.PI/2}return r(this.geo("chLock",()=>new je(.15,14,10)),_,0,.98,.68),n}if(e==="rock"){r(this.geo("rk",()=>Ye(Sn(62,Yt()?3:2,.16),.58,1.05)),vn(10983394,{vc:!0,rimK:1.3}),0,.86,0).scale.set(.98,.88,.84);for(let[x,m,p,y]of[[-.35,1.15,.62,.26],[.42,.7,.7,.2],[.1,1.5,.3,.16],[-.6,.55,.5,.15]])r(this.geo("rkc",()=>new je(1,14,10)),vn(7891138),x,m,p).scale.set(y,y,y*.35);let _=r(this.geo("rkx",()=>Ye(new hn(.16,.5,6),.8,1.15)),yt(8255999,{vc:!0,flat:!0,rough:.18,emissive:8255999,emissiveIntensity:.5}),.35,1.72,-.1);return _.rotation.z=-.3,n}let o=Xe(16777215),a=r(this.geo("gB",()=>new Mi(1.7,1.5,1.4,t,.14)),o,0,.75,0),c=r(this.geo("gL",()=>new Mi(1.84,.28,1.54,t,.1)),o,0,1.5,0),l=r(this.geo("gR1",()=>new Mi(.28,1.68,1.58,2,.05)),o,0,.83,0),h=r(this.geo("gR2",()=>new Mi(1.88,1.68,.28,2,.05)),o,0,.83,0),u=[-1,1].map(d=>{let _=r(this.geo("gLoop",()=>new Jt(.24,.085,10,22)),o,d*.24,1.86,0);return _.rotation.y=d*.5,_}),f=r(this.geo("gKnot",()=>new je(.12,12,10)),o,0,1.74,0);return n.userData.gift={box:a,lid:c,ribbons:[l,h,...u,f]},n}_paintBox(e,t){let n=e.userData.gift;if(!(!n||e.userData.paint===t)){e.userData.paint=t,n.box.material=yt(Rf[t],{rough:.45}),n.lid.material=yt(Rf[t],{rough:.45});for(let s of n.ribbons)s.material=Xe(nM[t],{rough:.2})}}_bubble(e){let t=this.bubblePool[e];if(!t){t=new $e;let n=new Ae(this.geo("bRing",()=>new Jt(.8,.09,8,32)),Xe(8118258));n.rotation.x=Math.PI/2,n.position.y=.06,n.castShadow=!0,n.receiveShadow=!0,t.add(n);let s=this.geo("bSph",()=>new je(1,24,16));t.userData.balls=[[0,.75,0,.55],[-.45,.4,.15,.24],[.42,.5,-.1,.3],[.1,1.45,0,.2]].map(([r,o,a,c])=>{let l=new Ae(s,Is(15400191,.16,.85));l.position.set(r,o,a),l.scale.setScalar(c),l.renderOrder=2,l.userData={y:o,r:c},t.add(l);let h=new Ae(s,bn(16777215,{transparent:!0,opacity:.85,depthWrite:!1}));return h.position.set(-.38,.42,.62),h.scale.set(.2,.13,.1),h.rotation.z=.6,h.renderOrder=3,l.add(h),l}),this.group.add(t),this.bubblePool.push(t)}return t.visible=!0,t}setRace(e){this.race=e;for(let x of[...this.static.children])this.static.remove(x);let t=this.world,n=this.theme,s=t.halfW,r=s*2,o=(x,m,p,y)=>{let S=new Ae(x,m);return S.rotation.x=-Math.PI/2,S.position.set(0,p,y),S},a=new $e;a.add(o(this.geo("sLine"+r,()=>new zt(r,.5)),this.lineMat,.03,-.4));for(let x of[-1,1]){let m=new Ae(this.geo("sPost",()=>new Nt(.14,.14,5.6,16)),this.postMat);m.position.set(x*(s+.8),2.8,-.4),a.add(m);let p=new Ae(this.geo("sBall",()=>new je(.3,20,14)),n.id==="space"?Nn(this.skin.bar.knob,.7):Xe(this.skin.bar.knob,{rough:.18}));p.position.set(x*(s+.8),5.7,-.4),a.add(p)}let c=t.makeBanner("XUẤT PHÁT",Math.min(r-.6,6.4+(e.tracks-1)*3),n.banner[0]);c.position.set(0,5.1,-.4),a.add(c),this.static.add(Si(a)),this.start=a;let l=new $e;l.position.z=-e.length;let h=this.checkerMats[e.tracks]||(this.checkerMats[e.tracks]=(()=>{let x=document.createElement("canvas");x.width=256,x.height=64;let m=x.getContext("2d");for(let y=0;y<8;y++)for(let S=0;S<2;S++)m.fillStyle=(y+S)%2?"#3a2350":"#ffffff",m.fillRect(y*32,S*32,32,32);let p=this.own(new ln(x));return p.colorSpace=It,p.wrapS=fi,p.repeat.x=e.tracks,this.own(Wn(16777215,{map:p,rough:.5,rimK:0}))})()),u=o(this.geo("fStrip"+r,()=>new zt(r,1.8)),h,.03,0);u.userData.noCast=!0,l.add(u),l.add(t.makeArch(s+3));let f=t.makeBanner("VỀ ĐÍCH",6.4+(e.tracks-1)*2,n.banner[1]);f.position.set(0,s+2.5,.2),l.add(f);let d=this.geo("balloon",()=>new je(.5,22,16));for(let x of[-1,1])for(let m=0;m<5;m++){let p=n.balloons[(m*2+(x>0?1:0))%n.balloons.length],y=new Ae(d,n.id==="ocean"?Is(p,.3,.8):n.id==="space"?Nn(p,.55):Xe(p,{rough:.16}));y.scale.set(1,1.2,1),y.position.set(x*(s+4+m%2*.8),2.4+m*.55,(m-2)*.5),l.add(y)}this.static.add(Si(l)),this.finish=l;let _=new $e;_.position.z=-e.length-16,[[0,1.1,16765503],[-1.9,.75,14279664],[1.9,.5,16757370]].forEach(([x,m,p])=>{let y=new Ae(this.geo("pod"+m,()=>new Mi(1.8,m+.3,1.6,Yt()?4:2,.12)),Xe(p,{rough:.3,metal:.25}));y.position.set(x,m/2-.15,0),_.add(y)}),this.static.add(Si(_)),this.podium=_,this.podiumHeights=[1.1,.75,.5,0],this.podiumX=[0,-1.9,1.9,3.7]}update(e,t,n){for(let S in this.pools)this.used[S]=0;let s=this.world.trackX,r=t.players.map(S=>S.d),o=Math.min(...r),a=Math.max(...r),c=0;for(let S of t.obstacles){if(S.d<o-12)continue;if(S.d>a+rh)break;let v=S.lane===Us,E=S.type==="box"?"box":S.type+(v?"F":"");for(let C=0;C<t.tracks;C++){let g=this._get(E);g.position.set(s[C]+(v?0:Rn[S.lane+1]),0,-S.d),S.type==="box"&&this._paintBox(g,S.color%Rf.length);let b=t.time-S.hitT[C],w=g.userData.body;if(b>=0&&b<1.2){let P=Math.exp(-b*4);w.rotation.z=Math.sin(b*26)*.18*P,w.scale.y=1-Math.sin(b*20)*.12*P}else w.rotation.z=0,w.scale.y=1;let A=t.players[C],I=S.d-A.d;if(I>6&&I<46&&c<8&&(v||S.lane===A.lane)){let P=this._icon(c++,S.type),M=S.type==="box"?3.1:S.type==="bar"?2.5:1.8;P.position.set(s[C]+(v?A.x:Rn[S.lane+1]),M+Math.sin(n*5+S.d)*.12,-S.d);let L=1.45+Math.min(1,(46-I)/30)*.45;P.scale.set(L,L,1)}}}for(let S=c;S<this.icons.length;S++)this.icons[S].visible=!1;for(let S in this.pools)for(let v=this.used[S];v<this.pools[S].length;v++)this.pools[S][v].visible=!1;let l=new at,h=new cn,u=new O,f=new O(1,1,1),d=new O(0,1,0);h.setFromAxisAngle(d,n*3);let _=this.starGlow,x=this.theme.star[0];_.begin();let m=0;for(let S of t.stars)if(!(S.d<o-6)){if(S.d>a+rh-20||m>=Pf-1)break;for(let v=0;v<t.tracks;v++)S.taken&1<<v||(u.set(s[v]+Rn[S.lane+1],S.h+Math.sin(n*4+S.d)*.08,-S.d),this.starMesh.setMatrixAt(m++,l.compose(u,h,f)),S.d<a+70&&_.add(u.x,u.y,u.z,x,1.5,.17))}_.commit(),this.starMesh.count=m,this.starMesh.instanceMatrix.needsUpdate=!0;let p=0;for(let S of t.pads)if(!(S.d<o-8||S.d>a+rh))for(let v=0;v<t.tracks;v++){let E=this.padPool[p];E||(E=new Ae(this.padGeo,this.padMat),E.rotation.x=-Math.PI/2,this.group.add(E),this.padPool.push(E)),E.visible=!0,E.position.set(s[v]+Rn[S.lane+1],.035,-S.d),p++}for(let S=p;S<this.padPool.length;S++)this.padPool[S].visible=!1;let y=0;for(let S of t.bounces)if(!(S.d<o-8||S.d>a+rh))for(let v=0;v<t.tracks;v++){let E=this._bubble(y++);E.position.set(s[v]+Rn[S.lane+1],0,-S.d);let C=t.time-S.popT[v],g=C>=0&&C<2.5?Math.max(0,(C-.5)/2):1;for(let b of E.userData.balls)b.position.y=b.userData.y+Math.sin(n*2.4+b.userData.r*20)*.09,b.scale.setScalar(Math.max(.001,b.userData.r*g))}for(let S=y;S<this.bubblePool.length;S++)this.bubblePool[S].visible=!1}_icon(e,t){let n=this.icons[e];return n||(n=new Ss(Ql(new Zi({map:this.iconMats.log,depthTest:!1,transparent:!0,toneMapped:!1}))),n.renderOrder=5,this.group.add(n),this.icons.push(n)),n.visible=!0,n.material.map!==this.iconMats[t]&&(n.material.map=this.iconMats[t],n.material.needsUpdate=!0),n}clear(){for(let e in this.pools)for(let t of this.pools[e])t.visible=!1;for(let e of this.icons)e.visible=!1;for(let e of this.padPool)e.visible=!1;for(let e of this.bubblePool)e.visible=!1;this.starMesh.count=0,this.starGlow.begin(),this.starGlow.commit()}};var Hr=i=>440*Math.pow(2,(i-69)/12),sM={race:{bpm:136,melody:[72,76,79,76,72,76,79,81,79,74,71,74,79,0,74,76,76,72,69,72,76,0,79,76,77,72,69,72,77,79,81,79,84,81,79,76,79,81,79,76,74,79,74,71,74,76,74,71,72,76,81,76,72,0,76,79,77,81,77,72,74,76,74,0],bass:[48,43,45,41],lead:"square",leadVol:.07,drums:!0},ocean:{bpm:116,melody:[65,69,72,74,72,69,65,0,67,70,74,77,74,70,67,0,69,72,77,81,77,72,69,0,72,74,77,74,72,69,67,0,77,74,72,69,72,74,77,0,79,77,74,70,74,77,79,0,81,77,72,69,72,77,81,0,79,77,74,72,69,67,65,0],bass:[41,46,41,48,41,46,45,48],lead:"triangle",leadVol:.11,drums:!0},space:{bpm:126,melody:[69,76,81,76,84,81,76,72,65,72,77,72,81,77,72,69,72,79,84,79,88,84,79,76,67,74,79,74,83,79,74,71,81,0,84,0,88,84,81,76,77,0,81,0,84,81,77,72,84,0,88,0,91,88,84,79,83,0,79,0,74,79,83,86],bass:[45,41,48,43],lead:"sine",leadVol:.13,drums:!0},menu:{bpm:104,melody:[72,0,76,79,0,76,72,0,74,0,79,74,0,71,74,0,69,0,72,76,0,72,69,0,72,0,77,72,0,74,76,0],bass:[48,43,45,41],lead:"triangle",leadVol:.12,drums:!1}},ah=class{constructor(){this.ctx=null,this.sfxOn=!0,this.musicOn=!0,this.song=null,this.timer=null,this.noiseBuf=null}unlock(){try{if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=new e;this.ctx=t,this.master=t.createGain(),this.master.gain.value=.8,this.master.connect(t.destination),this.sfx=t.createGain(),this.sfx.gain.value=.9,this.sfx.connect(this.master),this.music=t.createGain(),this.music.gain.value=.55,this.music.connect(this.master);let n=t.sampleRate;this.noiseBuf=t.createBuffer(1,n,t.sampleRate);let s=this.noiseBuf.getChannelData(0);for(let r=0;r<n;r++)s[r]=Math.random()*2-1;this.wantSong&&this.startMusic(this.wantSong)}this.ctx.state==="suspended"&&this.ctx.resume()}catch{}}tone(e,t,{type:n="sine",vol:s=.3,slide:r=0,delay:o=0,attack:a=.005,out:c}={}){let l=this.ctx;if(!l)return;let h=l.currentTime+o,u=l.createOscillator(),f=l.createGain();u.type=n,u.frequency.setValueAtTime(e,h),r&&u.frequency.exponentialRampToValueAtTime(Math.max(30,e+r),h+t),f.gain.setValueAtTime(1e-4,h),f.gain.exponentialRampToValueAtTime(s,h+a),f.gain.exponentialRampToValueAtTime(1e-4,h+t),u.connect(f),f.connect(c||this.sfx),u.start(h),u.stop(h+t+.05)}noise(e,{vol:t=.2,freq:n=1500,q:s=1,delay:r=0,out:o,type:a="bandpass"}={}){let c=this.ctx;if(!c)return;let l=c.currentTime+r,h=c.createBufferSource();h.buffer=this.noiseBuf;let u=c.createBiquadFilter();u.type=a,u.frequency.value=n,u.Q.value=s;let f=c.createGain();f.gain.setValueAtTime(t,l),f.gain.exponentialRampToValueAtTime(1e-4,l+e),h.connect(u),u.connect(f),f.connect(o||this.sfx),h.start(l,Math.random()*.5),h.stop(l+e+.05)}play(e){if(!(!this.ctx||!this.sfxOn))switch(e){case"star":this.tone(1046,.12,{type:"triangle",vol:.22}),this.tone(1568,.2,{type:"triangle",vol:.2,delay:.06});break;case"jump":this.tone(330,.28,{vol:.35,slide:520});break;case"slide":this.noise(.35,{vol:.25,freq:900}),this.tone(520,.3,{vol:.14,slide:-320});break;case"bump":this.tone(240,.3,{type:"square",vol:.1,slide:-150}),this.tone(150,.45,{vol:.32,slide:-70,delay:.04}),this.tone(600,.5,{type:"triangle",vol:.08,slide:-420,delay:.12});break;case"boost":for(let t=0;t<6;t++)this.tone(Hr(72+t*2),.14,{type:"triangle",vol:.18,delay:t*.05});this.noise(.7,{vol:.12,freq:3e3,q:.7});break;case"pad":this.tone(400,.45,{type:"sawtooth",vol:.08,slide:900});break;case"bounce":this.tone(240,.5,{vol:.3,slide:760}),[0,.07,.15,.24].forEach((t,n)=>this.tone(900+n*260,.07,{vol:.12,slide:300,delay:t}));break;case"count":this.tone(660,.2,{type:"square",vol:.12});break;case"go":this.tone(988,.5,{type:"square",vol:.12}),this.tone(1318,.5,{type:"triangle",vol:.14});break;case"finish":[72,76,79,84,79,84].forEach((t,n)=>this.tone(Hr(t),.24,{type:"triangle",vol:.22,delay:n*.12})),this.noise(1.4,{vol:.1,freq:2e3,q:.5,delay:.3});break;case"select":this.tone(880,.08,{type:"triangle",vol:.18}),this.tone(1320,.12,{type:"triangle",vol:.16,delay:.05});break;case"move":this.tone(700,.05,{vol:.1});break;case"good":[79,83,86].forEach((t,n)=>this.tone(Hr(t),.16,{type:"triangle",vol:.18,delay:n*.08}));break;case"nope":this.tone(300,.18,{type:"triangle",vol:.14,slide:-80});break;default:break}}startMusic(e){if(this.wantSong=e,!this.ctx||this.song&&this.song.name===e)return;this.stopMusic();let t=sM[e];if(!t)return;let n=this.ctx,s={name:e,def:t,step:0,next:n.currentTime+.1};this.song=s;let r=60/t.bpm/2,o=()=>{if(this.song===s)for(;s.next<n.currentTime+.35;)this.musicOn&&this._playStep(t,s.step,s.next,r),s.step++,s.next+=r};o(),this.timer=setInterval(o,90)}_playStep(e,t,n,s){let r=this.ctx,o=Math.max(0,n-r.currentTime),a=e.melody[t%e.melody.length];a&&this.tone(Hr(a),s*.9,{type:e.lead,vol:e.leadVol,delay:o,out:this.music,attack:.01});let c=Math.floor(t/8)%e.bass.length;t%4===0&&this.tone(Hr(e.bass[c]),s*1.8,{type:"triangle",vol:.2,delay:o,out:this.music,attack:.01}),t%8===4&&this.tone(Hr(e.bass[c]+7),s*1.5,{type:"triangle",vol:.14,delay:o,out:this.music,attack:.01}),e.drums&&(t%4===0&&this.tone(150,.12,{vol:.3,slide:-100,delay:o,out:this.music}),t%2===1&&this.noise(.05,{vol:.05,freq:7e3,q:.8,delay:o,out:this.music,type:"highpass"}),t%8===4&&this.noise(.12,{vol:.09,freq:1800,q:.6,delay:o,out:this.music}))}stopMusic(){clearInterval(this.timer),this.timer=null,this.song=null}setMusic(e){this.musicOn=e}setSfx(e){this.sfxOn=e}};var Os=[0,11,12,13,14,15,16,23,24,25,26,27,28],Y0=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]],X0=[[25,1],[26,1],[27,.8],[28,.8],[15,.6],[16,.6],[13,.3],[14,.3]],Gr=.5,q0=1.2,Lf={high:{lane:.42,laneOut:.26,e0:.22,e1:1,jump:.09,jumpV:.45,crouch:.18,crouchOut:.11},normal:{lane:.55,laneOut:.34,e0:.3,e1:1.3,jump:.12,jumpV:.6,crouch:.24,crouchOut:.15},low:{lane:.7,laneOut:.45,e0:.4,e1:1.6,jump:.16,jumpV:.8,crouch:.3,crouchOut:.2}};function $0(i,e,t){let n=[];for(let r of i||[]){if(!r||r.length<29)continue;let o=a=>r[a].visibility==null?1:r[a].visibility;o(11)<Gr||o(12)<Gr||n.push({lm:r,x:1-(r[11].x+r[12].x)/2,w:Math.abs(r[11].x-r[12].x)+Math.abs(r[11].y-r[23].y)})}if(n.sort((r,o)=>o.w-r.w),e<=1)return[n.length?n[0].lm:null];let s=n.slice(0,2);if(s.length===2)return s.sort((r,o)=>r.x-o.x),[s[0].lm,s[1].lm];if(s.length===1){let r=s[0];return(t&&t[0]!=null&&t[1]!=null?Math.abs(r.x-t[0])<=Math.abs(r.x-t[1])?0:1:r.x<.5?0:1)===0?[r.lm,null]:[null,r.lm]}return[null,null]}var ya=class{constructor(){this.f={};for(let e of Os)this.f[e]=[new ha(1,8),new ha(1,8)];this.sens=Lf.normal,this.reset()}setSensitivity(e){this.sens=Lf[e]||Lf.normal}reset(){for(let e of Os)this.f[e][0].reset(),this.f[e][1].reset();this.p={},this.prev=null,this.prevBodyY=null,this.lastT=null,this.base=null,this.calib=null,this.calibrated=!1,this.S=null,this.Wn=null,this.hipMode=null,this.hipSwitchT=0,this.E=0,this.run=0,this.lane=0,this.laneX=0,this.crouch=!1,this.air=!1,this.vUp=0,this.lastLandT=-9,this.jumpSeq=0,this.boostSeq=0,this.lastJumpT=-9,this.lastBoostT=-9,this.upTime=0,this.boostLatched=!1,this.steps=0,this.stepSign=0,this.present=!1,this.absentTime=9,this.presentTime=0,this.cursor=null,this.hint="noperson",this.fullBody=!1,this.handsUp=!1,this.dbg={},this.cx=null}startCalibration(){this.calib={time:0,total:0,n:0,sum:null},this.calibrated=!1}get calibProgress(){return this.calibrated?1:this.calib?Ht(this.calib.time/q0,0,1):0}update(e,t){let n=t/1e3,s=this.lastT==null?1/30:Ht(n-this.lastT,1/120,.25);if(this.lastT=n,!e||e.length<29)return this._absent(s);let r=ie=>e[ie].visibility==null?1:e[ie].visibility;if(r(11)<Gr||r(12)<Gr)return this._absent(s);if(this.absentTime>.3){for(let ie of Os)this.f[ie][0].reset(),this.f[ie][1].reset();this.prev=null,this.prevBodyY=null,this.vUp=0}this.absentTime=0,this.present=!0,this.presentTime+=s;let o=this.p;for(let ie of Os)o[ie]={x:this.f[ie][0].filter(1-e[ie].x,n),y:this.f[ie][1].filter(e[ie].y,n),v:r(ie)};let a=ie=>o[ie].v>Gr,c=this.sens,l=o[11],h=o[12],u={x:(l.x+h.x)/2,y:(l.y+h.y)/2},f=Math.max(.02,Math.hypot(l.x-h.x,l.y-h.y)),d=a(23)&&a(24),_=!1;this.hipMode==null?(this.hipMode=d,_=!0):d!==this.hipMode?(this.hipSwitchT+=s,this.hipSwitchT>.4&&(this.hipMode=d,this.hipSwitchT=0,_=!0)):this.hipSwitchT=0;let x={x:(o[23].x+o[24].x)/2,y:(o[23].y+o[24].y)/2},m=this.hipMode?Math.max(.03,Math.hypot(u.x-x.x,u.y-x.y)):f*1.45;this.S=this.S==null?m:Ze(this.S,m,1.5,s),this.Wn=this.Wn==null?f:Ze(this.Wn,f,.8,s);let p=this.S,y=a(25)&&a(26),S=a(27)&&a(28);this.fullBody=this.hipMode&&y;let v=this.hipMode?x.y:u.y,E=u.x;this.cx=E;let C=(l.y-h.y)/f;this.base||(this.base={cx0:E,smY:u.y,bodyY:v,S0:m,W0:f,tilt0:C,ankL:null,ankR:null});let g=this.base;if(_&&(g.bodyY=v,this.prevBodyY=null,this.vUp=0),this.calib){let ie=this.calib;if(ie.total+=s,this.E>.9)ie.time=Math.max(0,ie.time-s*2);else{ie.time+=s,ie.n++;let q=1/ie.n,oe=ie.sum||(ie.sum={cx:E,smY:u.y,bodyY:v,S0:m,W0:f,tilt:C});oe.cx+=(E-oe.cx)*q,oe.smY+=(u.y-oe.smY)*q,oe.bodyY+=(v-oe.bodyY)*q,oe.S0+=(m-oe.S0)*q,oe.W0+=(f-oe.W0)*q,oe.tilt+=(C-oe.tilt)*q}if(ie.time>=q0||ie.total>6){let q=ie.sum||{cx:E,smY:u.y,bodyY:v,S0:m,W0:f,tilt:C};Object.assign(g,{cx0:q.cx,smY:q.smY,bodyY:q.bodyY,S0:q.S0,W0:q.W0,tilt0:q.tilt}),S&&(g.ankL=o[27].y,g.ankR=o[28].y),this.calibrated=!0,this.calib=null,this.lane=0,this.crouch=!1,this.air=!1}}let b=this.prevBodyY==null?0:(v-this.prevBodyY)/s/p,w=0,A=0;if(this.prev){for(let[ie,q]of X0)if(o[ie].v>Gr&&this.prev[ie]!=null){let oe=(o[ie].y-this.prev[ie])/s/p;w+=q*Math.abs(oe-b),A+=q}}let I=A>0?w/A*(y?1:1.3):0;this.E=Ze(this.E,I,6,s);let P=Ht((this.E-c.e0)/(c.e1-c.e0),0,1);this.run=P>this.run?Ze(this.run,P,8,s):Ze(this.run,P,this.air?.5:2.2,s),this.prev=this.prev||{};for(let[ie]of X0)this.prev[ie]=o[ie].y;if(this.run>.15){let ie=null,q=.06;y?ie=(o[25].y-o[26].y)/p:a(15)&&a(16)&&(ie=(o[15].y-o[16].y)/p,q=.15),ie!=null&&(this.stepSign>=0&&ie<-q?(this.stepSign=-1,this.steps++):this.stepSign<=0&&ie>q&&(this.stepSign=1,this.steps++))}let M=Math.max(this.Wn,g.W0*.75),L=(E-g.cx0)/M-.9*(C-g.tilt0);this.lane===0?L<-c.lane?this.lane=-1:L>c.lane&&(this.lane=1):this.lane===-1?L>-c.laneOut&&(this.lane=L>c.lane?1:0):L<c.laneOut&&(this.lane=L<-c.lane?-1:0),this.laneX=Ht(L/(c.lane*2),-1,1),this.lane===0&&Math.abs(L)<.2&&!this.calib&&(g.cx0=Ze(g.cx0,E,.05,s));let k=(g.bodyY-v)/p,H=this.prevBodyY==null?0:-(v-this.prevBodyY)/s/p;this.vUp=Ze(this.vUp,H,14,s),this.prevBodyY=v;let F=null;S&&(g.ankL==null&&(g.ankL=o[27].y,g.ankR=o[28].y),F=Math.min((g.ankL-o[27].y)/p,(g.ankR-o[28].y)/p),this.air||(g.ankL=o[27].y>g.ankL?Ze(g.ankL,o[27].y,6,s):Ze(g.ankL,o[27].y,.25,s),g.ankR=o[28].y>g.ankR?Ze(g.ankR,o[28].y,6,s):Ze(g.ankR,o[28].y,.25,s))),!this.air&&!this.crouch&&n-this.lastJumpT>.45&&k>c.jump&&this.vUp>c.jumpV&&(F==null?k>c.jump+.05:F>.035)?(this.air=!0,this.jumpSeq++,this.lastJumpT=n):this.air&&(k<c.jump*.45||n-this.lastJumpT>1.3)&&(this.air=!1,this.lastLandT=n);let Y=(u.y-g.smY)/g.S0;!this.crouch&&!this.air&&n-this.lastLandT>.35&&Y>c.crouch?this.crouch=!0:this.crouch&&Y<c.crouchOut&&(this.crouch=!1),!this.air&&!this.crouch&&!this.calib&&(Math.abs(k)<.1&&(g.bodyY=Ze(g.bodyY,v,.7,s)),Math.abs(Y)<.08&&(g.smY=Ze(g.smY,u.y,.7,s),this.hipMode&&(g.S0=Ze(g.S0,m,.4,s))));let G=a(0)?o[0].y:u.y-.35*p,Z=a(15)&&a(16)&&o[15].y<G-.05*p&&o[16].y<G-.05*p;this.handsUp=Z,Z?(this.upTime+=s,this.upTime>.2&&!this.boostLatched&&n-this.lastBoostT>1&&(this.boostSeq++,this.boostLatched=!0,this.lastBoostT=n)):(this.upTime=0,this.boostLatched=!1);let ee=null;for(let[ie,q,oe]of[[15,13,-1],[16,14,1]])!a(ie)||!(o[ie].y<u.y+.55*p&&(!a(q)||o[ie].y<o[q].y+.05*p))||(!ee||o[ie].y<ee.wy)&&(ee={wy:o[ie].y,x:Ht(.5+(o[ie].x-(u.x+oe*.55*M))/(2.6*M),0,1),y:Ht(.5+(o[ie].y-(u.y-.2*p))/(2.2*p),0,1)});this.cursor=ee?{x:ee.x,y:ee.y}:null;let Me="ok";return this.hipMode?y?f<.05?Me="closer":E<.15?Me="right":E>.85&&(Me="left"):Me="legs":Me="back",this.hint=Me,this.dbg={E:this.E,off:L,rise:k,drop:Y,vUp:this.vUp,ankleMin:F,S:p},this.state()}_absent(e){return this.present=!1,this.absentTime+=e,this.presentTime=0,this.run=Ze(this.run,0,4,e),this.E=Ze(this.E,0,4,e),this.crouch=!1,this.air=!1,this.handsUp=!1,this.upTime=0,this.cursor=null,this.hint="noperson",this.state()}state(){return{present:this.present,fullBody:this.fullBody,run:this.run,lane:this.lane,laneX:this.laneX,crouch:this.crouch,air:this.air,jumpSeq:this.jumpSeq,boostSeq:this.boostSeq,handsUp:this.handsUp,cursor:this.cursor,steps:this.steps,calibrating:!!this.calib,calibProgress:this.calibProgress,calibrated:this.calibrated,hint:this.hint}}points(){return this.present?Os.map(e=>this.p[e]?[this.p[e].x,this.p[e].y,this.p[e].v]:[0,0,0]):null}};var rM=["vendor/mediapipe/pose_landmarker_lite.task","https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task","https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"],J0="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";async function oM(i,e){let t=await fetch(i,{cache:"force-cache"});if(!t.ok)throw new Error("HTTP "+t.status);let n=Number(t.headers.get("content-length"))||58e5;if(!t.body||!t.body.getReader)return new Uint8Array(await t.arrayBuffer());let s=t.body.getReader(),r=[],o=0;for(;;){let{done:l,value:h}=await s.read();if(l)break;r.push(h),o+=h.length,e(Math.min(1,o/n))}let a=new Uint8Array(o),c=0;for(let l of r)a.set(l,c),c+=l.length;if(o<1e5)throw new Error("File mô hình không hợp lệ");return a}function Z0(i){let e=i&&i.name||"";return e==="NotAllowedError"||e==="SecurityError"?'Bạn chưa cho phép dùng camera. Hãy bấm biểu tượng camera trên thanh địa chỉ và chọn "Cho phép", rồi thử lại.':e==="NotFoundError"||e==="OverconstrainedError"?"Không tìm thấy camera trên thiết bị này. Hãy cắm webcam hoặc dùng điện thoại làm camera.":e==="NotReadableError"?"Camera đang được ứng dụng khác dùng (Zoom, FaceTime…). Hãy tắt ứng dụng đó rồi thử lại.":window.isSecureContext?"Không mở được camera ("+(i&&i.message?i.message:e)+").":"Trình duyệt chỉ cho dùng camera khi game mở bằng đường link https:// hoặc localhost."}var ch=class{constructor(){this.landmarker=null,this.video=null,this.stream=null,this.lastVideoTime=-1,this.lastTs=0,this.errors=0,this.delegate="",this.fps=0,this._fpsN=0,this._fpsT=0,this.numPoses=1}get ready(){return!!this.landmarker}async load(e=()=>{}){if(this.landmarker)return;let t=new URL("vendor/mediapipe/",document.baseURI).href;e(.02);let n=await import(t+"vision_bundle.esm.js");this.vision=n;let s=self.DDCV_WASM_URL||t+"wasm";if(!self.DDCV_WASM_URL)try{(await fetch(s+"/vision_wasm_internal.js",{method:"HEAD"})).ok||(s=J0)}catch{s=J0}let r=await n.FilesetResolver.forVisionTasks(s);e(.15);let o=null,a=null;for(let c of self.DDCV_MODEL_URLS||rM)try{o=await oM(new URL(c,document.baseURI).href,l=>e(.15+.75*l));break}catch(l){a=l}if(!o)throw new Error("Không tải được mô hình nhận diện ("+(a?a.message:"")+"). Kiểm tra kết nối Internet.");this.model=o,this.fileset=r,await this._create("GPU").catch(()=>this._create("CPU")),e(1)}async _create(e){let t=await this.vision.PoseLandmarker.createFromOptions(this.fileset,{baseOptions:{modelAssetBuffer:this.model,delegate:e},runningMode:"VIDEO",numPoses:this.numPoses,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5});if(this.landmarker)try{this.landmarker.close()}catch{}this.landmarker=t,this.delegate=e,this.errors=0}async setNumPoses(e){if(e=e===2?2:1,e!==this.numPoses&&(this.numPoses=e,this.landmarker))try{await this.landmarker.setOptions({numPoses:e})}catch{}}async startCamera(e,t="user"){if(this.stopCamera(),!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){let s=new Error("no mediaDevices");throw s.name=window.isSecureContext?"NotFoundError":"SecurityError",s}let n={audio:!1,video:{facingMode:{ideal:t},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}}};try{this.stream=await navigator.mediaDevices.getUserMedia(n)}catch(s){if(s.name==="OverconstrainedError")this.stream=await navigator.mediaDevices.getUserMedia({video:!0,audio:!1});else throw s}e.muted=!0,e.playsInline=!0,e.setAttribute("playsinline",""),e.srcObject=this.stream,await e.play().catch(()=>{}),e.readyState<2&&await new Promise(s=>{e.onloadeddata=s,setTimeout(s,3e3)}),this.video=e,this.lastVideoTime=-1,this.facing=t}stopCamera(){if(this.stream)for(let e of this.stream.getTracks())e.stop();this.stream=null,this.video&&(this.video.srcObject=null),this.video=null}detect(e=performance.now()){let t=this.video;if(!this.landmarker||!t||t.readyState<2||t.currentTime===this.lastVideoTime)return;this.lastVideoTime=t.currentTime;let n=Math.max(e,this.lastTs+1);this.lastTs=n,this._fpsN++,e-this._fpsT>1e3&&(this.fps=this._fpsN*1e3/(e-this._fpsT),this._fpsN=0,this._fpsT=e);try{let s=this.landmarker.detectForVideo(t,n);return this.errors=0,s&&s.landmarks||[]}catch{return this.errors++,this.errors>5&&this.delegate==="GPU"&&(this.delegate="CPU…",this._create("CPU").catch(()=>{})),[]}}};function K0(i,e,t,n,s,r,{color:o="#ffffff",glow:a="#ff5c8a",lw:c=6,mirror:l=!1}={}){if(!e)return;let h=f=>(l?1-f[0]:f[0])*s;i.lineCap="round",i.lineJoin="round";for(let f of[0,1]){i.strokeStyle=f?o:a,i.lineWidth=f?c:c*2.2,i.beginPath();for(let[d,_]of t){let x=e[n[d]],m=e[n[_]];!x||!m||x[2]<.5||m[2]<.5||(i.moveTo(h(x),x[1]*r),i.lineTo(h(m),m[1]*r))}i.stroke()}let u=e[n[0]];u&&u[2]>=.5&&(i.fillStyle=o,i.strokeStyle=a,i.lineWidth=c*.8,i.beginPath(),i.arc(h(u),u[1]*r,c*2.6,0,Math.PI*2),i.fill(),i.stroke())}var Df=class{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(e){this.flush(),this._parts.push(e)}append(e){this._pieces.push(e)}flush(){if(this._pieces.length>0){let e=new Uint8Array(this._pieces);this._parts.push(e),this._pieces=[]}}toArrayBuffer(){let e=[];for(let t of this._parts)e.push(t);return aM(e).buffer}};function aM(i){let e=0;for(let s of i)e+=s.byteLength;let t=new Uint8Array(e),n=0;for(let s of i){let r=new Uint8Array(s.buffer,s.byteOffset,s.byteLength);t.set(r,n),n+=s.byteLength}return t}function Of(i){return new Nf(i).unpack()}function Ff(i){let e=new Uf,t=e.pack(i);return t instanceof Promise?t.then(()=>e.getBuffer()):e.getBuffer()}var Nf=class{constructor(e){this.index=0,this.dataBuffer=e,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){let e=this.unpack_uint8();if(e<128)return e;if((e^224)<32)return(e^224)-32;let t;if((t=e^160)<=15)return this.unpack_raw(t);if((t=e^176)<=15)return this.unpack_string(t);if((t=e^144)<=15)return this.unpack_array(t);if((t=e^128)<=15)return this.unpack_map(t);switch(e){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return t=this.unpack_uint16(),this.unpack_string(t);case 217:return t=this.unpack_uint32(),this.unpack_string(t);case 218:return t=this.unpack_uint16(),this.unpack_raw(t);case 219:return t=this.unpack_uint32(),this.unpack_raw(t);case 220:return t=this.unpack_uint16(),this.unpack_array(t);case 221:return t=this.unpack_uint32(),this.unpack_array(t);case 222:return t=this.unpack_uint16(),this.unpack_map(t);case 223:return t=this.unpack_uint32(),this.unpack_map(t)}}unpack_uint8(){let e=this.dataView[this.index]&255;return this.index++,e}unpack_uint16(){let e=this.read(2),t=(e[0]&255)*256+(e[1]&255);return this.index+=2,t}unpack_uint32(){let e=this.read(4),t=((e[0]*256+e[1])*256+e[2])*256+e[3];return this.index+=4,t}unpack_uint64(){let e=this.read(8),t=((((((e[0]*256+e[1])*256+e[2])*256+e[3])*256+e[4])*256+e[5])*256+e[6])*256+e[7];return this.index+=8,t}unpack_int8(){let e=this.unpack_uint8();return e<128?e:e-256}unpack_int16(){let e=this.unpack_uint16();return e<32768?e:e-65536}unpack_int32(){let e=this.unpack_uint32();return e<2**31?e:e-2**32}unpack_int64(){let e=this.unpack_uint64();return e<2**63?e:e-2**64}unpack_raw(e){if(this.length<this.index+e)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${e} ${this.length}`);let t=this.dataBuffer.slice(this.index,this.index+e);return this.index+=e,t}unpack_string(e){let t=this.read(e),n=0,s="",r,o;for(;n<e;)r=t[n],r<160?(o=r,n++):(r^192)<32?(o=(r&31)<<6|t[n+1]&63,n+=2):(r^224)<16?(o=(r&15)<<12|(t[n+1]&63)<<6|t[n+2]&63,n+=3):(o=(r&7)<<18|(t[n+1]&63)<<12|(t[n+2]&63)<<6|t[n+3]&63,n+=4),s+=String.fromCodePoint(o);return this.index+=e,s}unpack_array(e){let t=new Array(e);for(let n=0;n<e;n++)t[n]=this.unpack();return t}unpack_map(e){let t={};for(let n=0;n<e;n++){let s=this.unpack();t[s]=this.unpack()}return t}unpack_float(){let e=this.unpack_uint32(),t=e>>31,n=(e>>23&255)-127,s=e&8388607|8388608;return(t===0?1:-1)*s*2**(n-23)}unpack_double(){let e=this.unpack_uint32(),t=this.unpack_uint32(),n=e>>31,s=(e>>20&2047)-1023,o=(e&1048575|1048576)*2**(s-20)+t*2**(s-52);return(n===0?1:-1)*o}read(e){let t=this.index;if(t+e<=this.length)return this.dataView.subarray(t,t+e);throw new Error("BinaryPackFailure: read index out of range")}},Uf=class{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(e){if(typeof e=="string")this.pack_string(e);else if(typeof e=="number")Math.floor(e)===e?this.pack_integer(e):this.pack_double(e);else if(typeof e=="boolean")e===!0?this._bufferBuilder.append(195):e===!1&&this._bufferBuilder.append(194);else if(e===void 0)this._bufferBuilder.append(192);else if(typeof e=="object")if(e===null)this._bufferBuilder.append(192);else{let t=e.constructor;if(e instanceof Array){let n=this.pack_array(e);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else if(e instanceof ArrayBuffer)this.pack_bin(new Uint8Array(e));else if("BYTES_PER_ELEMENT"in e){let n=e;this.pack_bin(new Uint8Array(n.buffer,n.byteOffset,n.byteLength))}else if(e instanceof Date)this.pack_string(e.toString());else{if(e instanceof Blob)return e.arrayBuffer().then(n=>{this.pack_bin(new Uint8Array(n)),this._bufferBuilder.flush()});if(t==Object||t.toString().startsWith("class")){let n=this.pack_object(e);if(n instanceof Promise)return n.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${t.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof e}" not yet supported`);this._bufferBuilder.flush()}pack_bin(e){let t=e.length;if(t<=15)this.pack_uint8(160+t);else if(t<=65535)this._bufferBuilder.append(218),this.pack_uint16(t);else if(t<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(t);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_string(e){let t=this._textEncoder.encode(e),n=t.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_array(e){let t=e.length;if(t<=15)this.pack_uint8(144+t);else if(t<=65535)this._bufferBuilder.append(220),this.pack_uint16(t);else if(t<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(t);else throw new Error("Invalid length");let n=s=>{if(s<t){let r=this.pack(e[s]);return r instanceof Promise?r.then(()=>n(s+1)):n(s+1)}};return n(0)}pack_integer(e){if(e>=-32&&e<=127)this._bufferBuilder.append(e&255);else if(e>=0&&e<=255)this._bufferBuilder.append(204),this.pack_uint8(e);else if(e>=-128&&e<=127)this._bufferBuilder.append(208),this.pack_int8(e);else if(e>=0&&e<=65535)this._bufferBuilder.append(205),this.pack_uint16(e);else if(e>=-32768&&e<=32767)this._bufferBuilder.append(209),this.pack_int16(e);else if(e>=0&&e<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(e);else if(e>=-2147483648&&e<=2147483647)this._bufferBuilder.append(210),this.pack_int32(e);else if(e>=-9223372036854776e3&&e<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(e);else if(e>=0&&e<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(e);else throw new Error("Invalid integer")}pack_double(e){let t=0;e<0&&(t=1,e=-e);let n=Math.floor(Math.log(e)/Math.LN2),s=e/2**n-1,r=Math.floor(s*2**52),o=2**32,a=t<<31|n+1023<<20|r/o&1048575,c=r%o;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(e){let t=Object.keys(e),n=t.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(n);else throw new Error("Invalid length");let s=r=>{if(r<t.length){let o=t[r];if(e.hasOwnProperty(o)){this.pack(o);let a=this.pack(e[o]);if(a instanceof Promise)return a.then(()=>s(r+1))}return s(r+1)}};return s(0)}pack_uint8(e){this._bufferBuilder.append(e)}pack_uint16(e){this._bufferBuilder.append(e>>8),this._bufferBuilder.append(e&255)}pack_uint32(e){let t=e&4294967295;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255)}pack_uint64(e){let t=e/4294967296,n=e%2**32;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_int8(e){this._bufferBuilder.append(e&255)}pack_int16(e){this._bufferBuilder.append((e&65280)>>8),this._bufferBuilder.append(e&255)}pack_int32(e){this._bufferBuilder.append(e>>>24&255),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_int64(e){let t=Math.floor(e/4294967296),n=e%2**32;this._bufferBuilder.append((t&4278190080)>>>24),this._bufferBuilder.append((t&16711680)>>>16),this._bufferBuilder.append((t&65280)>>>8),this._bufferBuilder.append(t&255),this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}constructor(){this._bufferBuilder=new Df,this._textEncoder=new TextEncoder}};var Q0=!0,eg=!0;function Vr(i,e,t){let n=i.match(e);return n&&n.length>=t&&parseFloat(n[t],10)}function Ti(i,e,t){if(!i.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){va("Unable to polyfill events");return}let s=i.RTCPeerConnection.prototype,r=s.addEventListener;s.addEventListener=function(a,c){if(a!==e)return r.apply(this,arguments);let l=h=>{let u=t(h);u&&(c.handleEvent?c.handleEvent(u):c(u))};return this._eventMap=this._eventMap||{},this._eventMap[e]||(this._eventMap[e]=new Map),this._eventMap[e].set(c,l),r.apply(this,[a,l])};let o=s.removeEventListener;s.removeEventListener=function(a,c){if(a!==e||!this._eventMap||!this._eventMap[e])return o.apply(this,arguments);if(!this._eventMap[e].has(c))return o.apply(this,arguments);let l=this._eventMap[e].get(c);return this._eventMap[e].delete(c),this._eventMap[e].size===0&&delete this._eventMap[e],Object.keys(this._eventMap).length===0&&delete this._eventMap,o.apply(this,[a,l])},Object.defineProperty(s,"on"+e,{get(){return this["_on"+e]},set(a){this["_on"+e]&&(this.removeEventListener(e,this["_on"+e]),delete this["_on"+e]),a&&this.addEventListener(e,this["_on"+e]=a)},enumerable:!0,configurable:!0})}function tg(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(Q0=i,i?"adapter.js logging disabled":"adapter.js logging enabled")}function ng(i){return typeof i!="boolean"?new Error("Argument type: "+typeof i+". Please use a boolean."):(eg=!i,"adapter.js deprecation warnings "+(i?"disabled":"enabled"))}function va(){if(typeof window=="object"){if(Q0)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function Wr(i,e){eg&&console.warn(i+" is deprecated, please use "+e+" instead.")}function ig(i){let e={browser:null,version:null};if(typeof i>"u"||!i.navigator||!i.navigator.userAgent)return e.browser="Not a browser.",e;let{navigator:t}=i;if(t.userAgentData&&t.userAgentData.brands){let n=t.userAgentData.brands.find(s=>s.brand==="Chromium");if(n){let s=parseInt(n.version,10);if(s>=90)return{browser:"chrome",version:s}}}if(t.mozGetUserMedia)e.browser="firefox",e.version=parseInt(Vr(t.userAgent,/Firefox\/(\d+)\./,1));else if(t.webkitGetUserMedia||i.isSecureContext===!1&&i.webkitRTCPeerConnection)e.browser="chrome",e.version=parseInt(Vr(t.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(i.RTCPeerConnection&&t.userAgent.match(/AppleWebKit\/(\d+)\./))e.browser="safari",e.version=parseInt(Vr(t.userAgent,/AppleWebKit\/(\d+)\./,1)),e.supportsUnifiedPlan=i.RTCRtpTransceiver&&"currentDirection"in i.RTCRtpTransceiver.prototype,e._safariVersion=Vr(t.userAgent,/Version\/(\d+(\.?\d+))/,1);else return e.browser="Not a supported browser.",e;return e}function j0(i){return Object.prototype.toString.call(i)==="[object Object]"}function Bf(i){return j0(i)?Object.keys(i).reduce(function(e,t){let n=j0(i[t]),s=n?Bf(i[t]):i[t],r=n&&!Object.keys(s).length;return s===void 0||r?e:Object.assign(e,{[t]:s})},{}):i}function kf(i,e,t){!e||t.has(e.id)||(t.set(e.id,e),Object.keys(e).forEach(n=>{n.endsWith("Id")?kf(i,i.get(e[n]),t):n.endsWith("Ids")&&e[n].forEach(s=>{kf(i,i.get(s),t)})}))}function zf(i,e,t){let n=t?"outbound-rtp":"inbound-rtp",s=new Map;if(e===null)return s;let r=[];return i.forEach(o=>{o.type==="track"&&o.trackIdentifier===e.id&&r.push(o)}),r.forEach(o=>{i.forEach(a=>{a.type===n&&a.trackId===o.id&&kf(i,a,s)})}),s}var uh={};Ga(uh,{fixNegotiationNeeded:()=>qf,shimAddTrackRemoveTrack:()=>Xf,shimAddTrackRemoveTrackWithNative:()=>rg,shimGetSendersWithDtmf:()=>Vf,shimGetUserMedia:()=>lh,shimMediaStream:()=>Hf,shimOnTrack:()=>Gf,shimPeerConnection:()=>hh,shimSenderReceiverGetStats:()=>Wf});var sg=va;function lh(i,e){if(e.version>=64)return;let t=i&&i.navigator;if(!t.mediaDevices)return;let n=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;let c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;let h=typeof a[l]=="object"?a[l]:{ideal:a[l]};h.exact!==void 0&&typeof h.exact=="number"&&(h.min=h.max=h.exact);let u=function(f,d){return f?f+d.charAt(0).toUpperCase()+d.slice(1):d==="deviceId"?"sourceId":d};if(h.ideal!==void 0){c.optional=c.optional||[];let f={};typeof h.ideal=="number"?(f[u("min",l)]=h.ideal,c.optional.push(f),f={},f[u("max",l)]=h.ideal,c.optional.push(f)):(f[u("",l)]=h.ideal,c.optional.push(f))}h.exact!==void 0&&typeof h.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[u("",l)]=h.exact):["min","max"].forEach(f=>{h[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[u(f,l)]=h[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},s=function(a,c){if(e.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){let l=function(h,u,f){u in h&&!(f in h)&&(h[f]=h[u],delete h[u])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=n(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});let h=e.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(t.mediaDevices.getSupportedConstraints&&t.mediaDevices.getSupportedConstraints().facingMode&&!h)){delete a.video.facingMode;let u;if(l.exact==="environment"||l.ideal==="environment"?u=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(u=["front"]),u)return t.mediaDevices.enumerateDevices().then(f=>{f=f.filter(_=>_.kind==="videoinput");let d=f.find(_=>u.some(x=>_.label.toLowerCase().includes(x)));return!d&&f.length&&u.includes("back")&&(d=f[f.length-1]),d&&(a.video.deviceId=l.exact?{exact:d.deviceId}:{ideal:d.deviceId}),a.video=n(a.video),sg("chrome: "+JSON.stringify(a)),c(a)})}a.video=n(a.video)}return sg("chrome: "+JSON.stringify(a)),c(a)},r=function(a){return e.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},o=function(a,c,l){s(a,h=>{t.webkitGetUserMedia(h,c,u=>{l&&l(r(u))})})};if(t.getUserMedia=o.bind(t),t.mediaDevices.getUserMedia){let a=t.mediaDevices.getUserMedia.bind(t.mediaDevices);t.mediaDevices.getUserMedia=function(c){return s(c,l=>a(l).then(h=>{if(l.audio&&!h.getAudioTracks().length||l.video&&!h.getVideoTracks().length)throw h.getTracks().forEach(u=>{u.stop()}),new DOMException("","NotFoundError");return h},h=>Promise.reject(r(h))))}}}function Hf(i){i.MediaStream=i.MediaStream||i.webkitMediaStream}function Gf(i,e){if(!(e.version>102))if(typeof i=="object"&&i.RTCPeerConnection&&!("ontrack"in i.RTCPeerConnection.prototype)){Object.defineProperty(i.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(n){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=n)},enumerable:!0,configurable:!0});let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=s=>{s.stream.addEventListener("addtrack",r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.track.id):o={track:r.track};let a=new Event("track");a.track=r.track,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)}),s.stream.getTracks().forEach(r=>{let o;i.RTCPeerConnection.prototype.getReceivers?o=this.getReceivers().find(c=>c.track&&c.track.id===r.id):o={track:r};let a=new Event("track");a.track=r,a.receiver=o,a.transceiver={receiver:o},a.streams=[s.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),t.apply(this,arguments)}}else Ti(i,"track",t=>(t.transceiver||Object.defineProperty(t,"transceiver",{value:{receiver:t.receiver}}),t))}function Vf(i){if(typeof i=="object"&&i.RTCPeerConnection&&!("getSenders"in i.RTCPeerConnection.prototype)&&"createDTMFSender"in i.RTCPeerConnection.prototype){let e=function(s,r){return{track:r,get dtmf(){return this._dtmf===void 0&&(r.kind==="audio"?this._dtmf=s.createDTMFSender(r):this._dtmf=null),this._dtmf},_pc:s}};if(!i.RTCPeerConnection.prototype.getSenders){i.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let s=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(a,c){let l=s.apply(this,arguments);return l||(l=e(this,a),this._senders.push(l)),l};let r=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(a){r.apply(this,arguments);let c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}let t=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(r){this._senders=this._senders||[],t.apply(this,[r]),r.getTracks().forEach(o=>{this._senders.push(e(this,o))})};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(r){this._senders=this._senders||[],n.apply(this,[r]),r.getTracks().forEach(o=>{let a=this._senders.find(c=>c.track===o);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof i=="object"&&i.RTCPeerConnection&&"getSenders"in i.RTCPeerConnection.prototype&&"createDTMFSender"in i.RTCPeerConnection.prototype&&i.RTCRtpSender&&!("dtmf"in i.RTCRtpSender.prototype)){let e=i.RTCPeerConnection.prototype.getSenders;i.RTCPeerConnection.prototype.getSenders=function(){let n=e.apply(this,[]);return n.forEach(s=>s._pc=this),n},Object.defineProperty(i.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function Wf(i,e){if(e.version>=67||!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender&&i.RTCRtpReceiver))return;if(!("getStats"in i.RTCRtpSender.prototype)){let n=i.RTCPeerConnection.prototype.getSenders;n&&(i.RTCPeerConnection.prototype.getSenders=function(){let o=n.apply(this,[]);return o.forEach(a=>a._pc=this),o});let s=i.RTCPeerConnection.prototype.addTrack;s&&(i.RTCPeerConnection.prototype.addTrack=function(){let o=s.apply(this,arguments);return o._pc=this,o}),i.RTCRtpSender.prototype.getStats=function(){let o=this;return this._pc.getStats().then(a=>zf(a,o.track,!0))}}if(!("getStats"in i.RTCRtpReceiver.prototype)){let n=i.RTCPeerConnection.prototype.getReceivers;n&&(i.RTCPeerConnection.prototype.getReceivers=function(){let r=n.apply(this,[]);return r.forEach(o=>o._pc=this),r}),Ti(i,"track",s=>(s.receiver._pc=s.srcElement,s)),i.RTCRtpReceiver.prototype.getStats=function(){let r=this;return this._pc.getStats().then(o=>zf(o,r.track,!1))}}if(!("getStats"in i.RTCRtpSender.prototype&&"getStats"in i.RTCRtpReceiver.prototype))return;let t=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof i.MediaStreamTrack){let s=arguments[0],r,o,a;return this.getSenders().forEach(c=>{c.track===s&&(r?a=!0:r=c)}),this.getReceivers().forEach(c=>(c.track===s&&(o?a=!0:o=c),c.track===s)),a||r&&o?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):r?r.getStats():o?o.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return t.apply(this,arguments)}}function rg(i){i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(o=>this._shimmedLocalStreams[o][0])};let e=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addTrack=function(o,a){if(!a)return e.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let c=e.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};let t=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(o){this._shimmedLocalStreams=this._shimmedLocalStreams||{},o.getTracks().forEach(l=>{if(this.getSenders().find(u=>u.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});let a=this.getSenders();t.apply(this,arguments);let c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[o.id]=[o].concat(c)};let n=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[o.id],n.apply(this,arguments)};let s=i.RTCPeerConnection.prototype.removeTrack;i.RTCPeerConnection.prototype.removeTrack=function(o){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},o&&Object.keys(this._shimmedLocalStreams).forEach(a=>{let c=this._shimmedLocalStreams[a].indexOf(o);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),s.apply(this,arguments)}}function Xf(i,e){if(!i.RTCPeerConnection)return;if(i.RTCPeerConnection.prototype.addTrack&&e.version>=65)return rg(i);let t=i.RTCPeerConnection.prototype.getLocalStreams;i.RTCPeerConnection.prototype.getLocalStreams=function(){let h=t.apply(this);return this._reverseStreams=this._reverseStreams||{},h.map(u=>this._reverseStreams[u.id])};let n=i.RTCPeerConnection.prototype.addStream;i.RTCPeerConnection.prototype.addStream=function(h){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},h.getTracks().forEach(u=>{if(this.getSenders().find(d=>d.track===u))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[h.id]){let u=new i.MediaStream(h.getTracks());this._streams[h.id]=u,this._reverseStreams[u.id]=h,h=u}n.apply(this,[h])};let s=i.RTCPeerConnection.prototype.removeStream;i.RTCPeerConnection.prototype.removeStream=function(h){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},s.apply(this,[this._streams[h.id]||h]),delete this._reverseStreams[this._streams[h.id]?this._streams[h.id].id:h.id],delete this._streams[h.id]},i.RTCPeerConnection.prototype.addTrack=function(h,u){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(x=>x===h))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(x=>x.track===h))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let _=this._streams[u.id];if(_)_.addTrack(h),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let x=new i.MediaStream([h]);this._streams[u.id]=x,this._reverseStreams[x.id]=u,this.addStream(x)}return this.getSenders().find(x=>x.track===h)};function r(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],_=l._streams[d.id];u=u.replace(new RegExp(_.id,"g"),d.id)}),new RTCSessionDescription({type:h.type,sdp:u})}function o(l,h){let u=h.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let d=l._reverseStreams[f],_=l._streams[d.id];u=u.replace(new RegExp(d.id,"g"),_.id)}),new RTCSessionDescription({type:h.type,sdp:u})}["createOffer","createAnswer"].forEach(function(l){let h=i.RTCPeerConnection.prototype[l],u={[l](){let f=arguments;return arguments.length&&typeof arguments[0]=="function"?h.apply(this,[_=>{let x=r(this,_);f[0].apply(null,[x])},_=>{f[1]&&f[1].apply(null,_)},arguments[2]]):h.apply(this,arguments).then(_=>r(this,_))}};i.RTCPeerConnection.prototype[l]=u[l]});let a=i.RTCPeerConnection.prototype.setLocalDescription;i.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=o(this,arguments[0]),a.apply(this,arguments))};let c=Object.getOwnPropertyDescriptor(i.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(i.RTCPeerConnection.prototype,"localDescription",{get(){let l=c.get.apply(this);return l.type===""?l:r(this,l)}}),i.RTCPeerConnection.prototype.removeTrack=function(h){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!h._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(h._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(d=>{this._streams[d].getTracks().find(x=>h.track===x)&&(f=this._streams[d])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(h.track),this.dispatchEvent(new Event("negotiationneeded")))}}function hh(i,e){!i.RTCPeerConnection&&i.webkitRTCPeerConnection&&(i.RTCPeerConnection=i.webkitRTCPeerConnection),i.RTCPeerConnection&&e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=i.RTCPeerConnection.prototype[t],s={[t](){return arguments[0]=new(t==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[t]=s[t]})}function qf(i,e){e.version>102||Ti(i,"negotiationneeded",t=>{let n=t.target;if(!((e.version<72||n.getConfiguration&&n.getConfiguration().sdpSemantics==="plan-b")&&n.signalingState!=="stable"))return t})}var ph={};Ga(ph,{shimAddTransceiver:()=>Qf,shimCreateAnswer:()=>nd,shimCreateOffer:()=>td,shimGetDisplayMedia:()=>og,shimGetParameters:()=>ed,shimGetStats:()=>$f,shimGetUserMedia:()=>fh,shimOnTrack:()=>Yf,shimPeerConnection:()=>dh,shimRTCDataChannel:()=>jf,shimReceiverGetStats:()=>Zf,shimRemoveStream:()=>Kf,shimSenderGetStats:()=>Jf});function fh(i,e){let t=i&&i.navigator;if(!t.mediaDevices)return;let n=i&&i.MediaStreamTrack;if(t.getUserMedia=function(s,r,o){Wr("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),t.mediaDevices.getUserMedia(s).then(r,o)},!(e.version>55&&"autoGainControl"in t.mediaDevices.getSupportedConstraints())){let s=function(o,a,c){a in o&&!(c in o)&&(o[c]=o[a],delete o[a])},r=t.mediaDevices.getUserMedia.bind(t.mediaDevices);if(t.mediaDevices.getUserMedia=function(o){return typeof o=="object"&&typeof o.audio=="object"&&(o=JSON.parse(JSON.stringify(o)),s(o.audio,"autoGainControl","mozAutoGainControl"),s(o.audio,"noiseSuppression","mozNoiseSuppression")),r(o)},n&&n.prototype.getSettings){let o=n.prototype.getSettings;n.prototype.getSettings=function(){let a=o.apply(this,arguments);return s(a,"mozAutoGainControl","autoGainControl"),s(a,"mozNoiseSuppression","noiseSuppression"),a}}if(n&&n.prototype.applyConstraints){let o=n.prototype.applyConstraints;n.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),s(a,"autoGainControl","mozAutoGainControl"),s(a,"noiseSuppression","mozNoiseSuppression")),o.apply(this,[a])}}}}function og(i,e){i.navigator.mediaDevices&&(i.navigator.mediaDevices&&"getDisplayMedia"in i.navigator.mediaDevices||(i.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let s=new DOMException("getDisplayMedia without video constraints is undefined");return s.name="NotFoundError",s.code=8,Promise.reject(s)}return n.video===!0?n.video={mediaSource:e}:n.video.mediaSource=e,i.navigator.mediaDevices.getUserMedia(n)}))}function Yf(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function dh(i,e){typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||(!i.RTCPeerConnection&&i.mozRTCPeerConnection&&(i.RTCPeerConnection=i.mozRTCPeerConnection),e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=i.RTCPeerConnection.prototype[t],s={[t](){return arguments[0]=new(t==="addIceCandidate"?i.RTCIceCandidate:i.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}};i.RTCPeerConnection.prototype[t]=s[t]}))}function $f(i,e){if(typeof i!="object"||!(i.RTCPeerConnection||i.mozRTCPeerConnection)||e.version>=151)return;let t={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},n=i.RTCPeerConnection.prototype.getStats;i.RTCPeerConnection.prototype.getStats=function(){let[r,o,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):n.apply(this,[r||null]).then(c=>{if(e.version<53&&!o)try{c.forEach(l=>{l.type=t[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((h,u)=>{c.set(u,Object.assign({},h,{type:t[h.type]||h.type}))})}return c}).then(o,a)}}function Jf(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpSender.prototype)return;let e=i.RTCPeerConnection.prototype.getSenders;e&&(i.RTCPeerConnection.prototype.getSenders=function(){let s=e.apply(this,[]);return s.forEach(r=>r._pc=this),s});let t=i.RTCPeerConnection.prototype.addTrack;t&&(i.RTCPeerConnection.prototype.addTrack=function(){let s=t.apply(this,arguments);return s._pc=this,s}),i.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function Zf(i){if(!(typeof i=="object"&&i.RTCPeerConnection&&i.RTCRtpSender)||i.RTCRtpSender&&"getStats"in i.RTCRtpReceiver.prototype)return;let e=i.RTCPeerConnection.prototype.getReceivers;e&&(i.RTCPeerConnection.prototype.getReceivers=function(){let n=e.apply(this,[]);return n.forEach(s=>s._pc=this),n}),Ti(i,"track",t=>(t.receiver._pc=t.srcElement,t)),i.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function Kf(i){!i.RTCPeerConnection||"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(t){Wr("removeStream","removeTrack"),this.getSenders().forEach(n=>{n.track&&t.getTracks().includes(n.track)&&this.removeTrack(n)})})}function jf(i){i.DataChannel&&!i.RTCDataChannel&&(i.RTCDataChannel=i.DataChannel)}function Qf(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.addTransceiver;t&&(i.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let s=arguments[1]&&arguments[1].sendEncodings;s===void 0&&(s=[]),s=[...s];let r=s.length>0;r&&s.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});let o=t.apply(this,arguments);if(r){let{sender:a}=o,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=s,a.sendEncodings=s,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return o})}function ed(i,e){if(!(typeof i=="object"&&i.RTCRtpSender)||e.version>=110)return;let t=i.RTCRtpSender.prototype.getParameters;t&&(i.RTCRtpSender.prototype.getParameters=function(){let s=t.apply(this,arguments);return"encodings"in s||(s.encodings=[].concat(this.sendEncodings||[{}])),s})}function td(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}function nd(i,e){if(!(typeof i=="object"&&i.RTCPeerConnection)||e.version>=110)return;let t=i.RTCPeerConnection.prototype.createAnswer;i.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}var mh={};Ga(mh,{shimAudioContext:()=>hd,shimCallbacksAPI:()=>rd,shimConstraints:()=>ag,shimCreateOfferLegacy:()=>ld,shimGetUserMedia:()=>od,shimLocalStreamsAPI:()=>id,shimRTCIceServerUrls:()=>ad,shimRemoteStreamsAPI:()=>sd,shimTrackEventTransceiver:()=>cd});function id(i){if(!(typeof i!="object"||!i.RTCPeerConnection)){if("getLocalStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in i.RTCPeerConnection.prototype)){let e=i.RTCPeerConnection.prototype.addTrack;i.RTCPeerConnection.prototype.addStream=function(n){this._localStreams||(this._localStreams=[]),this._localStreams.includes(n)||this._localStreams.push(n),n.getAudioTracks().forEach(s=>e.call(this,s,n)),n.getVideoTracks().forEach(s=>e.call(this,s,n))},i.RTCPeerConnection.prototype.addTrack=function(n,...s){return s&&s.forEach(r=>{this._localStreams?this._localStreams.includes(r)||this._localStreams.push(r):this._localStreams=[r]}),e.apply(this,arguments)}}"removeStream"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.removeStream=function(t){this._localStreams||(this._localStreams=[]);let n=this._localStreams.indexOf(t);if(n===-1)return;this._localStreams.splice(n,1);let s=t.getTracks();this.getSenders().forEach(r=>{s.includes(r.track)&&this.removeTrack(r)})})}}function sd(i){if(!(typeof i!="object"||!i.RTCPeerConnection)&&("getRemoteStreams"in i.RTCPeerConnection.prototype||(i.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in i.RTCPeerConnection.prototype))){Object.defineProperty(i.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(t){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=t),this.addEventListener("track",this._onaddstreampoly=n=>{n.streams.forEach(s=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(s))return;this._remoteStreams.push(s);let r=new Event("addstream");r.stream=s,this.dispatchEvent(r)})})}});let e=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){let n=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(s){s.streams.forEach(r=>{if(n._remoteStreams||(n._remoteStreams=[]),n._remoteStreams.indexOf(r)>=0)return;n._remoteStreams.push(r);let o=new Event("addstream");o.stream=r,n.dispatchEvent(o)})}),e.apply(n,arguments)}}}function rd(i){if(typeof i!="object"||!i.RTCPeerConnection)return;let e=i.RTCPeerConnection.prototype,t=e.createOffer,n=e.createAnswer,s=e.setLocalDescription,r=e.setRemoteDescription,o=e.addIceCandidate;e.createOffer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=t.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f},e.createAnswer=function(l,h){let u=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[u]);return h?(f.then(l,h),Promise.resolve()):f};let a=function(c,l,h){let u=s.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u};e.setLocalDescription=a,a=function(c,l,h){let u=r.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},e.setRemoteDescription=a,a=function(c,l,h){let u=o.apply(this,[c]);return h?(u.then(l,h),Promise.resolve()):u},e.addIceCandidate=a}function od(i){let e=i&&i.navigator;if(e.mediaDevices&&e.mediaDevices.getUserMedia){let t=e.mediaDevices,n=t.getUserMedia.bind(t);e.mediaDevices.getUserMedia=s=>n(ag(s))}!e.getUserMedia&&e.mediaDevices&&e.mediaDevices.getUserMedia&&(e.getUserMedia=(function(n,s,r){e.mediaDevices.getUserMedia(n).then(s,r)}).bind(e))}function ag(i){return i&&i.video!==void 0?Object.assign({},i,{video:Bf(i.video)}):i}function ad(i){if(!i.RTCPeerConnection)return;let e=i.RTCPeerConnection;i.RTCPeerConnection=function(n,s){if(n&&n.iceServers){let r=[];for(let o=0;o<n.iceServers.length;o++){let a=n.iceServers[o];a.urls===void 0&&a.url?(Wr("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,r.push(a)):r.push(n.iceServers[o])}n.iceServers=r}return new e(n,s)},i.RTCPeerConnection.prototype=e.prototype,"generateCertificate"in e&&Object.defineProperty(i.RTCPeerConnection,"generateCertificate",{get(){return e.generateCertificate}})}function cd(i){typeof i=="object"&&i.RTCTrackEvent&&"receiver"in i.RTCTrackEvent.prototype&&!("transceiver"in i.RTCTrackEvent.prototype)&&Object.defineProperty(i.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function ld(i){let e=i.RTCPeerConnection.prototype.createOffer;i.RTCPeerConnection.prototype.createOffer=function(n){if(n){typeof n.offerToReceiveAudio<"u"&&(n.offerToReceiveAudio=!!n.offerToReceiveAudio);let s=this.getTransceivers().find(o=>o.receiver.track.kind==="audio");n.offerToReceiveAudio===!1&&s?s.direction==="sendrecv"?s.setDirection?s.setDirection("sendonly"):s.direction="sendonly":s.direction==="recvonly"&&(s.setDirection?s.setDirection("inactive"):s.direction="inactive"):n.offerToReceiveAudio===!0&&!s&&this.addTransceiver("audio",{direction:"recvonly"}),typeof n.offerToReceiveVideo<"u"&&(n.offerToReceiveVideo=!!n.offerToReceiveVideo);let r=this.getTransceivers().find(o=>o.receiver.track.kind==="video");n.offerToReceiveVideo===!1&&r?r.direction==="sendrecv"?r.setDirection?r.setDirection("sendonly"):r.direction="sendonly":r.direction==="recvonly"&&(r.setDirection?r.setDirection("inactive"):r.direction="inactive"):n.offerToReceiveVideo===!0&&!r&&this.addTransceiver("video",{direction:"recvonly"})}return e.apply(this,arguments)}}function hd(i){typeof i!="object"||i.AudioContext||(i.AudioContext=i.webkitAudioContext)}var dd={};Ga(dd,{removeExtmapAllowMixed:()=>xh,shimAddIceCandidateNullOrEmpty:()=>Ta,shimConnectionState:()=>_h,shimMaxMessageSize:()=>Sa,shimParameterlessSetLocalDescription:()=>Ea,shimRTCIceCandidate:()=>ba,shimRTCIceCandidateRelayProtocol:()=>gh,shimSendThrowTypeError:()=>Ma});var Xr=hp(fd());function ba(i){if(!i.RTCIceCandidate||i.RTCIceCandidate&&"foundation"in i.RTCIceCandidate.prototype)return;let e=i.RTCIceCandidate;i.RTCIceCandidate=function(n){if(typeof n=="object"&&n.candidate&&n.candidate.indexOf("a=")===0&&(n=JSON.parse(JSON.stringify(n)),n.candidate=n.candidate.substring(2)),n.candidate&&n.candidate.length){let s=new e(n),r=Xr.default.parseCandidate(n.candidate);for(let o in r)o in s||Object.defineProperty(s,o,{value:r[o]});return s.toJSON=function(){return{candidate:s.candidate,sdpMid:s.sdpMid,sdpMLineIndex:s.sdpMLineIndex,usernameFragment:s.usernameFragment}},s}return new e(n)},i.RTCIceCandidate.prototype=e.prototype,Ti(i,"icecandidate",t=>(t.candidate&&Object.defineProperty(t,"candidate",{value:new i.RTCIceCandidate(t.candidate),writable:"false"}),t))}function gh(i){!i.RTCIceCandidate||i.RTCIceCandidate&&"relayProtocol"in i.RTCIceCandidate.prototype||Ti(i,"icecandidate",e=>{if(e.candidate){let t=Xr.default.parseCandidate(e.candidate.candidate);t.type==="relay"&&(e.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[t.priority>>24])}return e})}function Sa(i,e){if(!i.RTCPeerConnection||e.browser==="chrome"&&e.version>102||e.browser==="firefox"&&e.version>=113)return;"sctp"in i.RTCPeerConnection.prototype||Object.defineProperty(i.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});let t=function(a){if(!a||!a.sdp)return!1;let c=Xr.default.splitSections(a.sdp);return c.shift(),c.some(l=>{let h=Xr.default.parseMLine(l);return h&&h.kind==="application"&&h.protocol.indexOf("SCTP")!==-1})},n=function(a){let c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;let l=parseInt(c[1],10);return l!==l?-1:l},s=function(a){let c=65536;return e.browser==="firefox"&&(e.version<57?a===-1?c=16384:c=2147483637:e.version<60?c=e.version===57?65535:65536:c=2147483637),c},r=function(a,c){let l=65536;e.browser==="firefox"&&e.version===57&&(l=65535);let h=Xr.default.matchPrefix(a.sdp,"a=max-message-size:");return h.length>0?l=parseInt(h[0].substring(19),10):e.browser==="firefox"&&c!==-1&&(l=2147483637),l},o=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,e.browser==="chrome"&&e.version>=76){let{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(t(arguments[0])){let c=n(arguments[0]),l=s(c),h=r(arguments[0],c),u;l===0&&h===0?u=Number.POSITIVE_INFINITY:l===0||h===0?u=Math.max(l,h):u=Math.min(l,h);let f={};Object.defineProperty(f,"maxMessageSize",{get(){return u}}),this._sctp=f}return o.apply(this,arguments)}}function Ma(i,e){if(!(i.RTCPeerConnection&&"createDataChannel"in i.RTCPeerConnection.prototype)||e.browser==="chrome"&&e.version>=149||e.browser==="firefox"&&e.version>60)return;function t(s,r){let o=s.send;s.send=function(){let c=arguments[0],l=c.length||c.size||c.byteLength;if(s.readyState==="open"&&r.sctp&&l>r.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+r.sctp.maxMessageSize+" bytes)");return o.apply(s,arguments)}}let n=i.RTCPeerConnection.prototype.createDataChannel;i.RTCPeerConnection.prototype.createDataChannel=function(){let r=n.apply(this,arguments);return t(r,this),r},Ti(i,"datachannel",s=>(t(s.channel,s.target),s))}function _h(i){if(!i.RTCPeerConnection||"connectionState"in i.RTCPeerConnection.prototype)return;let e=i.RTCPeerConnection.prototype;Object.defineProperty(e,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(e,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(t){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),t&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=t)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(t=>{let n=e[t];e[t]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=s=>{let r=s.target;if(r._lastConnectionState!==r.connectionState){r._lastConnectionState=r.connectionState;let o=new Event("connectionstatechange",s);r.dispatchEvent(o)}return s},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function xh(i,e){if(!i.RTCPeerConnection||e.browser==="chrome"&&e.version>=71||e.browser==="safari"&&e._safariVersion>=13.1)return;let t=i.RTCPeerConnection.prototype.setRemoteDescription;i.RTCPeerConnection.prototype.setRemoteDescription=function(s){if(s&&s.sdp&&s.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){let r=s.sdp.split(`
`).filter(o=>o.trim()!=="a=extmap-allow-mixed").join(`
`);i.RTCSessionDescription&&s instanceof i.RTCSessionDescription?arguments[0]=new i.RTCSessionDescription({type:s.type,sdp:r}):s.sdp=r}return t.apply(this,arguments)}}function Ta(i,e){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let t=i.RTCPeerConnection.prototype.addIceCandidate;!t||t.length===0||(i.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(e.browser==="chrome"&&e.version<78||e.browser==="firefox"&&e.version<68||e.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():t.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function Ea(i,e){if(!(i.RTCPeerConnection&&i.RTCPeerConnection.prototype))return;let t=i.RTCPeerConnection.prototype.setLocalDescription;!t||t.length===0||(i.RTCPeerConnection.prototype.setLocalDescription=function(){let s=arguments[0]||{};if(typeof s!="object"||s.type&&s.sdp)return t.apply(this,arguments);if(s={type:s.type,sdp:s.sdp},!s.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":s.type="offer";break;default:s.type="answer";break}return s.sdp||s.type!=="offer"&&s.type!=="answer"?t.apply(this,[s]):(s.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(o=>t.apply(this,[o]))})}var cM=hp(fd());function cg({window:i}={},e={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let t=va,n=ig(i),s={browserDetails:n,commonShim:dd,extractVersion:Vr,disableLog:tg,disableWarnings:ng,sdp:cM};switch(n.browser){case"chrome":if(!uh||!hh||!e.shimChrome)return t("Chrome shim is not included in this adapter release."),s;if(n.version===null)return t("Chrome shim can not determine version, not shimming."),s;t("adapter.js shimming chrome."),s.browserShim=uh,Ta(i,n),Ea(i,n),lh(i,n),Hf(i,n),hh(i,n),Gf(i,n),Xf(i,n),Vf(i,n),Wf(i,n),qf(i,n),ba(i,n),gh(i,n),_h(i,n),Sa(i,n),Ma(i,n),xh(i,n);break;case"firefox":if(!ph||!dh||!e.shimFirefox)return t("Firefox shim is not included in this adapter release."),s;t("adapter.js shimming firefox."),s.browserShim=ph,Ta(i,n),Ea(i,n),fh(i,n),dh(i,n),$f(i,n),Yf(i,n),Kf(i,n),Jf(i,n),Zf(i,n),jf(i,n),Qf(i,n),ed(i,n),td(i,n),nd(i,n),ba(i,n),_h(i,n),Sa(i,n),Ma(i,n);break;case"safari":if(!mh||!e.shimSafari)return t("Safari shim is not included in this adapter release."),s;t("adapter.js shimming safari."),s.browserShim=mh,Ta(i,n),Ea(i,n),ad(i,n),ld(i,n),rd(i,n),id(i,n),sd(i,n),cd(i,n),od(i,n),hd(i,n),ba(i,n),gh(i,n),Sa(i,n),Ma(i,n),xh(i,n);break;default:t("Unsupported browser!");break}return s}var lM=cg({window:typeof window>"u"?void 0:window}),pd=lM;function Bs(i,e,t,n){Object.defineProperty(i,e,{get:t,set:n,enumerable:!0,configurable:!0})}var vh=class{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=e=>{let t=[],n=e.byteLength,s=Math.ceil(n/this.chunkedMTU),r=0,o=0;for(;o<n;){let a=Math.min(n,o+this.chunkedMTU),c=e.slice(o,a),l={__peerData:this._dataCount,n:r,data:c,total:s};t.push(l),o=a,r++}return this._dataCount++,t}}};function hM(i){let e=0;for(let s of i)e+=s.byteLength;let t=new Uint8Array(e),n=0;for(let s of i)t.set(s,n),n+=s.byteLength;return t}var md=pd.default||pd,wa=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){let i=this.getBrowser(),e=this.getVersion();return this.supportedBrowsers.includes(i)?i==="chrome"?e>=this.minChromeVersion:i==="firefox"?e>=this.minFirefoxVersion:i==="safari"?!this.isIOS&&e>=this.minSafariVersion:!1:!1}getBrowser(){return md.browserDetails.browser}getVersion(){return md.browserDetails.version||0}isUnifiedPlanSupported(){let i=this.getBrowser(),e=md.browserDetails.version||0;if(i==="chrome"&&e<this.minChromeVersion)return!1;if(i==="firefox"&&e>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let t,n=!1;try{t=new RTCPeerConnection,t.addTransceiver("audio"),n=!0}catch{}finally{t&&t.close()}return n}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},uM=i=>!i||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(i),hg=()=>Math.random().toString(36).slice(2),lg={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},gd=class extends vh{noop(){}blobToArrayBuffer(e,t){let n=new FileReader;return n.onload=function(s){s.target&&t(s.target.result)},n.readAsArrayBuffer(e),n}binaryStringToArrayBuffer(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n)&255;return t.buffer}isSecure(){return location.protocol==="https:"}constructor(...e){super(...e),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=lg,this.browser=wa.getBrowser(),this.browserVersion=wa.getVersion(),this.pack=Ff,this.unpack=Of,this.supports=(function(){let t={browser:wa.isBrowserSupported(),webRTC:wa.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!t.webRTC)return t;let n;try{n=new RTCPeerConnection(lg),t.audioVideo=!0;let s;try{s=n.createDataChannel("_PEERJSTEST",{ordered:!0}),t.data=!0,t.reliable=!!s.ordered;try{s.binaryType="blob",t.binaryBlob=!wa.isIOS}catch{}}catch{}finally{s&&s.close()}}catch{}finally{n&&n.close()}return t})(),this.validateId=uM,this.randomToken=hg}},Un=new gd,fM="PeerJS: ";var _d=class{get logLevel(){return this._logLevel}set logLevel(e){this._logLevel=e}log(...e){this._logLevel>=3&&this._print(3,...e)}warn(...e){this._logLevel>=2&&this._print(2,...e)}error(...e){this._logLevel>=1&&this._print(1,...e)}setLogFunction(e){this._print=e}_print(e,...t){let n=[fM,...t];for(let s in n)n[s]instanceof Error&&(n[s]="("+n[s].name+") "+n[s].message);e>=3?console.log(...n):e>=2?console.warn("WARNING",...n):e>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},De=new _d,Rd={},dM=Object.prototype.hasOwnProperty,Pn="~";function Pa(){}Object.create&&(Pa.prototype=Object.create(null),new Pa().__proto__||(Pn=!1));function pM(i,e,t){this.fn=i,this.context=e,this.once=t||!1}function ug(i,e,t,n,s){if(typeof t!="function")throw new TypeError("The listener must be a function");var r=new pM(t,n||i,s),o=Pn?Pn+e:e;return i._events[o]?i._events[o].fn?i._events[o]=[i._events[o],r]:i._events[o].push(r):(i._events[o]=r,i._eventsCount++),i}function yh(i,e){--i._eventsCount===0?i._events=new Pa:delete i._events[e]}function Tn(){this._events=new Pa,this._eventsCount=0}Tn.prototype.eventNames=function(){var e=[],t,n;if(this._eventsCount===0)return e;for(n in t=this._events)dM.call(t,n)&&e.push(Pn?n.slice(1):n);return Object.getOwnPropertySymbols?e.concat(Object.getOwnPropertySymbols(t)):e};Tn.prototype.listeners=function(e){var t=Pn?Pn+e:e,n=this._events[t];if(!n)return[];if(n.fn)return[n.fn];for(var s=0,r=n.length,o=new Array(r);s<r;s++)o[s]=n[s].fn;return o};Tn.prototype.listenerCount=function(e){var t=Pn?Pn+e:e,n=this._events[t];return n?n.fn?1:n.length:0};Tn.prototype.emit=function(e,t,n,s,r,o){var a=Pn?Pn+e:e;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,h,u;if(c.fn){switch(c.once&&this.removeListener(e,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,t),!0;case 3:return c.fn.call(c.context,t,n),!0;case 4:return c.fn.call(c.context,t,n,s),!0;case 5:return c.fn.call(c.context,t,n,s,r),!0;case 6:return c.fn.call(c.context,t,n,s,r,o),!0}for(u=1,h=new Array(l-1);u<l;u++)h[u-1]=arguments[u];c.fn.apply(c.context,h)}else{var f=c.length,d;for(u=0;u<f;u++)switch(c[u].once&&this.removeListener(e,c[u].fn,void 0,!0),l){case 1:c[u].fn.call(c[u].context);break;case 2:c[u].fn.call(c[u].context,t);break;case 3:c[u].fn.call(c[u].context,t,n);break;case 4:c[u].fn.call(c[u].context,t,n,s);break;default:if(!h)for(d=1,h=new Array(l-1);d<l;d++)h[d-1]=arguments[d];c[u].fn.apply(c[u].context,h)}}return!0};Tn.prototype.on=function(e,t,n){return ug(this,e,t,n,!1)};Tn.prototype.once=function(e,t,n){return ug(this,e,t,n,!0)};Tn.prototype.removeListener=function(e,t,n,s){var r=Pn?Pn+e:e;if(!this._events[r])return this;if(!t)return yh(this,r),this;var o=this._events[r];if(o.fn)o.fn===t&&(!s||o.once)&&(!n||o.context===n)&&yh(this,r);else{for(var a=0,c=[],l=o.length;a<l;a++)(o[a].fn!==t||s&&!o[a].once||n&&o[a].context!==n)&&c.push(o[a]);c.length?this._events[r]=c.length===1?c[0]:c:yh(this,r)}return this};Tn.prototype.removeAllListeners=function(e){var t;return e?(t=Pn?Pn+e:e,this._events[t]&&yh(this,t)):(this._events=new Pa,this._eventsCount=0),this};Tn.prototype.off=Tn.prototype.removeListener;Tn.prototype.addListener=Tn.prototype.on;Tn.prefixed=Pn;Tn.EventEmitter=Tn;Rd=Tn;var zs={};Bs(zs,"ConnectionType",()=>hs);Bs(zs,"PeerErrorType",()=>$t);Bs(zs,"BaseConnectionErrorType",()=>xd);Bs(zs,"DataConnectionErrorType",()=>Pd);Bs(zs,"SerializationType",()=>wh);Bs(zs,"SocketEventType",()=>ls);Bs(zs,"ServerMessageType",()=>Mn);var hs=(function(i){return i.Data="data",i.Media="media",i})({}),$t=(function(i){return i.BrowserIncompatible="browser-incompatible",i.Disconnected="disconnected",i.InvalidID="invalid-id",i.InvalidKey="invalid-key",i.Network="network",i.PeerUnavailable="peer-unavailable",i.SslUnavailable="ssl-unavailable",i.ServerError="server-error",i.SocketError="socket-error",i.SocketClosed="socket-closed",i.UnavailableID="unavailable-id",i.WebRTC="webrtc",i})({}),xd=(function(i){return i.NegotiationFailed="negotiation-failed",i.ConnectionClosed="connection-closed",i})({}),Pd=(function(i){return i.NotOpenYet="not-open-yet",i.MessageToBig="message-too-big",i})({}),wh=(function(i){return i.Binary="binary",i.BinaryUTF8="binary-utf8",i.JSON="json",i.None="raw",i})({}),ls=(function(i){return i.Message="message",i.Disconnected="disconnected",i.Error="error",i.Close="close",i})({}),Mn=(function(i){return i.Heartbeat="HEARTBEAT",i.Candidate="CANDIDATE",i.Offer="OFFER",i.Answer="ANSWER",i.Open="OPEN",i.Error="ERROR",i.IdTaken="ID-TAKEN",i.InvalidKey="INVALID-KEY",i.Leave="LEAVE",i.Expire="EXPIRE",i})({}),fg="1.5.5",yd=class extends Rd.EventEmitter{constructor(e,t,n,s,r,o=5e3){super(),this.pingInterval=o,this._disconnected=!0,this._messagesQueue=[];let a=e?"wss://":"ws://";this._baseUrl=a+t+":"+n+s+"peerjs?key="+r}start(e,t){this._id=e;let n=`${this._baseUrl}&id=${e}&token=${t}`;this._socket||!this._disconnected||(this._socket=new WebSocket(n+"&version="+fg),this._disconnected=!1,this._socket.onmessage=s=>{let r;try{r=JSON.parse(s.data),De.log("Server message received:",r)}catch{De.log("Invalid server message",s.data);return}this.emit(ls.Message,r)},this._socket.onclose=s=>{this._disconnected||(De.log("Socket closed.",s),this._cleanup(),this._disconnected=!0,this.emit(ls.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),De.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){De.log("Cannot send heartbeat, because socket closed");return}let e=JSON.stringify({type:Mn.Heartbeat});this._socket.send(e),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){let e=[...this._messagesQueue];this._messagesQueue=[];for(let t of e)this.send(t)}send(e){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(e);return}if(!e.type){this.emit(ls.Error,"Invalid message");return}if(!this._wsOpen())return;let t=JSON.stringify(e);this._socket.send(t)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}},bh=class{constructor(e){this.connection=e}startConnection(e){let t=this._startPeerConnection();if(this.connection.peerConnection=t,this.connection.type===hs.Media&&e._stream&&this._addTracksToConnection(e._stream,t),e.originator){let n=this.connection,s={ordered:!!e.reliable},r=t.createDataChannel(n.label,s);n._initializeDataChannel(r),this._makeOffer()}else this.handleSDP("OFFER",e.sdp)}_startPeerConnection(){De.log("Creating RTCPeerConnection.");let e=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(e),e}_setupListeners(e){let t=this.connection.peer,n=this.connection.connectionId,s=this.connection.type,r=this.connection.provider;De.log("Listening for ICE candidates."),e.onicecandidate=o=>{!o.candidate||!o.candidate.candidate||(De.log(`Received ICE candidates for ${t}:`,o.candidate),r.socket.send({type:Mn.Candidate,payload:{candidate:o.candidate,type:s,connectionId:n},dst:t}))},e.oniceconnectionstatechange=()=>{switch(e.iceConnectionState){case"failed":De.log("iceConnectionState is failed, closing connections to "+t),this.connection.emitError(xd.NegotiationFailed,"Negotiation of connection to "+t+" failed."),this.connection.close();break;case"closed":De.log("iceConnectionState is closed, closing connections to "+t),this.connection.emitError(xd.ConnectionClosed,"Connection to "+t+" closed."),this.connection.close();break;case"disconnected":De.log("iceConnectionState changed to disconnected on the connection with "+t);break;case"completed":e.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",e.iceConnectionState)},De.log("Listening for data channel"),e.ondatachannel=o=>{De.log("Received data channel");let a=o.channel;r.getConnection(t,n)._initializeDataChannel(a)},De.log("Listening for remote stream"),e.ontrack=o=>{De.log("Received remote stream");let a=o.streams[0],c=r.getConnection(t,n);if(c.type===hs.Media){let l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){De.log("Cleaning up PeerConnection to "+this.connection.peer);let e=this.connection.peerConnection;if(!e)return;this.connection.peerConnection=null,e.onicecandidate=e.oniceconnectionstatechange=e.ondatachannel=e.ontrack=()=>{};let t=e.signalingState!=="closed",n=!1,s=this.connection.dataChannel;s&&(n=!!s.readyState&&s.readyState!=="closed"),(t||n)&&e.close()}async _makeOffer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createOffer(this.connection.options.constraints);De.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),De.log("Set localDescription:",n,`for:${this.connection.peer}`);let s={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===hs.Data){let r=this.connection;s={...s,label:r.label,reliable:r.reliable,serialization:r.serialization}}t.socket.send({type:Mn.Offer,payload:s,dst:this.connection.peer})}catch(s){s!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(t.emitError($t.WebRTC,s),De.log("Failed to setLocalDescription, ",s))}}catch(n){t.emitError($t.WebRTC,n),De.log("Failed to createOffer, ",n)}}async _makeAnswer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createAnswer();De.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),De.log("Set localDescription:",n,`for:${this.connection.peer}`),t.socket.send({type:Mn.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(s){t.emitError($t.WebRTC,s),De.log("Failed to setLocalDescription, ",s)}}catch(n){t.emitError($t.WebRTC,n),De.log("Failed to create answer, ",n)}}async handleSDP(e,t){t=new RTCSessionDescription(t);let n=this.connection.peerConnection,s=this.connection.provider;De.log("Setting remote description",t);let r=this;try{await n.setRemoteDescription(t),De.log(`Set remoteDescription:${e} for:${this.connection.peer}`),e==="OFFER"&&await r._makeAnswer()}catch(o){s.emitError($t.WebRTC,o),De.log("Failed to setRemoteDescription, ",o)}}async handleCandidate(e){De.log("handleCandidate:",e);try{await this.connection.peerConnection.addIceCandidate(e),De.log(`Added ICE candidate for:${this.connection.peer}`)}catch(t){this.connection.provider.emitError($t.WebRTC,t),De.log("Failed to handleCandidate, ",t)}}_addTracksToConnection(e,t){if(De.log(`add tracks from stream ${e.id} to peer connection`),!t.addTrack)return De.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");e.getTracks().forEach(n=>{t.addTrack(n,e)})}_addStreamToMediaConnection(e,t){De.log(`add stream ${e.id} to media connection ${t.connectionId}`),t.addStream(e)}},Sh=class extends Rd.EventEmitter{emitError(e,t){De.error("Error:",t),this.emit("error",new vd(`${e}`,t))}},vd=class extends Error{constructor(e,t){typeof t=="string"?super(t):(super(),Object.assign(this,t)),this.type=e}},Mh=class extends Sh{get open(){return this._open}constructor(e,t,n){super(),this.peer=e,this.provider=t,this.options=n,this._open=!1,this.metadata=n.metadata}},Ed,Ca=class Ca extends Mh{get type(){return hs.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(e,t,n){super(e,t,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||Ca.ID_PREFIX+Un.randomToken(),this._negotiator=new bh(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{De.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{De.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(e){De.log("Receiving stream",e),this._remoteStream=e,super.emit("stream",e)}handleMessage(e){let t=e.type,n=e.payload;switch(e.type){case Mn.Answer:this._negotiator.handleSDP(t,n.sdp),this._open=!0;break;case Mn.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:De.warn(`Unrecognized message type:${t} from peer:${this.peer}`);break}}answer(e,t={}){if(this._localStream){De.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=e,t&&t.sdpTransform&&(this.options.sdpTransform=t.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:e});let n=this.provider._getMessages(this.connectionId);for(let s of n)this.handleMessage(s);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}};Ed=new WeakMap,Qr(Ca,Ed,Ca.ID_PREFIX="mc_");var Th=Ca,bd=class{constructor(e){this._options=e}_buildRequest(e){let t=this._options.secure?"https":"http",{host:n,port:s,path:r,key:o}=this._options,a=new URL(`${t}://${n}:${s}${r}${o}/${e}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",fg),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let e=await this._buildRequest("id");if(e.status!==200)throw new Error(`Error. Status:${e.status}`);return e.text()}catch(e){De.error("Error retrieving ID",e);let t="";throw this._options.path==="/"&&this._options.host!==Un.CLOUD_HOST&&(t=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+t)}}async listAllPeers(){try{let e=await this._buildRequest("peers");if(e.status!==200){if(e.status===401){let t="";throw this._options.host===Un.CLOUD_HOST?t="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":t="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+t)}throw new Error(`Error. Status:${e.status}`)}return e.json()}catch(e){throw De.error("Error retrieving list peers",e),new Error("Could not get list peers from the server."+e)}}},wd,Ad,ks=class ks extends Mh{get type(){return hs.Data}constructor(e,t,n){super(e,t,n),this.connectionId=this.options.connectionId||ks.ID_PREFIX+hg(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new bh(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{De.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=t=>{De.log(`DC#${this.connectionId} dc onmessage:`,t.data)},this.dataChannel.onclose=()=>{De.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(e){if(e!=null&&e.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(e,t=!1){if(!this.open){this.emitError(Pd.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(e,t)}async handleMessage(e){let t=e.payload;switch(e.type){case Mn.Answer:await this._negotiator.handleSDP(e.type,t.sdp);break;case Mn.Candidate:await this._negotiator.handleCandidate(t.candidate);break;default:De.warn("Unrecognized message type:",e.type,"from peer:",this.peer);break}}};wd=new WeakMap,Ad=new WeakMap,Qr(ks,wd,ks.ID_PREFIX="dc_"),Qr(ks,Ad,ks.MAX_BUFFERED_AMOUNT=8388608);var Eh=ks,Ia=class extends Eh{get bufferSize(){return this._bufferSize}_initializeDataChannel(e){super._initializeDataChannel(e),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",t=>this._handleDataMessage(t))}_bufferedSend(e){(this._buffering||!this._trySend(e))&&(this._buffer.push(e),this._bufferSize=this._buffer.length)}_trySend(e){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>Eh.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(e)}catch(t){return De.error(`DC#:${this.connectionId} Error when sending:`,t),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;let e=this._buffer[0];this._trySend(e)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(e){if(e!=null&&e.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...e){super(...e),this._buffer=[],this._bufferSize=0,this._buffering=!1}},Aa=class extends Ia{close(e){super.close(e),this._chunkedData={}}constructor(e,t,n){super(e,t,n),this.chunker=new vh,this.serialization=wh.Binary,this._chunkedData={}}_handleDataMessage({data:e}){let t=Of(e),n=t.__peerData;if(n){if(n.type==="close"){this.close();return}this._handleChunk(t);return}this.emit("data",t)}_handleChunk(e){let t=e.__peerData,n=this._chunkedData[t]||{data:[],count:0,total:e.total};if(n.data[e.n]=new Uint8Array(e.data),n.count++,this._chunkedData[t]=n,n.total===n.count){delete this._chunkedData[t];let s=hM(n.data);this._handleDataMessage({data:s})}}_send(e,t){let n=Ff(e);if(n instanceof Promise)return this._send_blob(n);if(!t&&n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}async _send_blob(e){let t=await e;if(t.byteLength>this.chunker.chunkedMTU){this._sendChunks(t);return}this._bufferedSend(t)}_sendChunks(e){let t=this.chunker.chunk(e);De.log(`DC#${this.connectionId} Try to send ${t.length} chunks...`);for(let n of t)this.send(n,!0)}},Sd=class extends Ia{_handleDataMessage({data:e}){super.emit("data",e)}_send(e,t){this._bufferedSend(e)}constructor(...e){super(...e),this.serialization=wh.None}},Md=class extends Ia{_handleDataMessage({data:e}){let t=this.parse(this.decoder.decode(e)),n=t.__peerData;if(n&&n.type==="close"){this.close();return}this.emit("data",t)}_send(e,t){let n=this.encoder.encode(this.stringify(e));if(n.byteLength>=Un.chunkedMTU){this.emitError(Pd.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(n)}constructor(...e){super(...e),this.serialization=wh.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}};var Cd,Ra=class Ra extends Sh{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let e=Object.create(null);for(let[t,n]of this._connections)e[t]=n;return e}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(e,t){super(),this._serializers={raw:Sd,json:Md,binary:Aa,"binary-utf8":Aa,default:Aa},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let n;if(e&&e.constructor==Object?t=e:e&&(n=e.toString()),t={debug:0,host:Un.CLOUD_HOST,port:Un.CLOUD_PORT,path:"/",key:Ra.DEFAULT_KEY,token:Un.randomToken(),config:Un.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...t},this._options=t,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==Un.CLOUD_HOST?this._options.secure=Un.isSecure():this._options.host==Un.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&De.setLogFunction(this._options.logFunction),De.logLevel=this._options.debug||0,this._api=new bd(t),this._socket=this._createServerConnection(),!Un.supports.audioVideo&&!Un.supports.data){this._delayedAbort($t.BrowserIncompatible,"The current browser does not support WebRTC");return}if(n&&!Un.validateId(n)){this._delayedAbort($t.InvalidID,`ID "${n}" is invalid`);return}n?this._initialize(n):this._api.retrieveId().then(s=>this._initialize(s)).catch(s=>this._abort($t.ServerError,s))}_createServerConnection(){let e=new yd(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return e.on(ls.Message,t=>{this._handleMessage(t)}),e.on(ls.Error,t=>{this._abort($t.SocketError,t)}),e.on(ls.Disconnected,()=>{this.disconnected||(this.emitError($t.Network,"Lost connection to server."),this.disconnect())}),e.on(ls.Close,()=>{this.disconnected||this._abort($t.SocketClosed,"Underlying socket is already closed.")}),e}_initialize(e){this._id=e,this.socket.start(e,this._options.token)}_handleMessage(e){let t=e.type,n=e.payload,s=e.src;switch(t){case Mn.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case Mn.Error:this._abort($t.ServerError,n.msg);break;case Mn.IdTaken:this._abort($t.UnavailableID,`ID "${this.id}" is taken`);break;case Mn.InvalidKey:this._abort($t.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case Mn.Leave:De.log(`Received leave message from ${s}`),this._cleanupPeer(s),this._connections.delete(s);break;case Mn.Expire:this.emitError($t.PeerUnavailable,`Could not connect to peer ${s}`);break;case Mn.Offer:{let r=n.connectionId,o=this.getConnection(s,r);if(o&&(o.close(),De.warn(`Offer received for existing Connection ID:${r}`)),n.type===hs.Media){let c=new Th(s,this,{connectionId:r,_payload:n,metadata:n.metadata});o=c,this._addConnection(s,o),this.emit("call",c)}else if(n.type===hs.Data){let c=new this._serializers[n.serialization](s,this,{connectionId:r,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});o=c,this._addConnection(s,o),this.emit("connection",c)}else{De.warn(`Received malformed connection type:${n.type}`);return}let a=this._getMessages(r);for(let c of a)o.handleMessage(c);break}default:{if(!n){De.warn(`You received a malformed message from ${s} of type ${t}`);return}let r=n.connectionId,o=this.getConnection(s,r);o&&o.peerConnection?o.handleMessage(e):r?this._storeMessage(r,e):De.warn("You received an unrecognized message:",e);break}}}_storeMessage(e,t){this._lostMessages.has(e)||this._lostMessages.set(e,[]),this._lostMessages.get(e).push(t)}_getMessages(e){let t=this._lostMessages.get(e);return t?(this._lostMessages.delete(e),t):[]}connect(e,t={}){if(t={serialization:"default",...t},this.disconnected){De.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError($t.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[t.serialization](e,this,t);return this._addConnection(e,n),n}call(e,t,n={}){if(this.disconnected){De.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError($t.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!t){De.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}let s=new Th(e,this,{...n,_stream:t});return this._addConnection(e,s),s}_addConnection(e,t){De.log(`add connection ${t.type}:${t.connectionId} to peerId:${e}`),this._connections.has(e)||this._connections.set(e,[]),this._connections.get(e).push(t)}_removeConnection(e){let t=this._connections.get(e.peer);if(t){let n=t.indexOf(e);n!==-1&&t.splice(n,1)}this._lostMessages.delete(e.connectionId)}getConnection(e,t){let n=this._connections.get(e);if(!n)return null;for(let s of n)if(s.connectionId===t)return s;return null}_delayedAbort(e,t){setTimeout(()=>{this._abort(e,t)},0)}_abort(e,t){De.error("Aborting!"),this.emitError(e,t),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(De.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let e of this._connections.keys())this._cleanupPeer(e),this._connections.delete(e);this.socket.removeAllListeners()}_cleanupPeer(e){let t=this._connections.get(e);if(t)for(let n of t)n.close()}disconnect(){if(this.disconnected)return;let e=this.id;De.log(`Disconnect peer with ID:${e}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=e,this._id=null,this.emit("disconnected",e)}reconnect(){if(this.disconnected&&!this.destroyed)De.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)De.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(e=t=>{}){this._api.listAllPeers().then(t=>e(t)).catch(t=>this._abort($t.ServerError,t))}};Cd=new WeakMap,Qr(Ra,Cd,Ra.DEFAULT_KEY="peerjs");var Td=Ra;var dg=Td;var mM="ddcv-",gM=()=>Object.assign({debug:1},self.DDCV_PEER||{});function Id(i){return{present:!!i.p,run:(i.r||0)/100,lane:i.l||0,laneX:(i.x||0)/100,crouch:!!i.c,air:!!i.a,jumpSeq:i.j||0,boostSeq:i.b||0,handsUp:!!i.u,steps:i.s||0,calibProgress:(i.cp||0)/100,calibrated:!!i.cd,calibrating:!!i.cl,hint:i.h||"ok",fullBody:!!i.f,cursor:i.k?{x:i.k[0]/1e3,y:i.k[1]/1e3}:null}}function Ld(i){if(!i)return null;let e=[];for(let t=0;t+2<i.length;t+=3)e.push([i[t]/1e3,i[t+1]/1e3,i[t+2]]);return e}var Ah=class{constructor({onMessage:e,onStatus:t}){this.onMessage=e,this.onStatus=t,this.peer=null,this.conn=null,this.code="",this.closed=!0,this.lastMsg=0,this.state="idle"}_status(e,t){this.state=e,this.onStatus&&this.onStatus(e,t)}start(){this.destroy(),this.closed=!1,this.code=A0(),this._status("starting");let e;try{e=new dg(mM+this.code,gM())}catch(t){this._status("neterror",t);return}this.peer=e,e.on("open",()=>{e===this.peer&&this._status(this.conn?"connected":"waiting")}),e.on("connection",t=>this._accept(t)),e.on("disconnected",()=>{this.closed||e!==this.peer||setTimeout(()=>{if(!this.closed&&e===this.peer&&!e.destroyed)try{e.reconnect()}catch{}},1500)}),e.on("error",t=>{if(e===this.peer){if(t.type==="unavailable-id"){this.start();return}["network","server-error","socket-error","socket-closed","browser-incompatible","ssl-unavailable"].includes(t.type)&&(this.connected||this._status("neterror",t))}})}_accept(e){this.connected||this._status("pairing"),e.on("open",()=>{if(this.conn&&this.conn!==e)try{this.conn.close()}catch{}this.conn=e,this.lastMsg=performance.now(),this._status("connected")}),e.on("data",t=>{e!==this.conn||!t||typeof t!="object"||(this.lastMsg=performance.now(),this.onMessage(t))}),e.on("close",()=>{e===this.conn&&(this.conn=null,this.closed||this._status("waiting"))}),e.on("error",()=>{})}get connected(){return!!(this.conn&&this.conn.open)}send(e){if(this.connected)try{this.conn.send(e)}catch{}}destroy(){this.closed=!0;let e=this.peer;if(this.peer=null,this.conn=null,e)try{e.destroy()}catch{}}};var Ut=(i,e="0 0 24 24")=>`<svg viewBox="${e}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${i}</svg>`,us=i=>`<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${i}</svg>`,fs=(i,e)=>`<circle cx="${i}" cy="${e}" r="9" fill="currentColor" stroke="none"/>`,La={play:Ut('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),camera:Ut('<rect x="3" y="7" width="18" height="12" rx="3"/><circle cx="12" cy="13" r="3.4"/><path d="M8.5 7l1.6-2.5h3.8L15.5 7"/>'),phone:Ut('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10 18.5h4"/><rect x="9.4" y="6.5" width="5.2" height="5.2" rx=".6"/>'),remote:Ut('<rect x="7" y="2.5" width="10" height="19" rx="4"/><circle cx="12" cy="8.5" r="2.3"/><path d="M10 14h.01M14 14h.01M10 17.5h.01M14 17.5h.01"/>'),gear:Ut('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),help:Ut('<circle cx="12" cy="12" r="9.2"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 4"/><path d="M12 17.6h.01"/>'),home:Ut('<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>'),star:Ut('<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/>'),trophy:Ut('<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20.5h8"/>'),retry:Ut('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4.2h4.2"/>'),back:Ut('<path d="M15 5l-7 7 7 7"/>'),left:Ut('<path d="M15 4.5L7.5 12 15 19.5"/>'),right:Ut('<path d="M9 4.5l7.5 7.5L9 19.5"/>'),check:Ut('<path d="M4.5 12.5l5 5 10-11"/>'),pause:Ut('<path d="M9 5v14M15 5v14"/>'),smile:Ut('<circle cx="12" cy="12" r="9.2"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),image:Ut('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15l-5-5-8.5 9.5"/>'),trash:Ut('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),clock:Ut('<circle cx="12" cy="12" r="9.2"/><path d="M12 7v5l3.2 2"/>'),qr:Ut('<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5M20.5 14v6.5H14v-3"/>'),music:Ut('<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),wifi:Ut('<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9.2 16a4 4 0 0 1 5.6 0"/><path d="M12 19.5h.01"/>'),sun:Ut('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),shield:Ut('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),stand:us(fs(50,16)+'<path d="M50 26v30M50 33L35 50M50 33l15 17M50 56L40 88M50 56l10 32"/>'),run:us(fs(54,14)+'<path d="M51 24l-4 30M50 31l13 11 7-11M50 31L38 42l-5 12M47 54l15 9-6 16M47 54l-3 18-3 18"/>'),leanL:us(fs(34,18)+'<path d="M40 27l12 29M43 34L28 46M43 34l15 11M52 56l-8 32M52 56l10 32M22 70H6M13 63l-7 7 7 7"/>'),leanR:us(fs(66,18)+'<path d="M60 27L48 56M57 34l15 12M57 34L42 45M48 56l8 32M48 56l-10 32M78 70h16M87 63l7 7-7 7"/>'),jump:us(fs(50,12)+'<path d="M50 22v26M50 28L36 13M50 28l14-15M50 48l-11 11 4 11M50 48l11 11-4 11M30 92h40" /><path d="M24 80h8M68 80h8" stroke-width="5"/>'),crouch:us(fs(48,38)+'<path d="M49 48l-2 20M48 53l16 6M48 53l-12 9M47 68l16 6-5 16M47 68l-12 8 3 14"/>'),hands:us(fs(50,26)+'<path d="M50 36v28M50 41L36 15M50 41l14-26M50 64l-8 26M50 64l8 26M28 8l-4-4M72 8l4-4M20 18h-5M80 18h5" />'),point:us(fs(42,20)+'<path d="M42 30v30M42 36l16-6 14-14M42 36l-9 18M42 60l-8 28M42 60l8 28" /><circle cx="80" cy="10" r="6" stroke-width="5"/>')};function pg(i=document){for(let e of i.querySelectorAll("[data-icon]")){let t=La[e.dataset.icon];t&&!e.firstElementChild&&(e.innerHTML=t),e.classList.add("ic")}}var mg=1.25,Ch=class{constructor({onAct:e,sound:t}){this.onAct=e,this.sound=t,this.screens={};for(let n of document.querySelectorAll(".screen"))this.screens[n.id.replace("s-","")]=n;this.cur="loading",this.focusEl=null,this.hand=document.getElementById("hand"),this.ring=this.hand.querySelector(".ring"),this.dwellEl=null,this.dwellT=0,this.cool=0,this.toastEl=document.getElementById("toast"),pg(),document.addEventListener("click",n=>{let s=n.target.closest("[data-act], .seg button");!s||s.disabled||(this.sound.unlock(),this._fire(s))}),document.addEventListener("pointermove",()=>document.body.classList.remove("kbd"),{passive:!0})}_fire(e){if(this.sound.unlock(),e.closest(".seg")){this.onAct("seg",e),this.sound.play("select");return}this.sound.play("select"),this.onAct(e.dataset.act,e)}show(e,{focus:t}={}){for(let s in this.screens)this.screens[s].classList.toggle("show",s===e);this.cur=e,document.body.dataset.screen=e,this.dwellEl=null,this.dwellT=0,this.cool=.6;let n=t&&this.screens[e].querySelector(t)||this.focusables()[0];this.setFocus(n||null,!1)}focusables(){let e=this.screens[this.cur];return e?[...(e.querySelector(".modal:not([hidden])")||e).querySelectorAll("[data-act], .seg button")].filter(s=>!s.disabled&&s.offsetParent!==null):[]}setFocus(e,t=!0){if(this.focusEl&&this.focusEl.classList.remove("focus"),this.focusEl=e,e){e.classList.add("focus");try{e.focus({preventScroll:!0})}catch{e.focus()}t&&this.sound.play("move"),this.onFocus&&this.onFocus(e)}}move(e){document.body.classList.add("kbd");let t=this.focusables();if(!t.length)return;let n=t.includes(this.focusEl)?this.focusEl:null;if(!n){this.setFocus(t[0]);return}let s=n.getBoundingClientRect(),r={x:s.left+s.width/2,y:s.top+s.height/2},o={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[e],a=null,c=1/0;for(let l of t){if(l===n)continue;let h=l.getBoundingClientRect(),u=h.left+h.width/2-r.x,f=h.top+h.height/2-r.y,d=u*o[0]+f*o[1];if(d<=4)continue;let _=Math.abs(u*o[1]-f*o[0]),x=d+_*2.2;x<c&&(c=x,a=l)}a&&this.setFocus(a)}activate(){this.focusEl&&this.focusables().includes(this.focusEl)&&this._fire(this.focusEl)}updateHand(e,t){if(this.cool-=t,!e){this.hideHand();return}let n=e.x*innerWidth,s=e.y*innerHeight;this.hand.hidden=!1,this.hand.style.transform=`translate(${n}px, ${s}px)`;let r=document.elementFromPoint(n,s);r=r&&r.closest("[data-act], .seg button"),r&&(r.disabled||!this.focusables().includes(r))&&(r=null),r!==this.dwellEl&&(this.dwellEl&&this.dwellEl.classList.remove("dwell"),this.dwellEl=r,this.dwellT=0,r&&(r.classList.add("dwell"),this.setFocus(r,!0))),r&&this.cool<=0&&(this.dwellT+=t,this.dwellT>=mg&&(this.dwellT=0,this.cool=1,r.classList.remove("dwell"),this.dwellEl=null,this._fire(r)));let o=r?Math.min(1,this.dwellT/mg):0;this.ring.style.strokeDashoffset=String(100-o*100),this.hand.classList.toggle("on",!!r)}hideHand(){this.hand.hidden||(this.hand.hidden=!0),this.dwellEl&&(this.dwellEl.classList.remove("dwell"),this.dwellEl=null),this.dwellT=0}toast(e,t=2600){let n=this.toastEl;n.textContent=e,n.classList.add("show"),clearTimeout(this._tt),this._tt=setTimeout(()=>n.classList.remove("show"),t)}};var le=i=>document.getElementById(i),wg={};Os.forEach((i,e)=>{wg[i]=e});var gg=i=>new Promise(e=>setTimeout(e,i)),Fd=i=>i[Math.floor(Math.random()*i.length)],_M=[16735370,4033533],xM=["#ff5c8a","#3d8bfd"],_g=["Bé trái","Bé phải"],Nh=[16735324,16753981,16767293,6279272,4033533,10182117],Ag={length:"short",diff:"easy",sens:"normal",tutorial:"1",music:"1",sfx:"1",quality:"auto",world:"rainbow",players:"1"},Tt=Object.assign({},Ag,Vn.get("ddcv.settings",{}));cs[Tt.world]||(Tt.world="rainbow");var Cg=()=>Vn.set("ddcv.settings",Tt),In=()=>Tt.players==="2"?2:1,Ws=()=>cs[Tt.world]||cs.rainbow,Vd=/Android/i.test(navigator.userAgent)&&!/Mobile/i.test(navigator.userAgent),Uh=!!self.DDCV_PREVIEW;Uh&&document.body.classList.add("preview");var Rg=()=>Tt.quality!=="auto"?Tt.quality:Vd||(navigator.hardwareConcurrency||4)<=4?"low":"high",Xs=Rg(),li=new Xl({canvas:le("gl"),antialias:Xs==="high",powerPreference:"high-performance"});li.toneMapping=Zo;li.toneMappingExposure=1;li.shadowMap.enabled=!0;li.shadowMap.type=Es;Tf(Xs);var Ct=new nh(li),ht=Ct.camera,rn=new oh(Ct),Jr=new Br(Ct.scene,{max:300,kind:"star",additive:!0}),Gs=new Br(Ct.scene,{max:420,kind:"soft"}),qs=new Br(Ct.scene,{max:500,kind:"square"}),Yr=new $e;Ct.scene.add(Yr);var Oa=1;function Pg(){li.setSize(innerWidth,innerHeight,!1),ht.aspect=innerWidth/innerHeight,ht.updateProjectionMatrix(),Ig()}function Ig(){let i=li.domElement.height/(2*Math.tan(Gl.degToRad(ht.fov)/2));for(let e of[Jr,Gs,qs])e.setScale(i)}function Wd(){li.setPixelRatio(Math.min(devicePixelRatio||1,Xs==="high"?1.75:1)*Oa),Pg()}function ka(i){Math.abs(ht.fov-i)>.01&&(ht.fov=i,ht.updateProjectionMatrix(),Ig())}addEventListener("resize",Pg);var Mt=new ah;Mt.setMusic(Tt.music==="1");Mt.setSfx(Tt.sfx==="1");var wi=[new ya,new ya];for(let i of wi)i.setSensitivity(Tt.sens);var On=new ch,Bt=new Ah({onMessage:wM,onStatus:EM}),Vt=new Ch({onAct:Zd,sound:Mt}),$r=()=>({present:!1,run:0,lane:0,laneX:0,crouch:!1,air:!1,jumpSeq:0,boostSeq:0,handsUp:!1,cursor:null,steps:0,calibProgress:0,calibrated:!1,calibrating:!1,hint:"noperson",fullBody:!1}),D={mode:null,flow:"browse",screen:"loading",scene:"none",ctls:[$r(),$r()],pts:[null,null],ptsDirty:!1,lastCtlAt:0,sync:[!0,!0],lastJump:[0,0],lastBoost:[0,0],chars:[],charSel:[0,1],pickSlot:0,charCache:new Map,race:null,racers:[],prep:null,countT:0,lastSec:0,finishT:0,doneT:0,pauseReason:null,absentT:0,backT:0,stepsAtStart:[0,0],time:0,shake:0,tutDone:!1,upload:null,cheerT:0},Oh=()=>({lane:0,crouch:!1,jump:!1,boost:!1}),Vs=[Oh(),Oh()],Zr=()=>D.mode==="local"||D.mode==="phone",kd=()=>D.mode==="keys"&&In()===2,Lg=()=>D.ctls.slice(0,In());function Xd(){D.ctls=[$r(),$r()],D.pts=[null,null],D.sync=[!0,!0];for(let i of wi)i.reset(),i.setSensitivity(Tt.sens)}function Bd(i){D.sync[i]&&(D.lastJump[i]=D.ctls[i].jumpSeq,D.lastBoost[i]=D.ctls[i].boostSeq,D.sync[i]=!1)}function Dg(){let i=Ct.configure(Tt.world,In());return rn.theme!==Ct.theme&&rn.setTheme(Ct.theme),document.body.dataset.world=Tt.world,document.body.dataset.players=String(In()),i}function Ng(){D.race=new _a({length:Tt.length,difficulty:Tt.diff,seed:7,playerDefs:[Ns[0]],rivalDefs:Ns.slice(1),physics:Ws().physics}),rn.setRace(D.race),rn.clear(),rn.start.visible=!1}function yM(){zh();for(let i of D.charCache.values())i.dispose();D.charCache.clear(),Tf(Xs),Ct.setShadows(!0),Ct.rebuild(),rn.setTheme(Ct.theme),Ng(),D.scene==="lineup"&&Kr()}function Bh(){(Dg()||!rn.start)&&Ng();for(let i of D.charCache.values())i.setGear(Tt.world)}function vM(){return Vn.get("ddcv.customs",[]).filter(i=>i&&typeof i.image=="string"&&i.image.startsWith("data:image/")).slice(0,8)}async function bM(){D.chars=Ns.slice();for(let e of vM())try{let t=await Zl(e.image);D.chars.push({id:String(e.id),name:String(e.name||"Bạn Mới").slice(0,16),image:e.image,img:t,custom:!0,css:"#ffffff"})}catch{}let i=(e,t)=>{let n=D.chars.findIndex(s=>s.id===e);return n>=0?n:t};D.charSel=[i(Vn.get("ddcv.char","meo"),0),i(Vn.get("ddcv.char2","tho"),1)]}function Ug(){Vn.set("ddcv.customs",D.chars.filter(e=>e.custom).map(e=>({id:e.id,name:e.name,image:e.image})))||Vt.toast("Bộ nhớ trình duyệt đã đầy: nhân vật mới chỉ dùng được trong lần chơi này.")}function zd(){Vn.set("ddcv.char",D.chars[D.charSel[0]].id),Vn.set("ddcv.char2",D.chars[D.charSel[1]].id)}function qd(i,e=""){let t=i.id+e,n=D.charCache.get(t);return n||(n=new ih(i),D.charCache.set(t,n)),n.setGear(Tt.world),n}function Og(i){let e=D.chars[i];D.chars.splice(i,1);for(let t of[...D.charCache.keys()])t.startsWith(e.id)&&D.charCache.delete(t);D.charSel=D.charSel.map(t=>t===i?Math.max(0,i-1):t>i?t-1:t)}function zh(){for(let i of[...Yr.children])Yr.remove(i)}function Gt(i,e){D.screen=i,Vt.show(i,e),document.body.classList.toggle("posebox",Zr()),Bt.send({t:"screen",s:i}),["title","control","settings","help","chars","worlds","results"].includes(i)&&Mt.startMusic("menu")}function Lh(){D.pauseReason=null,le("speed").classList.remove("on"),Kr(),Gt("title")}function Kr(){zh(),Bh(),rn.clear(),rn.start.visible=!1,Ns.forEach((i,e)=>{let t=qd(i);t.setFacing("camera"),t.setTag(null),t.setMarker(!1),t.root.position.set((e-1.5)*2.2,0,0),Yr.add(t.root)}),D.scene="lineup",qs.clear()}function Dh(){D.pickSlot=0,Gh(),Kr(),Gt("worlds",{focus:`.world[data-w="${Tt.world}"]`}),Fg()}function Fg(){let i="";In()===2&&(i=D.mode==="keys"?"Bàn phím: bé trái dùng A D W S (E để tăng tốc), bé phải dùng các phím mũi tên (Enter để tăng tốc).":"Hai bé đứng cạnh nhau, cách nhau một sải tay. Bé đứng bên trái điều khiển nhân vật bên trái."),le("world-note").textContent=i}var xg=null;function kg(i,e){if(!cs[i])return;clearTimeout(xg);let t=()=>{Tt.world===i&&Ct.theme===cs[i]||(Tt.world=i,Cg(),["worlds","title"].includes(D.screen)?Kr():Bh())};e?t():xg=setTimeout(t,320)}Vt.onFocus=i=>{D.screen==="worlds"&&i.classList.contains("world")&&kg(i.dataset.w,!1)};var yg=()=>D.flow==="play"&&In()===2;function Fa(i=0){D.pickSlot=i,Hh(),Gt("chars",{focus:"#char-ok"}),SM()}function Hh(){zh(),Bh(),rn.clear(),rn.start.visible=!1;let i=D.chars[D.charSel[D.pickSlot]],e=qd(i);e.setFacing("camera"),e.setTag(null),e.setMarker(!1),e.root.position.set(0,0,0),Yr.add(e.root),D.scene="chars";let t=le("chars-title");t.textContent=yg()?D.pickSlot===0?"Bé bên TRÁI chọn nhân vật":"Bé bên PHẢI chọn nhân vật":"Chọn nhân vật",t.dataset.slot=yg()?String(D.pickSlot):"",le("char-name").textContent=i.name,le("char-desc").textContent=i.custom?"Nhân vật từ ảnh của bạn":i.desc,le("char-dots").innerHTML=D.chars.map((n,s)=>`<i class="${s===D.charSel[D.pickSlot]?"on":""}"></i>`).join(""),le("char-del").hidden=!i.custom}function Hd(i){let e=D.chars.length;D.charSel[D.pickSlot]=(D.charSel[D.pickSlot]+i+e)%e,Mt.play("move"),Hh()}function SM(){le("char-tip").textContent=Vd?"Muốn dùng ảnh của bé? Chọn “Điện thoại làm camera”, rồi bấm “Gửi ảnh nhân vật” trên điện thoại.":D.mode==="phone"?"Muốn dùng ảnh của bé? Trên điện thoại bấm “Gửi ảnh nhân vật”, hoặc kéo thả ảnh JPG/PNG vào đây.":"Bấm bằng chuột hoặc kéo thả ảnh JPG/PNG vào đây. Ảnh nền trơn hoặc nền trong suốt sẽ tách nền đẹp nhất."}async function Bg(i,e){let t=await Zl(i),n={id:"u"+Date.now().toString(36),name:String(e||"Bạn Mới").slice(0,16),image:i,img:t,custom:!0,css:"#ffffff"};D.chars.push(n);let s=D.chars.filter(r=>r.custom);s.length>8&&Og(D.chars.indexOf(s[0])),D.charSel[D.screen==="chars"?D.pickSlot:0]=D.chars.indexOf(n),Ug(),zd(),D.screen==="chars"&&Hh(),Vt.toast("Đã thêm nhân vật “"+n.name+"”!")}async function zg(i){let e=/hei[cf]/i.test(i.type||"")||/\.hei[cf]$/i.test(i.name||"");if(i.type&&!i.type.startsWith("image/")){Vt.toast("File này không phải ảnh. Hãy chọn ảnh JPG hoặc PNG.",5e3);return}try{let t=await R0(i);D.upload={raw:t,removeBg:!0,out:null},await Hg(),le("m-upload").hidden=!1,Vt.setFocus(document.querySelector("[data-act=up-ok]"),!1)}catch{D.upload=null,Vt.toast(e?"Ảnh HEIC (ảnh chụp từ iPhone) trình duyệt này chưa mở được. Hãy đổi sang JPG/PNG: mở ảnh bằng Preview → File → Export → JPEG, hoặc chụp màn hình ảnh đó.":"Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG khác nhé.",e?9e3:5e3)}}async function Hg(){let i=D.upload;i.out=await C0(i.raw,{removeBg:i.removeBg}),le("up-img").src=i.out.dataUrl,le("up-bg").textContent=i.removeBg?"Giữ nền ảnh":"Xoá nền ảnh"}var Yd=()=>!le("m-upload").hidden;function Gd(){le("m-upload").hidden=!0,D.upload=null,Vt.setFocus(document.querySelector("[data-act=char-add]"),!1)}le("file").addEventListener("change",i=>{let e=i.target.files&&i.target.files[0];i.target.value="",e&&zg(e)});addEventListener("dragover",i=>{i.dataTransfer&&[...i.dataTransfer.types].includes("Files")&&i.preventDefault()});addEventListener("drop",i=>{let e=i.dataTransfer&&i.dataTransfer.files&&i.dataTransfer.files[0];e&&(i.preventDefault(),!(["race","prep","loading","pause"].includes(D.screen)||Yd())&&(D.screen!=="chars"&&(D.flow="browse",Fa(0)),zg(e)))});function Ei(i,e,t=""){let n=le(i);n.textContent=e,n.className="status "+t}async function Dd(){le("cam-next").disabled=!0,Ei("cam-status","Đang tải bộ nhận diện chuyển động…");try{await On.load(i=>{le("ai-bar").style.width=Math.round(i*100)+"%"})}catch(i){Ei("cam-status",i.message||"Không tải được bộ nhận diện.","err");return}Ei("cam-status","Đang mở camera… (bấm “Cho phép” nếu được hỏi)");try{await On.startCamera(le("cam"),"user")}catch(i){Ei("cam-status",Z0(i),"err");return}On.setNumPoses(In()),Xd(),Ei("cam-status","Camera sẵn sàng! Hãy đứng vào khung hình.","ok"),le("cam-next").disabled=!1,D.screen==="camera"&&Vt.setFocus(le("cam-next"),!1)}function MM(i){if(D.mode!=="local"||!On.ready||!On.video)return;let e=On.detect(i);if(e===void 0)return;let t=In(),n=$0(e,t,[wi[0].cx,wi[1].cx]);for(let s=0;s<t;s++)D.ctls[s]=wi[s].update(n[s],i),D.pts[s]=wi[s].points(),Bd(s);t===1&&(D.pts[1]=null),D.lastCtlAt=i,D.ptsDirty=!0}function Rh(i,e){let t=i.getContext("2d"),n=i.width,s=i.height;t.clearRect(0,0,n,s);let r=0,o=0,a=n,c=s,l=On.video;if(e&&l&&l.videoWidth){let u=Math.min(n/l.videoWidth,s/l.videoHeight);a=l.videoWidth*u,c=l.videoHeight*u,r=(n-a)/2,o=(s-c)/2,t.save(),t.translate(r+a,o),t.scale(-1,1),t.drawImage(l,0,0,a,c),t.restore()}let h=In()===2;t.save(),t.translate(r,o);for(let u=0;u<(h?2:1);u++){if(!D.pts[u])continue;let f=h?xM[u]:"#ff5c8a";K0(t,D.pts[u],Y0,wg,a,c,e?{lw:Math.max(3,n/110),glow:f}:{lw:Math.max(4,n/60),color:"#3a2350",glow:h?f:"#ffb3cf"})}t.restore()}function Nd(){D.sync=[!0,!0],le("phone-next").disabled=!0,le("qr").innerHTML="",le("code").textContent="··· ···",Bt.start()}function TM(){let i=new URL("controller.html",location.href);return i.search="",i.hash=Bt.code,i.href}function EM(i){if(i==="starting"&&Ei("phone-status","Đang mở kết nối…"),i==="waiting"||i==="starting"){if(Bt.code){le("code").textContent=Sf(Bt.code);let e=TM(),t=v0(0,"M");t.addData(e),t.make(),le("qr").innerHTML=t.createSvgTag({cellSize:4,margin:2,scalable:!0}),le("ctl-url").textContent=e.replace(/^https?:\/\//,"").replace(/#.*$/,"")+"  →  nhập mã "+Sf(Bt.code)}i==="waiting"&&(Ei("phone-status",location.protocol==="file:"?"Lưu ý: hãy mở game bằng đường link https để điện thoại kết nối được.":"Đang chờ điện thoại quét mã…"),le("phone-next").disabled=!0)}i==="pairing"&&Ei("phone-status","Đã thấy điện thoại, đang nối… (hai thiết bị nên dùng chung một mạng Wi-Fi)"),i==="waiting"&&D.wasConnected&&(D.wasConnected=!1,Vt.toast("Mất kết nối điện thoại — mở lại trang trên điện thoại để nối lại.",4e3)),i==="connected"&&(D.wasConnected=!0,Ei("phone-status","Đã kết nối điện thoại! Hãy đứng vào khung hình.","ok"),le("phone-next").disabled=!1,D.screen==="phone"&&Vt.setFocus(le("phone-next"),!1)),i==="neterror"&&Ei("phone-status","Chưa kết nối được máy chủ ghép nối. Kiểm tra Internet rồi bấm “Mã mới”.","err")}function wM(i){if(i.t==="hello"){D.sync=[!0,!0],Bt.send({t:"sens",v:Tt.sens}),Bt.send({t:"players",n:In()}),Bt.send({t:"screen",s:D.screen}),D.screen==="prep"&&Bt.send({t:"calib"}),Vt.toast("Điện thoại đã kết nối!");return}if(i.t==="c"){D.ctls[0]=Id(i),Bd(0),i.q&&(D.pts[0]=Ld(i.q),D.ptsDirty=!0),i.o&&typeof i.o=="object"?(D.ctls[1]=Id(i.o),Bd(1),i.o.q&&(D.pts[1]=Ld(i.o.q))):(D.ctls[1]=$r(),D.pts[1]=null),D.lastCtlAt=performance.now();return}if(i.t==="nav"&&typeof i.k=="string"){$d(i.k,!1);return}i.t==="img"&&typeof i.data=="string"&&i.data.startsWith("data:image/")&&i.data.length<3e6&&Bg(i.data,typeof i.name=="string"?i.name:"Bạn Mới").then(()=>Bt.send({t:"img-ok"})).catch(()=>Bt.send({t:"img-err"}))}function Da(i){D.mode!==i&&(D.mode==="local"&&On.stopCamera(),D.mode==="phone"&&Bt.destroy()),D.mode=i,document.body.dataset.mode=i,Xd(),Vn.set("ddcv.mode",i)}function Gg(i){switch(i.key){case"ArrowLeft":return"left";case"ArrowRight":return"right";case"ArrowUp":return"up";case"ArrowDown":return"down";case"Enter":case" ":case"NumpadEnter":case"Select":return"ok";case"Escape":case"Backspace":case"BrowserBack":case"GoBack":return"back";case"b":case"B":return"boost";case"p":case"P":case"MediaPlayPause":return"pause";case"a":case"A":return"p1left";case"d":case"D":return"p1right";case"w":case"W":return"p1up";case"s":case"S":return"p1down";case"e":case"E":return"p1boost";case"1":case"2":case"3":return"n"+i.key;default:break}return i.keyCode===23||i.keyCode===66?"ok":i.keyCode===4?"back":null}addEventListener("keydown",i=>{let e=Gg(i);e&&(i.target&&i.target.tagName==="INPUT"&&e!=="back"&&e!=="ok"||(i.preventDefault(),$d(e,i.repeat)))});addEventListener("keyup",i=>{let e=Gg(i);e==="down"?Vs[kd()?1:0].crouch=!1:e==="p1down"&&(Vs[0].crouch=!1)});addEventListener("pointerdown",()=>Mt.unlock(),{passive:!0});function $d(i,e){Mt.unlock();let t=D.screen==="race"||D.screen==="prep";if(i.startsWith("p1")){if(!t||e||!kd())return;let s=Vs[0];i==="p1left"?s.lane=Math.max(-1,s.lane-1):i==="p1right"?s.lane=Math.min(1,s.lane+1):i==="p1up"?s.jump=!0:i==="p1down"?s.crouch=!0:i==="p1boost"&&D.screen==="race"&&(s.boost=!0);return}if(i[0]==="n"&&i.length===2){if(D.screen==="worlds"&&!e){let s=document.querySelector(`.world[data-w="${Af[+i[1]-1]}"]`);s&&(Mt.play("select"),Zd("world",s))}return}let n=Vs[kd()?1:0];if(t&&!e){if(i==="left"){n.lane=Math.max(-1,n.lane-1);return}if(i==="right"){n.lane=Math.min(1,n.lane+1);return}if(i==="up"){n.jump=!0;return}if(i==="down"){n.crouch=!0,D.mode==="phone"&&setTimeout(()=>{n.crouch=!1},450);return}}if(D.screen==="race"){i==="ok"||i==="boost"?e||(n.boost=!0):(i==="back"||i==="pause")&&Ba("manual");return}if(!(t&&["left","right","up","down"].includes(i))){if(i==="back"){Jd();return}if(i!=="pause"){if(i==="ok"||i==="boost"){Vt.activate();return}if(D.screen==="chars"&&!Yd()&&(i==="left"||i==="right")){Hd(i==="left"?-1:1);return}Vt.move(i)}}}function Jd(){let i=D.screen;return Yd()?(Gd(),!0):i==="title"||i==="loading"?!1:i==="race"?(Ba("manual"),!0):i==="pause"?(jd(),!0):i==="phone"||i==="camera"||i==="keys"?(Gt("control"),!0):i==="chars"&&D.flow==="play"?(D.pickSlot===1?Fa(0):Dh(),!0):(Lh(),!0)}window.onAndroidBack=()=>Jd();function AM(){return D.mode==="keys"?!0:D.mode==="local"?!!On.video:D.mode==="phone"?Bt.connected:!1}function Zd(i,e){switch(i){case"play":D.flow="play",AM()?Dh():D.mode==="phone"?(Gt("phone"),Bt.peer||Nd()):D.mode==="local"?(Gt("camera"),Dd()):Gt("control",{focus:Vn.get("ddcv.mode","")?`[data-act=mode-${Vn.get("ddcv.mode","")}]`:void 0});break;case"worlds":D.flow="play",Dh();break;case"world":kg(e.dataset.w,!0),D.flow="play",Fa(0);break;case"chars":D.flow=D.screen==="results"?"play":"browse",Fa(0);break;case"control":D.flow="browse",Gt("control");break;case"settings":Gh(),Gt("settings");break;case"help":Gt("help");break;case"back":Jd();break;case"mode-phone":if(Uh)break;D.mode!=="phone"||!Bt.peer?(Da("phone"),Gt("phone"),Nd()):Gt("phone");break;case"mode-local":if(Uh)break;D.mode!=="local"||!On.video?(Da("local"),Gt("camera"),Dd()):Gt("camera");break;case"mode-keys":Da("keys"),Gt("keys");break;case"ctl-next":D.flow==="play"?Dh():Lh();break;case"phone-retry":Nd();break;case"cam-retry":Da("local"),Dd();break;case"char-prev":Hd(-1);break;case"char-next":Hd(1);break;case"char-ok":zd(),D.flow!=="play"?Lh():In()===2&&D.pickSlot===0?Fa(1):bg(!1);break;case"char-add":{if(Vd){Vt.toast(D.mode==="phone"?"Trên điện thoại, bấm nút “Gửi ảnh nhân vật” để gửi ảnh sang TV.":"TV không chọn được ảnh. Vào “Cách điều khiển” → “Điện thoại làm camera”, rồi bấm “Gửi ảnh nhân vật” trên điện thoại.",7e3);break}let t=navigator.userActivation;if(t&&!t.isActive){Vt.toast("Nút này cần bấm bằng chuột hoặc phím Enter (trình duyệt không cho mở hộp chọn ảnh bằng trỏ tay). Cũng có thể kéo thả ảnh vào cửa sổ game.",7e3);break}D.mode==="phone"&&Vt.toast("Cũng có thể bấm “Gửi ảnh nhân vật” trên điện thoại để gửi ảnh sang đây.",4e3),le("file").click();break}case"char-del":{let t=D.charSel[D.pickSlot];if(!D.chars[t].custom)break;Og(t),Ug(),zd(),Hh(),Vt.setFocus(le("char-ok"),!1),Vt.toast("Đã xoá nhân vật.");break}case"up-bg":D.upload&&(D.upload.removeBg=!D.upload.removeBg,Hg());break;case"up-ok":if(D.upload&&D.upload.out){let t=D.upload.out.dataUrl,n=le("up-name").value.trim();Gd(),Bg(t,n||"Bạn Mới")}break;case"up-cancel":Gd();break;case"prep-skip":LM();break;case"pause":Ba("manual");break;case"resume":jd();break;case"restart":case"again":D.flow="play",bg(!0);break;case"home":Lh();break;case"seg":CM(e.parentElement.dataset.key,e.dataset.v);break;default:break}}function Gh(){for(let i of document.querySelectorAll(".seg"))for(let e of i.querySelectorAll("button"))e.classList.toggle("on",Tt[i.dataset.key]===e.dataset.v)}function CM(i,e){if(i in Ag){if(Tt[i]=e,Cg(),Gh(),i==="sens"){for(let t of wi)t.setSensitivity(e);Bt.send({t:"sens",v:e})}i==="music"&&Mt.setMusic(e==="1"),i==="sfx"&&Mt.setSfx(e==="1"),i==="quality"&&(Xs=Rg(),Oa=1,Wd(),yM()),i==="players"&&(On.setNumPoses(In()),Bt.send({t:"players",n:In()}),Xd(),D.screen==="worlds"?(Kr(),Fg()):Bh())}}var vg=[{id:"stand",icon:"stand",title:"Đứng thẳng, nhìn vào màn hình",sub:"Đứng yên một chút để máy nhận ra bé nhé",min:1.4,check:i=>i.calibrated&&i.present,prog:i=>i.calibProgress},{id:"run",icon:"run",title:"Chạy tại chỗ thật nhanh!",sub:"Nhấc gối lên cao, đánh tay thật mạnh",check:(i,e,t)=>(e.acc=(e.acc||0)+(i.run>.45?t:0))>1.2,prog:(i,e)=>(e.acc||0)/1.2},{id:"left",icon:"leanL",title:"Nghiêng sang TRÁI",sub:"Hoặc bước một bước sang trái",check:i=>i.lane===-1},{id:"right",icon:"leanR",title:"Nghiêng sang PHẢI",sub:"Hoặc bước một bước sang phải",check:i=>i.lane===1},{id:"jump",icon:"jump",title:"Bật NHẢY thật cao!",sub:"Để nhảy qua vật cản thấp",check:(i,e)=>i.jumpSeq>e.j0},{id:"crouch",icon:"crouch",title:"NGỒI xổm xuống!",sub:"Để chui qua cổng",check:i=>i.crouch},{id:"hands",icon:"hands",title:"Giơ 2 TAY lên cao!",sub:"Để tăng tốc khi gom đủ sao",check:(i,e)=>i.boostSeq>e.b0}],Vg=["Giỏi quá!","Tuyệt vời!","Đúng rồi!","Siêu ghê!","Chuẩn luôn!"],Hs={noperson:"Bé ơi, đứng vào trước camera nhé!",back:"Lùi ra xa một chút để thấy cả người",legs:"Lùi thêm chút nữa để thấy cả chân",closer:"Tiến lại gần camera một chút",left:"Dịch sang trái một chút",right:"Dịch sang phải một chút"},Wg="Hai bé cùng đứng vào trước camera nhé!";function RM(){Dg();let i=In(),e=Ws(),t=[D.chars[D.charSel[0]]];i===2&&t.push(D.chars[D.charSel[1]]);let n=Ns.filter(s=>!t.includes(s)).sort(()=>Math.random()-.5).slice(0,i===2?2:3);D.race=new _a({length:Tt.length,difficulty:Tt.diff,seed:Math.random()*1e9|0,playerDefs:t,rivalDefs:n,physics:e.physics,bounces:e.bounces}),rn.setRace(D.race),rn.start.visible=!0,zh(),D.racers=D.race.racers.map(s=>{let r=qd(s.def,s.isPlayer?"#p"+s.track:"#r");return r.setFacing("away"),r.setTag(s.isPlayer?null:s.def.name,s.isPlayer?null:s.def.css),r.setMarker(s.isPlayer,i===2?_M[s.track]:16765503),r.root.position.set(Ct.trackX[s.track]+s.x,0,-s.d),Yr.add(r.root),r}),OM(),D.scene="race",D.finishT=0,D.doneT=0,D.pauseReason=null,D.absentT=0,Vs[0]=Oh(),Vs[1]=Oh(),Jr.clear(),Gs.clear(),qs.clear(),i===2?ht.position.set(0,3.9,8):ht.position.set(0,3.1,6.6),Ct.hideArchesBefore=-D.race.length+8}function bg(i){RM();let e=Zr()?Tt.tutorial==="1"&&!i&&!D.tutDone?vg:vg.slice(0,1):[];if(D.prep={steps:e,i:0,t:0,doneT:0,s:[{},{}],ok:[!1,!1]},D.countT=0,!e.length){Kd();return}PM(),Gt("prep"),le("coach-steps").innerHTML=e.length>1?e.map(t=>`<i data-s="${t.id}">${La.check}</i>`).join(""):"",Xg(),Mt.startMusic("menu")}function PM(){if(D.mode==="local")for(let i of wi)i.startCalibration();else D.mode==="phone"&&Bt.send({t:"calib"})}function Xg(){let i=D.prep,e=i.steps[i.i];le("coach").classList.remove("done"),le("coach-ic").innerHTML=La[e.icon],le("coach-title").textContent=e.title,le("coach-sub").textContent=e.sub,le("coach-bar").style.width="0%";for(let t of[0,1])le("cw"+t).classList.remove("ok");document.querySelectorAll("#coach-steps i").forEach((t,n)=>{t.className=n<i.i?"ok":n===i.i?"on":""})}function IM(i){let e=D.prep,t=e&&e.steps[e.i];if(!t)return;let n=D.race.players.length;if(e.t+=i,e.doneT>0){e.doneT-=i,e.doneT<=0&&Sg();return}let s=!0,r=0;for(let o=0;o<n;o++){let a=D.ctls[o];e.s[o].init||(e.s[o]={init:!0,j0:a.jumpSeq,b0:a.boostSeq});let c=e.t>(t.min||.4)&&t.check(a,e.s[o],i);t.id==="stand"?e.ok[o]=c:c&&!e.ok[o]&&(e.ok[o]=!0,n===2&&Mt.play("select")),le("cw"+o).classList.toggle("ok",e.ok[o]),r+=e.ok[o]?1:t.prog?Ht(t.prog(a,e.s[o]),0,1):0,e.ok[o]||(s=!1)}if(le("coach-bar").style.width=Math.round((s?1:r/n)*100)+"%",t.id==="stand"){let o=D.ctls.slice(0,n),a="";if(!o.every(c=>c.present))a=n===2?Wg:Hs.noperson;else{let c=o.find(l=>Hs[l.hint]);a=c?Hs[c.hint]:""}le("coach-sub").textContent=a||t.sub}if(s){e.doneT=.9,Mt.play("good"),le("coach").classList.add("done"),le("coach-title").textContent=Fd(Vg);for(let o of D.race.players)Jr.emit(16,{x:Ct.trackX[o.track]+o.x,y:1.4,z:-o.d,speed:4,up:2,life:.8,size:.6,gravity:3,colors:Ws().sparkle})}else e.t>15&&t.id!=="stand"?Sg():e.t>9&&t.id!=="stand"&&Math.floor(e.t)!==Math.floor(e.t-i)&&(le("coach-sub").textContent="Không sao đâu, thử lại nào! (hoặc bấm Bỏ qua)")}function Sg(){let i=D.prep;i.i++,i.t=0,i.s=[{},{}],i.ok=[!1,!1],i.i>=i.steps.length?(i.steps.length>1&&(D.tutDone=!0),Kd()):Xg()}function LM(){D.prep&&(D.prep.i=D.prep.steps.length,Kd())}function Kd(){D.countT=3.999,D.lastSec=4,D.prep=null,Gt("race"),Mt.startMusic(Ws().music),Na(""),Yg()}function Na(i){let e=le("count");e.textContent=i,e.classList.toggle("on",!!i)}var Mg=[null,null];function ds(i,e,t=900){let n=le("shout"+i);n.textContent=e,n.classList.add("on"),clearTimeout(Mg[i]),Mg[i]=setTimeout(()=>n.classList.remove("on"),t)}function Fh(i){le("notice").classList.toggle("on",!!i),i&&(le("notice-t").textContent=i)}function DM(i){let e=D.ctls[i],t=Vs[i],n=Zr(),s=n?{lane:e.lane,run:e.run,jump:!1,crouch:e.crouch||t.crouch,boost:!1}:{lane:t.lane,run:D.race.started?.78:0,jump:!1,crouch:t.crouch,boost:!1};return n&&(e.jumpSeq!==D.lastJump[i]&&(e.jumpSeq>D.lastJump[i]&&(s.jump=!0),D.lastJump[i]=e.jumpSeq),e.boostSeq!==D.lastBoost[i]&&(e.boostSeq>D.lastBoost[i]&&(s.boost=!0),D.lastBoost[i]=e.boostSeq)),t.jump&&(s.jump=!0,t.jump=!1),t.boost&&(s.boost=!0,t.boost=!1),s}function Ba(i){if(D.screen!=="race"||D.pauseReason)return;let e=D.race;if(!e||e.allPlayersFinished)return;D.pauseReason=i,D.backT=0;let t=e.players.length===2,n={manual:["Tạm dừng","Nghỉ một chút rồi chơi tiếp nhé!"],absent:t?["Các bé ơi, đủ hai bạn chưa?","Cả hai bé cùng đứng trước camera, game sẽ tự chạy tiếp."]:["Bé ơi, bé đâu rồi?","Hãy quay lại đứng trước camera, game sẽ tự chạy tiếp."],phone:["Mất kết nối điện thoại","Kiểm tra điện thoại còn mở trang điều khiển và cùng mạng Wi-Fi. Game sẽ tự chạy tiếp khi kết nối lại."]}[i];le("pause-title").textContent=n[0],le("pause-sub").textContent=n[1],le("speed").classList.remove("on"),Gt("pause",{focus:"#btn-resume"})}function jd(){D.pauseReason&&(D.pauseReason=null,D.absentT=0,D.sync=[!0,!0],Gt("race"),Mt.play("go"),ds(0,"Chạy tiếp nào!"))}function NM(i){let e=D.race,t=Ws(),n=e.players[i.p],s=Ct.trackX[n.track]+n.x,r=e.players.length===2;switch(i.t){case"star":{Mt.play("star"),Jr.emit(9,{x:Ct.trackX[n.track]+Rn[i.s.lane+1],y:i.s.h,z:-i.s.d,speed:3.2,up:1.2,life:.55,size:.6,gravity:1,colors:t.sparkle}),le("pc"+i.p+"-stars").parentElement.animate([{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:250});break}case"jump":Mt.play("jump"),Gs.emit(6,{x:s,y:.1,z:-n.d,speed:1.6,up:.4,life:.5,size:.7,gravity:t.puff.gravity,drag:3,colors:t.puff.colors,grow:1});break;case"slide":Mt.play("slide");break;case"bump":Mt.play("bump"),D.shake=r?.18:.35,ds(i.p,Fd(["Ối!","Úi da!","Cẩn thận nha!"]));break;case"nice":Math.random()<.45&&ds(i.p,Fd(Vg),700);break;case"boost":Mt.play("boost"),ds(i.p,"SIÊU TỐC!",1100);break;case"needstars":Mt.play("nope"),ds(i.p,"Cần thêm sao!",800);break;case"pad":Mt.play("pad"),ds(i.p,"Vù vù!",600);break;case"bounce":Mt.play("bounce"),ds(i.p,"Bay lên nào!",800),Gs.emit(14,{x:s,y:.6,z:-n.d,spread:1.2,speed:2.2,up:2.5,life:1,size:.5,gravity:-3,drag:1,colors:[16777215,14284799]});break;case"meterfull":Mt.play("good");break;case"finish":{Mt.play("finish"),ds(i.p,e.rank(n)===1?"VỀ NHẤT!":"VỀ ĐÍCH!",2500);for(let o=0;o<4;o++)qs.emit(40,{x:s,y:5,z:-e.length+1,spread:6,speed:5,up:3,life:2.6,size:.32,gravity:4,drag:1.2,colors:Nh});D.finishT||(D.finishT=1e-4);break}default:break}}function UM(i,e){let t=D.race;if(!t)return;let n=t.players,s=n.length,r=s===2,o=!!D.pauseReason,a=Zr(),c=Ws(),l=n.every((d,_)=>d.finished||D.ctls[_].present);if(D.screen==="race"&&t.started&&!t.allPlayersFinished&&a&&!o&&(D.mode==="phone"&&(!Bt.connected||e-D.lastCtlAt>2500)?Ba("phone"):l?D.absentT=0:(D.absentT+=i,D.absentT>1.6&&Ba("absent"))),o){if(D.pauseReason!=="manual"){let d=l&&(D.mode!=="phone"||Bt.connected&&e-D.lastCtlAt<1e3);D.backT=d?D.backT+i:0,D.backT>.8&&jd()}return}if(D.screen==="prep"&&IM(i),D.countT>0)if(a&&!Lg().every(_=>_.present))Na(""),Fh(r?Wg:Hs.noperson);else{Fh(""),D.countT-=i;let _=Math.ceil(D.countT);if(_!==D.lastSec)if(D.lastSec=_,_>0)Na(String(_)),Mt.play("count");else{Na("CHẠY!"),Mt.play("go"),t.start();for(let x=0;x<s;x++)D.stepsAtStart[x]=D.ctls[x].steps,D.lastJump[x]=D.ctls[x].jumpSeq,D.lastBoost[x]=D.ctls[x].boostSeq,D.sync[x]=!1;setTimeout(()=>Na(""),700)}}let h=n.map((d,_)=>DM(_)),u=Math.max(1,Math.ceil(i/.034));for(let d=0;d<u;d++){let _=t.update(i/u,d===0?h:h.map(x=>({...x,jump:!1,boost:!1})));for(let x of _)NM(x)}let f=Math.min(...n.map(d=>d.d));if(t.racers.forEach((d,_)=>{let x=D.racers[_],m=Ct.trackX[d.track]+d.x;x.root.position.set(m,d.y,-d.d);let p=t.started||d.isPlayer&&d.speed>3.4;x.animate(i,{mode:p?"run":"idle",speed:d.speed,air:d.y>.05,slide:d.slideT>0,stumble:d.stumbleT>0?1:0,laneV:d.laneV,y:d.y}),x.tag&&(x.tag.visible=d.d>f-1.5),p&&d.y<.02&&d.speed>6&&d.d>f-1&&Math.random()<i*4&&Gs.emit(1,{x:m,y:.12,z:-d.d+.3,speed:.5,up:.3,life:.4,size:.26,gravity:c.puff.gravity,drag:2,colors:c.puff.colors,grow:.8}),d.boostT>0&&Jr.emit(2,{x:m,y:.8,z:-d.d+.5,spread:.6,speed:1,up:.5,life:.5,size:.5,gravity:0,colors:Nh})}),rn.update(i,t,D.time),D.finishT>0&&(D.finishT+=i,t.allPlayersFinished&&(D.doneT+=i),Math.random()<i*3&&qs.emit(18,{x:(Math.random()-.5)*(8+Ct.halfW),y:6,z:-t.length,spread:3,speed:4,up:2,life:2.4,size:.3,gravity:4,drag:1.2,colors:Nh}),(D.doneT>3.2||D.finishT>15)&&D.screen==="race"&&FM()),r){let d=Math.max(...n.map(p=>p.d)),_=Math.min(30,d-f),x=f+_*.4,m=(n[0].x+n[1].x)/2;ht.position.x=Ze(ht.position.x,m*.25,4,i),ht.position.y=Ze(ht.position.y,3.9+_*.1,3,i),ht.position.z=-x+8+_*.4,D.shake>.01&&(ht.position.x+=(Math.random()-.5)*D.shake,ht.position.y+=(Math.random()-.5)*D.shake,D.shake=Ze(D.shake,0,6,i)),ht.lookAt(m*.3,1.2,-x-6-_*.3),ka(Ze(ht.fov,62,4,i)),le("speed").classList.remove("on")}else{let d=t.player;ht.position.x=Ze(ht.position.x,d.x*.55,5,i),ht.position.y=Ze(ht.position.y,3.1+d.y*.35,4,i),ht.position.z=-d.d+6.6,D.shake>.01&&(ht.position.x+=(Math.random()-.5)*D.shake,ht.position.y+=(Math.random()-.5)*D.shake,D.shake=Ze(D.shake,0,6,i)),ht.lookAt(d.x*.75,1.25+d.y*.45,-d.d-7),ka(Ze(ht.fov,d.boostT>0?72:60,4,i)),le("speed").classList.toggle("on",d.boostT>0&&D.screen==="race")}D.screen==="race"&&Yg()}var qg=[{},{}];function OM(){let i=D.race;i.players.forEach((e,t)=>{le("pc"+t+"-av").innerHTML=sh(e.def),le("pc"+t+"-of").textContent="/"+i.racers.length,qg[t]={rank:0,stars:-1,meter:-1,full:null,prompt:null}}),le("prog-who").innerHTML=i.racers.map(e=>`<div class="who${e.isPlayer?" me p"+e.track:""}">${sh(e.def)}</div>`).join("");for(let e of[0,1])le("prompt"+e).classList.remove("on"),le("shout"+e).classList.remove("on");Fh("")}function Yg(){let i=D.race;if(!i)return;let e=i.players.length===2;i.players.forEach((n,s)=>{let r=qg[s],o=i.rank(n);o!==r.rank&&(r.rank=o,le("pc"+s+"-rank").textContent=o),n.starCount!==r.stars&&(r.stars=n.starCount,le("pc"+s+"-stars").textContent=n.starCount);let a=Math.round(n.meter*100);a!==r.meter&&(r.meter=a,le("pc"+s+"-meter").firstElementChild.style.width=a+"%");let c=n.meter>=1;c!==r.full&&(r.full=c,le("pc"+s+"-meter").classList.toggle("full",c));let l=D.countT<=0&&c&&i.started&&!n.finished&&n.boostT<=0;l!==r.prompt&&(r.prompt=l,le("prompt"+s).classList.toggle("on",l),l&&(le("prompt"+s+"-t").textContent=D.mode==="keys"?e?s===0?"Bấm E để TĂNG TỐC!":"Bấm Enter để TĂNG TỐC!":"Bấm OK để TĂNG TỐC!":e?"Giơ 2 tay để TĂNG TỐC!":"Giơ 2 tay lên để TĂNG TỐC!"))});let t=le("prog-who").children;i.racers.forEach((n,s)=>{t[s]&&(t[s].style.left=(Ht(n.d/i.length,0,1)*92).toFixed(2)+"%")})}var Ph={1:["Về nhất!","Bé là nhà vô địch!","#ffc93d"],2:["Về nhì!","Giỏi lắm, chỉ còn chút xíu nữa thôi!","#a9b7c9"],3:["Về ba!","Cố lên, lần sau sẽ nhanh hơn nữa!","#ff9f5a"],4:["Hoàn thành!","Bé đã chạy hết đường đua. Chơi lại nhé!","#9b5de5"]};function Ud(i){let e=Math.max(0,Math.round(i));return Math.floor(e/60)+":"+String(e%60).padStart(2,"0")}var qr=(i,e,t)=>`<div><span class="ic">${La[i]}</span><b>${Jl(e)}</b><small>${Jl(t)}</small></div>`;function FM(){let i=D.race,e=i.results(),t=i.players.length===2,n=i.players.map(o=>e.find(a=>a.R===o)),s=o=>Zr()?String(Math.max(0,D.ctls[o].steps-D.stepsAtStart[o])):"—";if(t){let o=n[0].t<=n[1].t?0:1,a=n[o];le("res-medal").textContent=a.place,le("res-medal").style.background=(Ph[a.place]||Ph[4])[2],le("res-title").textContent=_g[o]+(a.place===1?" về nhất!":" về trước!"),le("res-sub").textContent="Cả hai bé đều chạy rất giỏi!",le("res-stats").innerHTML=qr("star",i.players[0].starCount,"sao của bé trái")+qr("star",i.players[1].starCount,"sao của bé phải")+qr("clock",Ud(a.t),"thời gian")}else{let o=n[0],[a,c,l]=Ph[o.place]||Ph[4];le("res-medal").textContent=o.place,le("res-medal").style.background=l,le("res-title").textContent=a,le("res-sub").textContent=c,le("res-stats").innerHTML=qr("star",i.players[0].starCount,"ngôi sao")+qr("run",s(0),"bước chạy")+qr("clock",Ud(o.t),"thời gian")}le("res-list").innerHTML=e.map(o=>{let a=o.R.isPlayer?o.R.def.name+(t?" ("+_g[o.R.track].toLowerCase()+")":" (bé)"):o.R.def.name;return`<li class="${o.R.isPlayer?"me p"+o.R.track:""}"><span class="pl">${o.place}</span><span class="av">${sh(o.R.def)}</span>${Jl(a)}<small>${Ud(o.t)}</small></li>`}).join("");let r=rn.podium.position.z;e.forEach(o=>{let a=D.racers[i.racers.indexOf(o.R)];a.setFacing("camera"),a.setTag(null),a.root.position.set(rn.podiumX[o.place-1],rn.podiumHeights[o.place-1],r+(o.place===4?.6:0)),a.podiumMode=o.place===1?"cheer":"clap"}),D.scene="podium",D.podZ=r,le("speed").classList.remove("on");for(let o of[0,1])le("prompt"+o).classList.remove("on");Fh(""),ka(60),Gt("results",{focus:"[data-act=again]"})}function kM(i){let e=D.podZ,n=innerWidth/innerHeight>1.34?5.2:.9;ht.position.set(n,2.8,e+9.2),ht.lookAt(n,1.3,e);for(let s of D.racers)s.animate(i,{mode:s.podiumMode||"clap"});Math.random()<i*2.5&&qs.emit(16,{x:(Math.random()-.5)*6,y:6.5,z:e,spread:3,speed:3,up:1,life:2.6,size:.3,gravity:3.5,drag:1.4,colors:Nh})}function BM(i){let e=D.time;ht.position.set(Math.sin(e*.18)*1.4,1.95,7.6),ht.lookAt(0,1.05,0),ka(60),D.cheerT-=i,D.cheerT<0&&(D.cheerT=2.5,D.cheerWho=Math.floor(Math.random()*4),D.cheerUntil=e+1.4),Ns.forEach((t,n)=>{let s=D.charCache.get(t.id);s&&s.animate(i,{mode:n===D.cheerWho&&e<D.cheerUntil?"cheer":"idle"})})}function zM(i){ht.position.set(0,1.25,3.7),ht.lookAt(0,.55,0),ka(60);let e=D.charCache.get(D.chars[D.charSel[D.pickSlot]].id);e&&e.animate(i,{mode:"idle",yaw:Math.sin(D.time*.9)*(e.def.img?.35:.6)})}var Tg="";function HM(){if(!document.body.classList.contains("posebox"))return;let i=["race","prep","pause"].includes(D.screen),e=In();D.mode==="local"&&(i||D.screen==="camera")&&D.ptsDirty?(D.screen==="camera"&&Rh(le("cam-cv"),!0),i&&Rh(le("pose-cv"),!0)):D.mode==="local"&&D.screen==="camera"&&On.video&&Rh(le("cam-cv"),!0),D.mode==="phone"&&i&&D.ptsDirty&&Rh(le("pose-cv"),!1),D.ptsDirty=!1;let t=D.ctls.slice(0,e),n=t.filter(r=>r.present).length;if(D.screen==="camera"){let r="";if(On.video)if(n<e)r=e===2?`Thấy ${n}/2 bé — hai bé cùng đứng vào khung hình`:Hs.noperson;else{let o=t.find(a=>Hs[a.hint]);r=o?Hs[o.hint]:e===2?"Thấy cả hai bé rồi!":"Thấy bé rồi!"}le("cam-hint").textContent=r}if(!i)return;let s=e===2?`Thấy ${n}/2 bé`:n?t[0].fullBody?"Thấy bé ✓":"Lùi ra xa chút":"Không thấy bé";s!==Tg&&(Tg=s,le("pose-l").textContent=s);for(let r=0;r<2;r++){let o=le("lanes"+r).children,a=D.ctls[r];for(let c=0;c<3;c++)o[c].classList.toggle("on",r<e&&a.present&&a.lane===c-1)}}var kh=window.__ddcv={frames:0,skipRender:!1},Eg=performance.now(),Ih=0,Od=0,$g=0;function Jg(i){requestAnimationFrame(Jg);let e=Math.min(.1,Math.max(1e-4,(i-Eg)/1e3));Eg=i,D.time+=e,MM(i),HM();let t=Zr()&&!["race","loading","prep"].includes(D.screen)?Lg().find(n=>n.present&&n.cursor):null;if(t?Vt.updateHand(t.cursor,e):Vt.hideHand(),D.scene==="lineup"?BM(e):D.scene==="chars"?zM(e):D.scene==="race"?UM(e,i):D.scene==="podium"&&kM(e),Ws().ambient==="bubbles"&&Math.random()<e*9&&Gs.emit(1,{x:ht.position.x+(Math.random()-.5)*28,y:.2+Math.random()*2,z:ht.position.z-5-Math.random()*45,spread:.1,speed:.2,up:1.4,life:3.4,size:.34,gravity:-.7,drag:.2,colors:[16777215,14284799]}),Jr.update(e),Gs.update(e),qs.update(e),Ct.update(e,ht.position.z,D.time),kh.frames++,kh.skipRender||li.render(Ct.scene,ht),Tt.quality==="auto"&&D.scene==="race"&&D.screen==="race"&&(Ih+=e,Od++,Ih>2.5)){let n=Od/Ih;Ih=0,Od=0,n<38&&Oa>.7?(Oa=Math.max(.7,Oa-.1),Wd()):n<34&&Ct.shadowsOn&&Xs==="high"&&Ct.setShadows(!1),$g=n}}function Ua(i,e){le("load-bar").style.width=Math.round(i*100)+"%",e&&(le("load-text").textContent=e)}async function GM(){Ua(.15,"Đang tải chữ và màu sắc…"),await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"'),document.fonts.load('600 20px "Baloo 2"')]).catch(()=>{}),gg(3e3)]),Ua(.45,"Đang dựng đường đua…"),await bM(),Wd(),Gh(),Ua(.8,"Đang gọi các bạn thú…"),Kr(),li.render(Ct.scene,ht),Ua(1,"Sẵn sàng!"),await gg(250),(Vn.get("ddcv.mode","")==="keys"||Uh)&&Da("keys"),Gt("title"),Mt.unlock(),requestAnimationFrame(Jg)}GM().catch(i=>{Ua(1,"Có lỗi khi khởi động: "+(i&&i.message?i.message:i)),console.error(i)});Object.assign(kh,{app:D,settings:Tt,act:Zd,handleKey:$d,detector:On,host:Bt,trackers:wi,tracker:wi[0],world:Ct,view:rn,setCtl(i,e=0){D.ctls[e]=Object.assign($r(),i),D.lastCtlAt=performance.now()},finishNow(){D.race&&D.race.players.forEach((i,e)=>{i.d=D.race.length-2-e*2})},renderer:li});Object.defineProperties(kh,{quality:{get:()=>Xs},fps:{get:()=>$g}});
