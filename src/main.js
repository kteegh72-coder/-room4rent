import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Paste the Firebase web configuration from your Firebase project here.
const firebaseConfig = {
  apiKey: "AIzaSyDcQgcy2DgBNer5Dl06rmckLNJtdWgdN80",
  authDomain: "room4rent-c1114.firebaseapp.com",
  projectId: "room4rent-c1114",
  storageBucket: "room4rent-c1114.firebasestorage.app",
  messagingSenderId: "861848757968",
  appId: "1:861848757968:web:b990afbe41832b3c8fe0d5"
};
const configured = !Object.values(firebaseConfig).some(v => String(v).startsWith("PASTE_"));
const $ = id => document.getElementById(id);
let auth, db, currentUser = null, isRegister = false, unsubscribePublic = null;
const fallbackImage = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80";
function message(text, error=false){$("message").textContent=text;$("message").style.color=error?"#a21e1e":"#064b2b"}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function gh(n){return "GH₵ "+Number(n).toLocaleString("en-GH")}
function modal(id,open){$(id).classList.toggle("open",open)}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>modal(b.dataset.close,false));
document.querySelectorAll(".backdrop").forEach(b=>b.onclick=e=>{if(e.target===b)b.classList.remove("open")});
function showCards(rows){
 $("resultCount").textContent=`${rows.length} approved listing${rows.length===1?"":"s"}`;
 $("cards").innerHTML=rows.length?rows.map(p=>`<article class="card"><div class="cover"><img src="${esc(p.image||fallbackImage)}" onerror="this.src='${fallbackImage}'" alt="${esc(p.title)}"></div><div class="content"><span class="pill">${esc(p.type)}</span><div class="price">${gh(p.price)} <small>/ month</small></div><h3>${esc(p.title)}</h3><p>📍 ${esc(p.location)}, ${esc(p.region)} · ${Number(p.beds)||0} bedroom(s)</p><p>${esc(p.description||"Contact the advertiser for details.")}</p><a class="btn green" href="tel:${esc(p.phone)}">Contact advertiser</a></div></article>`).join(""):'<div class="empty">No approved properties match your search.</div>';
}
function applyFilters(all){
 const q=$("search").value.toLowerCase().trim(),t=$("type").value,r=$("region").value;
 return all.filter(p=>(!t||p.type===t)&&(!r||p.region===r)&&(!q||[p.title,p.location,p.region,p.type,p.description].join(" ").toLowerCase().includes(q)));
}
function startLiveListings(){
 if(unsubscribePublic)unsubscribePublic();
 const q=query(collection(db,"listings"),where("status","==","approved"));
 unsubscribePublic=onSnapshot(q,snap=>{
  const all=snap.docs.map(d=>({id:d.id,...d.data()}));
  window.room4rentApproved=all;showCards(applyFilters(all));
 },err=>message("Could not load listings: "+err.message,true));
}
function updateAccountUI(user){
 currentUser=user;
 $("userLabel").textContent=user?`Signed in: ${user.displayName||user.email}`:"Not signed in";
 $("authOpen").hidden=!!user;$("logout").hidden=!user;$("postOpen").disabled=!user;$("myListings").disabled=!user;
}
function setAuthMode(register){
 isRegister=register;$("authTitle").textContent=register?"Create your Room4Rent account":"Welcome to Room4Rent";
 $("nameWrap").hidden=!register;$("roleWrap").hidden=!register;$("authSubmit").textContent=register?"Create account":"Sign in";
 $("switchText").textContent=register?"Already have an account?":"New to Room4Rent?";
 $("switchMode").textContent=register?"Sign in":"Create account";
}
$("authOpen").onclick=()=>{setAuthMode(false);modal("authModal",true)};
$("switchMode").onclick=()=>setAuthMode(!isRegister);
$("authForm").onsubmit=async e=>{
 e.preventDefault();if(!configured)return message("Firebase is not configured yet. Follow SETUP.md first.",true);
 const d=Object.fromEntries(new FormData(e.target).entries());
 try{
  if(isRegister){
   const cred=await createUserWithEmailAndPassword(auth,d.email,d.password);
   await updateProfile(cred.user,{displayName:d.name.trim()});
   await setDoc(doc(db,"users",cred.user.uid),{name:d.name.trim(),email:d.email,role:d.role,createdAt:serverTimestamp()});
  }else await signInWithEmailAndPassword(auth,d.email,d.password);
  modal("authModal",false);e.target.reset();message("You are signed in.");
 }catch(err){message(err.message,true)}
};
$("logout").onclick=async()=>{await signOut(auth);message("You have signed out.")};
$("postOpen").onclick=()=>modal("listingModal",true);
$("listingForm").onsubmit=async e=>{
 e.preventDefault();if(!currentUser)return message("Please sign in before submitting a listing.",true);
 const d=Object.fromEntries(new FormData(e.target).entries());
 try{
  await addDoc(collection(db,"listings"),{
   ownerUid:currentUser.uid,title:d.title.trim(),type:d.type,region:d.region,location:d.location.trim(),
   price:Number(d.price),beds:Number(d.beds),phone:d.phone.trim(),image:d.image.trim()||fallbackImage,
   description:d.description.trim(),advertisingDays:Number(d.duration),status:"pending",
   createdAt:serverTimestamp(),expiresAt:null
  });
  e.target.reset();modal("listingModal",false);message("Listing submitted. It will appear after admin approval.");
 }catch(err){message("Could not submit listing: "+err.message,true)}
};
$("myListings").onclick=async()=>{
 if(!currentUser)return;
 $("minePanel").hidden=false;$("mineList").innerHTML="Loading…";
 try{
  const q=query(collection(db,"listings"),where("ownerUid","==",currentUser.uid));
  const snap=await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js").then(m=>m.getDocs(q));
  $("mineList").innerHTML=snap.empty?"You have not submitted any listings.":snap.docs.map(x=>{const p=x.data();return `<article><b>${esc(p.title)}</b><br><small>${esc(p.location)} · ${esc(p.status)} · ${gh(p.price)}</small></article>`}).join("");
 }catch(err){$("mineList").textContent=err.message}
};
function refreshFilters(){showCards(applyFilters(window.room4rentApproved||[]))}
$("searchBtn").onclick=refreshFilters;$("search").oninput=refreshFilters;$("type").onchange=refreshFilters;$("region").onchange=refreshFilters;

if(!configured){
 updateAccountUI(null);
 message("Setup needed: add your Firebase web config and enable Authentication + Firestore. See SETUP.md.",true);
 $("cards").innerHTML='<div class="empty"><b>Room4Rent is ready to connect.</b><br>Complete the Firebase setup steps in SETUP.md to activate real accounts and shared listings.</div>';
}else{
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
 onAuthStateChanged(auth,user=>{updateAccountUI(user);});
 startLiveListings();
}
